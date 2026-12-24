'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Clapperboard, Image as ImageIcon, Trash2 } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob, stripExtension } from '@/lib/utils/file';
import { formatDuration } from '@/lib/utils/media-math';

type VizMode = 'none' | 'waveform' | 'bars';
type ResolutionPreset = '1280x720' | '1920x1080' | '1080x1080' | '720x1280';

const PRESET_LABEL: Record<ResolutionPreset, string> = {
  '1280x720': '1280 × 720 (YouTube HD)',
  '1920x1080': '1920 × 1080 (Full HD)',
  '1080x1080': '1080 × 1080 (Square)',
  '720x1280': '720 × 1280 (Reels / TikTok)',
};

export default function Mp3ToMp4Tool() {
  const { locale, recordProcessing, toast } = useApp();
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(0);

  const [bgMode, setBgMode] = useState<'color' | 'image'>('color');
  const [bgColor, setBgColor] = useState('#13162a');
  const [bgImage, setBgImage] = useState<File | null>(null);
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [vizMode, setVizMode] = useState<VizMode>('waveform');
  const [vizColor, setVizColor] = useState('#8b5cf6');
  const [resolution, setResolution] = useState<ResolutionPreset>('1280x720');

  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
    };
  }, [bgImageUrl]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const resetOutput = () => {
    setOutputUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setOutputBlob(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
  };

  const handleRender = async () => {
    const audioFile = audioFiles[0];
    if (!audioFile) return;
    if (bgMode === 'image' && !bgImage) {
      setError(locale === 'km' ? 'សូមបង្ហោះរូបភាពផ្ទៃខាងក្រោយ ឬជ្រើសពណ៌ផ្ទៃ។' : 'Please upload a background image or switch to Solid Color.');
      setStatus('error');
      return;
    }

    resetOutput();
    const controller = new AbortController();
    abortRef.current = controller;
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(4);

    const [wStr, hStr] = resolution.split('x');
    const w = Number.parseInt(wStr, 10);
    const h = Number.parseInt(hStr, 10);
    const hexNoHash = bgColor.replace('#', '').padEnd(6, '0').slice(0, 6);
    const vizHex = vizColor.replace('#', '').padEnd(6, '0').slice(0, 6);

    const inAudio = `audio.${getExtension(audioFile.name, 'mp3')}`;
    const inputs: Array<{ name: string; data: File | Blob }> = [{ name: inAudio, data: audioFile }];
    const args: string[] = ['-y'];

    if (bgMode === 'image' && bgImage) {
      const inImg = `cover.${getExtension(bgImage.name, 'png')}`;
      inputs.push({ name: inImg, data: bgImage });
      args.push('-loop', '1', '-i', inImg, '-i', inAudio);
    } else {
      args.push('-f', 'lavfi', '-i', `color=c=0x${hexNoHash}:s=${w}x${h}:r=24`, '-i', inAudio);
    }

    const baseBgFilter =
      bgMode === 'image'
        ? `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1[bg]`
        : `[0:v]setsar=1[bg]`;

    const vizH = Math.round(h * 0.28);
    if (vizMode === 'waveform') {
      args.push(
        '-filter_complex',
        `${baseBgFilter};[1:a]showwaves=s=${w}x${vizH}:mode=cline:colors=0x${vizHex}:rate=24[viz];[bg][viz]overlay=0:(H-h)/2:format=auto,format=yuv420p[outv]`
      );
      args.push('-map', '[outv]', '-map', '1:a');
    } else if (vizMode === 'bars') {
      args.push(
        '-filter_complex',
        `${baseBgFilter};[1:a]showfreqs=s=${w}x${vizH}:mode=bar:fscale=log:ascale=cbrt:colors=0x${vizHex}:rate=24[viz];[bg][viz]overlay=0:H-h-40:format=auto,format=yuv420p[outv]`
      );
      args.push('-map', '[outv]', '-map', '1:a');
    } else {
      args.push('-filter_complex', `${baseBgFilter};[bg]format=yuv420p[outv]`);
      args.push('-map', '[outv]', '-map', '1:a');
    }

    args.push(
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-tune',
      vizMode === 'none' ? 'stillimage' : 'zerolatency',
      '-crf',
      '26',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-shortest',
      '-movflags',
      '+faststart',
      'output.mp4'
    );

    try {
      const blob = await runFFmpegJob({
        inputs,
        outputName: 'output.mp4',
        outputMime: 'video/mp4',
        args,
        signal: controller.signal,
        onProgress: (pct, msg) => {
          setProgress(pct);
          setStage(msg);
        },
      });
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
      setStatus('done');
      recordProcessing({
        toolId: 'mp3-to-mp4',
        fileName: audioFile.name,
        inputSize: audioFile.size,
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបង្កើតវីដេអូ MP4 រួចរាល់!' : 'MP4 video created!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('idle');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create MP4 video.');
        setStatus('error');
      }
    }
  };

  const audioFile = audioFiles[0];
  const outName = audioFile ? `${stripExtension(audioFile.name)}.mp4` : 'toolio-video.mp4';

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['audio/*', '.mp3', '.wav', '.m4a', '.ogg', '.flac']}
        acceptLabel="MP3, WAV, M4A, OGG, FLAC"
        maxSizeMB={50}
        files={audioFiles}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          setAudioFiles([f]);
          setAudioUrl(URL.createObjectURL(f));
        }}
        onRemoveFile={() => {
          resetOutput();
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          setAudioUrl(null);
          setAudioFiles([]);
          setDurationSec(0);
        }}
      />

      {audioUrl && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-2">
          <div className="flex justify-between text-xs text-[#94A3B8]">
            <span>{locale === 'km' ? 'សំឡេងដែលបានជ្រើស' : 'Audio track'}</span>
            {durationSec > 0 && <span className="font-mono tabular-nums">{formatDuration(durationSec)}</span>}
          </div>
          <audio
            controls
            src={audioUrl}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDurationSec(d);
            }}
            className="w-full"
          />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Options */}
        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBgMode('color')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                bgMode === 'color' ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F8FAFC]' : 'border-white/[0.08] text-[#94A3B8]'
              }`}
            >
              {locale === 'km' ? 'ពណ៌ផ្ទៃខាងក្រោយ' : 'Solid Color'}
            </button>
            <button
              type="button"
              onClick={() => setBgMode('image')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                bgMode === 'image' ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F8FAFC]' : 'border-white/[0.08] text-[#94A3B8]'
              }`}
            >
              {locale === 'km' ? 'រូបភាពផ្ទៃខាងក្រោយ' : 'Background Image'}
            </button>
          </div>

          {bgMode === 'color' ? (
            <label className="block space-y-1.5 text-xs text-[#CBD5E1]">
              <span>{locale === 'km' ? 'ពណ៌ផ្ទៃ' : 'Background color'}</span>
              <div className="flex items-center gap-2">
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-white/10 bg-transparent" />
                <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="ot-input h-9 flex-1 font-mono text-xs" />
              </div>
            </label>
          ) : (
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 bg-[#191A23] px-4 py-3 text-xs text-[#CBD5E1] hover:border-[#8B5CF6]">
                <ImageIcon className="h-4 w-4 text-[#38BDF8]" />
                <span>{bgImage ? bgImage.name : locale === 'km' ? 'ជ្រើសរើសរូបភាព PNG/JPG/WebP' : 'Choose cover image (PNG, JPG, WebP)'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
                    setBgImage(f);
                    setBgImageUrl(URL.createObjectURL(f));
                  }}
                />
              </label>
              {bgImage && (
                <button
                  type="button"
                  onClick={() => {
                    if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
                    setBgImageUrl(null);
                    setBgImage(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-rose-400 hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{locale === 'km' ? 'លុបរូបភាព' : 'Remove image'}</span>
                </button>
              )}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="block font-medium">{locale === 'km' ? 'Visualizer សំឡេង' : 'Audio visualizer'}</span>
              <select value={vizMode} onChange={(e) => setVizMode(e.target.value as VizMode)} className="ot-input h-10 w-full text-sm">
                <option value="none">{locale === 'km' ? 'គ្មាន (លឿនបំផុត)' : 'None (fastest)'}</option>
                <option value="waveform">{locale === 'km' ? 'រលកសំឡេង (Waveform)' : 'Waveform line'}</option>
                <option value="bars">{locale === 'km' ? 'របារប្រេកង់ (Bars)' : 'Frequency bars'}</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="block font-medium">{locale === 'km' ? 'ទំហំវីដេអូ' : 'Resolution'}</span>
              <select value={resolution} onChange={(e) => setResolution(e.target.value as ResolutionPreset)} className="ot-input h-10 w-full text-sm">
                {(Object.keys(PRESET_LABEL) as ResolutionPreset[]).map((key) => (
                  <option key={key} value={key}>
                    {PRESET_LABEL[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {vizMode !== 'none' && (
            <label className="block space-y-1.5 text-xs text-[#CBD5E1]">
              <span>{locale === 'km' ? 'ពណ៌ Visualizer' : 'Visualizer color'}</span>
              <div className="flex items-center gap-2">
                <input type="color" value={vizColor} onChange={(e) => setVizColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-white/10 bg-transparent" />
                <input type="text" value={vizColor} onChange={(e) => setVizColor(e.target.value)} className="ot-input h-9 flex-1 font-mono text-xs" />
              </div>
            </label>
          )}
        </div>

        {/* Live Frame Preview */}
        <div className="flex flex-col justify-center rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <p className="mb-2 text-xs text-[#94A3B8]">{locale === 'km' ? 'រូបរាងសាកល្បង' : 'Frame preview'}</p>
          <div
            className="relative mx-auto flex w-full max-w-[420px] items-center justify-center overflow-hidden rounded-lg border border-white/10"
            style={{
              aspectRatio: resolution.replace('x', ' / '),
              maxHeight: '260px',
              backgroundColor: bgColor,
            }}
          >
            {bgMode === 'image' && bgImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bgImageUrl} alt="Video cover preview" className="h-full w-full object-cover" />
            )}
            {vizMode === 'waveform' && (
              <div className="absolute inset-x-6 top-1/2 flex h-10 -translate-y-1/2 items-center justify-between gap-1">
                {Array.from({ length: 28 }, (_, i) => (
                  <div
                    key={i}
                    className="w-1 rounded-full opacity-90"
                    style={{
                      backgroundColor: vizColor,
                      height: `${20 + Math.abs(Math.sin(i * 0.65)) * 80}%`,
                    }}
                  />
                ))}
              </div>
            )}
            {vizMode === 'bars' && (
              <div className="absolute inset-x-6 bottom-4 flex h-12 items-end justify-between gap-1">
                {Array.from({ length: 24 }, (_, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t opacity-90"
                    style={{
                      backgroundColor: vizColor,
                      height: `${18 + Math.abs(Math.cos(i * 0.55)) * 82}%`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {audioFile && (
        <button type="button" disabled={status === 'processing'} onClick={handleRender} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <Clapperboard className="h-4 w-4" />
          <span>{locale === 'km' ? 'បង្កើតវីដេអូ MP4' : 'Create MP4 Video'}</span>
        </button>
      )}

      <ProcessingPanel
        status={status}
        progress={progress}
        stage={stage}
        error={error}
        startedAt={startedAt}
        elapsedMs={elapsedMs}
        inputSize={audioFile?.size}
        outputSize={outputBlob?.size}
        outputName={outName}
        onCancel={() => {
          abortRef.current?.abort();
          cancelFFmpeg();
        }}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, outName)}
      />

      {outputUrl && (
        <div className="rounded-xl border border-emerald-500/20 bg-[#12131A] p-4 space-y-2">
          <p className="text-xs font-medium text-emerald-300">{locale === 'km' ? 'វីដេអូ MP4 ដែលបានបង្កើត' : 'Generated MP4 video'}</p>
          <video controls src={outputUrl} className="mx-auto max-h-[360px] w-full rounded-lg bg-black" />
        </div>
      )}
    </div>
  );
}
