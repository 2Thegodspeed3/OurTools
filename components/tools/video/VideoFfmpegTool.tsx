'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob, stripExtension } from '@/lib/utils/file';
import { formatDuration, parseTimecode } from '@/lib/utils/media-math';

export type VideoMode =
  | 'mp4-to-mp3'
  | 'compress'
  | 'convert'
  | 'trim'
  | 'gif'
  | 'rotate'
  | 'resize'
  | 'mute'
  | 'speed';

interface VideoFfmpegToolProps {
  toolId: string;
  mode: VideoMode;
  buttonLabelEn: string;
  buttonLabelKm: string;
}

export function VideoFfmpegTool({ toolId, mode, buttonLabelEn, buttonLabelKm }: VideoFfmpegToolProps) {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [inputUrl, setInputUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(0);

  // Controls
  const [bitrate, setBitrate] = useState('192k');
  const [crf, setCrf] = useState(28);
  const [scaleWidth, setScaleWidth] = useState('1280');
  const [targetFormat, setTargetFormat] = useState<'mp4' | 'webm' | 'mov'>('mp4');
  const [startTc, setStartTc] = useState('0:00');
  const [endTc, setEndTc] = useState('0:10');
  const [gifFps, setGifFps] = useState(12);
  const [gifWidth, setGifWidth] = useState(480);
  const [rotateOp, setRotateOp] = useState<'90' | '270' | '180' | 'hflip'>('90');
  const [speed, setSpeed] = useState(1.5);
  const [keepAudio, setKeepAudio] = useState(true);

  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('');
  const [outputMime, setOutputMime] = useState('video/mp4');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (inputUrl) URL.revokeObjectURL(inputUrl);
    };
  }, [inputUrl]);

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

  const handleRun = async () => {
    const file = files[0];
    if (!file) return;
    resetOutput();
    const inName = `input.${getExtension(file.name, 'mp4')}`;
    let outExt = 'mp4';
    let mime = 'video/mp4';
    let args: string[] = ['-y', '-i', inName];

    if (mode === 'mp4-to-mp3') {
      outExt = 'mp3';
      mime = 'audio/mpeg';
      args.push('-vn', '-codec:a', 'libmp3lame', '-b:a', bitrate, 'output.mp3');
    } else if (mode === 'compress') {
      const vf = scaleWidth === 'orig' ? 'format=yuv420p' : `scale='min(${scaleWidth},iw)':-2,format=yuv420p`;
      args.push('-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'output.mp4');
    } else if (mode === 'convert') {
      outExt = targetFormat;
      if (targetFormat === 'webm') {
        mime = 'video/webm';
        args.push('-c:v', 'libvpx', '-b:v', '1M', '-c:a', 'libvorbis', 'output.webm');
      } else {
        mime = targetFormat === 'mov' ? 'video/quicktime' : 'video/mp4';
        args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-c:a', 'aac', '-b:a', '160k', `output.${outExt}`);
      }
    } else if (mode === 'trim') {
      const s = parseTimecode(startTc);
      const e = parseTimecode(endTc);
      if (s === null || e === null || e <= s) {
        setError('Enter valid start and end times (end must be greater than start).');
        setStatus('error');
        return;
      }
      args = ['-y', '-ss', String(s), '-to', String(e), '-i', inName, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-c:a', 'aac', '-movflags', '+faststart', 'output.mp4'];
    } else if (mode === 'gif') {
      outExt = 'gif';
      mime = 'image/gif';
      const s = parseTimecode(startTc) ?? 0;
      const e = parseTimecode(endTc);
      const durArgs = e !== null && e > s ? ['-ss', String(s), '-t', String(Math.min(20, e - s))] : ['-t', '10'];
      args = [
        '-y',
        ...durArgs,
        '-i',
        inName,
        '-vf',
        `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`,
        '-loop',
        '0',
        'output.gif',
      ];
    } else if (mode === 'rotate') {
      const vf =
        rotateOp === '90'
          ? 'transpose=1'
          : rotateOp === '270'
            ? 'transpose=2'
            : rotateOp === '180'
              ? 'transpose=1,transpose=1'
              : 'hflip';
      args.push('-vf', `${vf},format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'copy', 'output.mp4');
    } else if (mode === 'resize') {
      args.push('-vf', `scale=${scaleWidth}:-2,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-c:a', 'copy', '-movflags', '+faststart', 'output.mp4');
    } else if (mode === 'mute') {
      args.push('-an', '-c:v', 'copy', 'output.mp4');
    } else if (mode === 'speed') {
      const pts = (1 / speed).toFixed(4);
      if (keepAudio) {
        const atempo = speed >= 0.5 && speed <= 2 ? `atempo=${speed.toFixed(2)}` : speed > 2 ? `atempo=2.0,atempo=${(speed / 2).toFixed(2)}` : `atempo=0.5,atempo=${(speed * 2).toFixed(2)}`;
        args.push('-filter_complex', `[0:v]setpts=${pts}*PTS[v];[0:a]${atempo}[a]`, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-c:a', 'aac', 'output.mp4');
      } else {
        args.push('-vf', `setpts=${pts}*PTS`, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', 'output.mp4');
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(4);

    try {
      const blob = await runFFmpegJob({
        inputs: [{ name: inName, data: file }],
        outputName: `output.${outExt}`,
        outputMime: mime,
        args,
        signal: controller.signal,
        onProgress: (pct, msg) => {
          setProgress(pct);
          setStage(msg);
        },
      });
      const elapsed = Date.now() - start;
      const dlName = `${stripExtension(file.name)}-${mode}.${outExt}`;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
      setOutputMime(mime);
      setOutputName(dlName);
      setOutputUrl(URL.createObjectURL(blob));
      setStatus('done');
      recordProcessing({
        toolId,
        fileName: file.name,
        inputSize: file.size,
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'ដំណើរការវីដេអូរួចរាល់!' : 'Video processed!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('idle');
      } else {
        setError(err instanceof Error ? err.message : 'Video processing failed.');
        setStatus('error');
      }
    }
  };

  const file = files[0];

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['video/*', '.mp4', '.mov', '.webm', '.mkv']}
        acceptLabel="MP4, MOV, WebM, MKV"
        maxSizeMB={100}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          if (inputUrl) URL.revokeObjectURL(inputUrl);
          setFiles([f]);
          setInputUrl(URL.createObjectURL(f));
        }}
        onRemoveFile={() => {
          resetOutput();
          if (inputUrl) URL.revokeObjectURL(inputUrl);
          setInputUrl(null);
          setFiles([]);
          setDurationSec(0);
        }}
      />

      {inputUrl && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3 space-y-2">
          <div className="flex justify-between text-xs text-[#94A3B8]">
            <span>{locale === 'km' ? 'វីដេអូដើម' : 'Source video'}</span>
            {durationSec > 0 && <span className="font-mono tabular-nums">{formatDuration(durationSec)}</span>}
          </div>
          <video
            controls
            src={inputUrl}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) {
                setDurationSec(d);
                if (mode === 'trim') setEndTc(formatDuration(d));
                if (mode === 'gif') setEndTc(formatDuration(Math.min(8, d)));
              }
            }}
            className="mx-auto max-h-[280px] w-full rounded bg-black"
          />
        </div>
      )}

      {file && mode !== 'mute' && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2 lg:grid-cols-3">
          {mode === 'mp4-to-mp3' && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span>MP3 Bitrate</span>
              <select value={bitrate} onChange={(e) => setBitrate(e.target.value)} className="ot-input h-10 w-full text-sm">
                <option value="128k">128 kbps</option>
                <option value="192k">192 kbps (Recommended)</option>
                <option value="256k">256 kbps</option>
                <option value="320k">320 kbps</option>
              </select>
            </label>
          )}

          {mode === 'compress' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between">
                  <span>{locale === 'km' ? 'កម្រិតគុណភាព (CRF)' : 'Compression (CRF)'}</span>
                  <span className="font-mono text-[#38BDF8]">{crf}</span>
                </span>
                <input type="range" min={18} max={38} value={crf} onChange={(e) => setCrf(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
              </label>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span>{locale === 'km' ? 'ទទឹងអតិបរមា' : 'Max width'}</span>
                <select value={scaleWidth} onChange={(e) => setScaleWidth(e.target.value)} className="ot-input h-10 w-full text-sm">
                  <option value="orig">Original</option>
                  <option value="1280">720p (1280 px)</option>
                  <option value="854">480p (854 px)</option>
                  <option value="640">360p (640 px)</option>
                </select>
              </label>
            </>
          )}

          {mode === 'convert' && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span>{locale === 'km' ? 'ទម្រង់ទិន្នផល' : 'Target format'}</span>
              <select value={targetFormat} onChange={(e) => setTargetFormat(e.target.value as 'mp4' | 'webm' | 'mov')} className="ot-input h-10 w-full text-sm">
                <option value="mp4">MP4 (H.264 / AAC)</option>
                <option value="webm">WebM (VP8 / Vorbis)</option>
                <option value="mov">MOV (QuickTime)</option>
              </select>
            </label>
          )}

          {(mode === 'trim' || mode === 'gif') && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span>{locale === 'km' ? 'ចាប់ផ្តើម (mm:ss)' : 'Start time (mm:ss)'}</span>
                <input type="text" value={startTc} onChange={(e) => setStartTc(e.target.value)} className="ot-input h-10 w-full font-mono text-sm" />
              </label>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span>{locale === 'km' ? 'បញ្ចប់ (mm:ss)' : 'End time (mm:ss)'}</span>
                <input type="text" value={endTc} onChange={(e) => setEndTc(e.target.value)} className="ot-input h-10 w-full font-mono text-sm" />
              </label>
            </>
          )}

          {mode === 'gif' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between">
                  <span>FPS</span>
                  <span className="font-mono text-[#38BDF8]">{gifFps}</span>
                </span>
                <input type="range" min={5} max={24} value={gifFps} onChange={(e) => setGifFps(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
              </label>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span>{locale === 'km' ? 'ទទឹង GIF' : 'GIF width (px)'}</span>
                <select value={gifWidth} onChange={(e) => setGifWidth(Number(e.target.value))} className="ot-input h-10 w-full text-sm">
                  <option value={320}>320 px</option>
                  <option value={480}>480 px</option>
                  <option value={640}>640 px</option>
                  <option value={720}>720 px</option>
                </select>
              </label>
            </>
          )}

          {mode === 'rotate' && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span>{locale === 'km' ? 'មុំបង្វិល' : 'Rotation'}</span>
              <select value={rotateOp} onChange={(e) => setRotateOp(e.target.value as '90' | '270' | '180' | 'hflip')} className="ot-input h-10 w-full text-sm">
                <option value="90">90° Clockwise</option>
                <option value="270">90° Counter-clockwise</option>
                <option value="180">180° Upside down</option>
                <option value="hflip">Mirror horizontally</option>
              </select>
            </label>
          )}

          {mode === 'resize' && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span>{locale === 'km' ? 'ទទឹងថ្មី' : 'Target width'}</span>
              <select value={scaleWidth} onChange={(e) => setScaleWidth(e.target.value)} className="ot-input h-10 w-full text-sm">
                <option value="1920">1920 px (1080p)</option>
                <option value="1280">1280 px (720p)</option>
                <option value="1080">1080 px (Square / Vertical)</option>
                <option value="854">854 px (480p)</option>
                <option value="640">640 px (360p)</option>
              </select>
            </label>
          )}

          {mode === 'speed' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between">
                  <span>{locale === 'km' ? 'ល្បឿនវីដេអូ' : 'Speed'}</span>
                  <span className="font-mono text-[#38BDF8]">{speed.toFixed(2)}×</span>
                </span>
                <input type="range" min={0.5} max={4} step={0.25} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
              </label>
              <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
                <input type="checkbox" checked={keepAudio} onChange={(e) => setKeepAudio(e.target.checked)} className="accent-[#38BDF8]" />
                <span>{locale === 'km' ? 'រក្សាសំឡេង (Keep audio)' : 'Keep synced audio'}</span>
              </label>
            </>
          )}
        </div>
      )}

      {file && (
        <button type="button" disabled={status === 'processing'} onClick={handleRun} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <Play className="h-4 w-4" />
          <span>{locale === 'km' ? buttonLabelKm : buttonLabelEn}</span>
        </button>
      )}

      <ProcessingPanel
        status={status}
        progress={progress}
        stage={stage}
        error={error}
        startedAt={startedAt}
        elapsedMs={elapsedMs}
        inputSize={file?.size}
        outputSize={outputBlob?.size}
        outputName={outputName}
        onCancel={() => {
          abortRef.current?.abort();
          cancelFFmpeg();
        }}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, outputName)}
      />

      {outputUrl && (
        <div className="rounded-xl border border-emerald-500/20 bg-[#12131A] p-4 space-y-2">
          <p className="text-xs font-medium text-emerald-300">{locale === 'km' ? 'លទ្ធផល' : 'Output preview'}</p>
          {outputMime.startsWith('audio/') ? (
            <audio controls src={outputUrl} className="w-full" />
          ) : outputMime === 'image/gif' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={outputUrl} alt="Animated GIF preview" className="mx-auto max-h-[320px] rounded" />
          ) : (
            <video controls src={outputUrl} className="mx-auto max-h-[340px] w-full rounded bg-black" />
          )}
        </div>
      )}
    </div>
  );
}
