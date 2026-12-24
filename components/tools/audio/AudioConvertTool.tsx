'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob, stripExtension } from '@/lib/utils/file';
import { formatDuration, parseTimecode } from '@/lib/utils/media-math';

export type AudioMode =
  | 'mp3-to-wav'
  | 'wav-to-mp3'
  | 'm4a-to-mp3'
  | 'flac-to-mp3'
  | 'ogg-to-mp3'
  | 'compress'
  | 'trim'
  | 'volume'
  | 'speed'
  | 'fade';

interface AudioConvertToolProps {
  toolId: string;
  mode: AudioMode;
  accept: string[];
  acceptLabel: string;
  buttonLabelEn: string;
  buttonLabelKm: string;
}

const MIME_BY_EXT: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
};

function buildAtempoChain(speed: number): string {
  const clamped = Math.max(0.25, Math.min(4, speed));
  const filters: string[] = [];
  let rem = clamped;
  while (rem > 2.0) {
    filters.push('atempo=2.0');
    rem /= 2.0;
  }
  while (rem < 0.5) {
    filters.push('atempo=0.5');
    rem /= 0.5;
  }
  filters.push(`atempo=${rem.toFixed(3)}`);
  return filters.join(',');
}

export function AudioConvertTool({
  toolId,
  mode,
  accept,
  acceptLabel,
  buttonLabelEn,
  buttonLabelKm,
}: AudioConvertToolProps) {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [inputUrl, setInputUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState<number>(0);

  // Controls
  const [bitrate, setBitrate] = useState('192k');
  const [sampleRate, setSampleRate] = useState('44100');
  const [mono, setMono] = useState(false);
  const [startTc, setStartTc] = useState('0:00');
  const [endTc, setEndTc] = useState('0:30');
  const [volumePct, setVolumePct] = useState(150);
  const [limiter, setLimiter] = useState(true);
  const [speed, setSpeed] = useState(1.25);
  const [fadeIn, setFadeIn] = useState(2);
  const [fadeOut, setFadeOut] = useState(3);
  const [outFormat, setOutFormat] = useState<'mp3' | 'wav'>(mode === 'mp3-to-wav' ? 'wav' : 'mp3');

  // Processing state
  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('');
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

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const resetOutput = () => {
    setOutputUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setOutputBlob(null);
    setOutputName('');
    setStatus('idle');
    setProgress(0);
    setStage('');
    setError(null);
  };

  const handleFileAdded = (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    resetOutput();
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    const url = URL.createObjectURL(f);
    setFiles([f]);
    setInputUrl(url);
    setDurationSec(0);
  };

  const handleProcess = async () => {
    const file = files[0];
    if (!file) return;
    resetOutput();

    const targetExt: 'mp3' | 'wav' = mode === 'mp3-to-wav' ? 'wav' : mode === 'wav-to-mp3' || mode.endsWith('-to-mp3') ? 'mp3' : outFormat;
    const inExt = getExtension(file.name, 'audio');
    const inName = `input.${inExt}`;
    const outFile = `output.${targetExt}`;
    const args: string[] = ['-y', '-i', inName];
    const af: string[] = [];

    if (mode === 'trim') {
      const start = parseTimecode(startTc);
      const end = parseTimecode(endTc);
      if (start === null || end === null || end <= start) {
        setError(locale === 'km' ? 'សូមបញ្ចូលពេលចាប់ផ្តើម និងបញ្ចប់ឱ្យបានត្រឹមត្រូវ។' : 'Enter valid start and end times (end must be greater than start).');
        setStatus('error');
        return;
      }
      args.push('-ss', String(start), '-to', String(end));
    }

    if (mode === 'volume') {
      const factor = Math.max(0.1, Math.min(4, volumePct / 100));
      af.push(`volume=${factor.toFixed(2)}`);
      if (limiter && factor > 1) af.push('alimiter=limit=0.95');
    }

    if (mode === 'speed') {
      af.push(buildAtempoChain(speed));
    }

    if (mode === 'fade') {
      if (fadeIn > 0) af.push(`afade=t=in:st=0:d=${fadeIn.toFixed(2)}`);
      if (fadeOut > 0 && durationSec > fadeOut) {
        const outStart = Math.max(0, durationSec - fadeOut);
        af.push(`afade=t=out:st=${outStart.toFixed(2)}:d=${fadeOut.toFixed(2)}`);
      } else if (fadeOut > 0) {
        af.push(`afade=t=out:st=0:d=${fadeOut.toFixed(2)}`);
      }
    }

    if (af.length > 0) args.push('-af', af.join(','));
    if (mode === 'compress' && mono) args.push('-ac', '1');
    if (targetExt === 'wav') {
      args.push('-ar', sampleRate, '-acodec', 'pcm_s16le', outFile);
    } else {
      const usedBitrate = mode === 'compress' ? bitrate : mode === 'wav-to-mp3' || mode.endsWith('-to-mp3') ? bitrate : '192k';
      args.push('-ar', sampleRate, '-codec:a', 'libmp3lame', '-b:a', usedBitrate, outFile);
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
        outputName: outFile,
        outputMime: MIME_BY_EXT[targetExt] || 'audio/mpeg',
        args,
        signal: controller.signal,
        onProgress: (pct, msg) => {
          setProgress(pct);
          setStage(msg);
        },
      });
      const elapsed = Date.now() - start;
      const dlName = `${stripExtension(file.name)}-${mode}.${targetExt}`;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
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
      toast(locale === 'km' ? 'ដំណើរការសំឡេងរួចរាល់!' : 'Audio ready to download!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('idle');
        toast(locale === 'km' ? 'បានបោះបង់' : 'Cancelled', 'info');
      } else {
        setError(err instanceof Error ? err.message : 'Audio processing failed.');
        setStatus('error');
      }
    }
  };

  const file = files[0];
  const showBitrate = mode === 'compress' || mode === 'wav-to-mp3' || mode === 'm4a-to-mp3' || mode === 'flac-to-mp3' || mode === 'ogg-to-mp3';
  const showOutFormat = mode === 'trim' || mode === 'volume' || mode === 'speed' || mode === 'fade';

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={accept}
        acceptLabel={acceptLabel}
        maxSizeMB={80}
        files={files}
        onFilesAdded={handleFileAdded}
        onRemoveFile={() => {
          resetOutput();
          if (inputUrl) URL.revokeObjectURL(inputUrl);
          setInputUrl(null);
          setFiles([]);
          setDurationSec(0);
        }}
      />

      {inputUrl && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>{locale === 'km' ? 'សំឡេងដើម' : 'Original preview'}</span>
            {durationSec > 0 && <span className="font-mono tabular-nums">{formatDuration(durationSec)}</span>}
          </div>
          <audio
            controls
            src={inputUrl}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) {
                setDurationSec(d);
                if (mode === 'trim') setEndTc(formatDuration(Math.min(d, Math.max(5, d))));
              }
            }}
            className="w-full"
          />
        </div>
      )}

      {file && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2 lg:grid-cols-3">
          {showBitrate && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="block font-medium">{locale === 'km' ? 'កម្រិត Bitrate' : 'MP3 Bitrate'}</span>
              <select value={bitrate} onChange={(e) => setBitrate(e.target.value)} className="ot-input h-10 w-full text-sm">
                <option value="64k">64 kbps (Small voice)</option>
                <option value="96k">96 kbps (Podcast)</option>
                <option value="128k">128 kbps (Standard)</option>
                <option value="192k">192 kbps (High quality)</option>
                <option value="256k">256 kbps (Studio)</option>
                <option value="320k">320 kbps (Max)</option>
              </select>
            </label>
          )}

          {(mode === 'mp3-to-wav' || showBitrate) && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="block font-medium">{locale === 'km' ? 'អត្រា Sample Rate' : 'Sample Rate'}</span>
              <select value={sampleRate} onChange={(e) => setSampleRate(e.target.value)} className="ot-input h-10 w-full text-sm">
                <option value="22050">22.05 kHz</option>
                <option value="44100">44.1 kHz (CD)</option>
                <option value="48000">48 kHz (Video)</option>
              </select>
            </label>
          )}

          {mode === 'compress' && (
            <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
              <input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} className="accent-[#8B5CF6]" />
              <span>{locale === 'km' ? 'ប្តូរទៅ Mono (តូចជាងមុន)' : 'Convert to Mono (smaller size)'}</span>
            </label>
          )}

          {mode === 'trim' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="block font-medium">{locale === 'km' ? 'ចាប់ផ្តើម (mm:ss)' : 'Start time (mm:ss)'}</span>
                <input type="text" value={startTc} onChange={(e) => setStartTc(e.target.value)} className="ot-input h-10 w-full font-mono text-sm" />
              </label>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="block font-medium">{locale === 'km' ? 'បញ្ចប់ (mm:ss)' : 'End time (mm:ss)'}</span>
                <input type="text" value={endTc} onChange={(e) => setEndTc(e.target.value)} className="ot-input h-10 w-full font-mono text-sm" />
              </label>
            </>
          )}

          {mode === 'volume' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between font-medium">
                  <span>{locale === 'km' ? 'កម្រិតសំឡេង' : 'Volume level'}</span>
                  <span className="font-mono text-[#38BDF8]">{volumePct}%</span>
                </span>
                <input type="range" min={25} max={300} step={5} value={volumePct} onChange={(e) => setVolumePct(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
              </label>
              <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
                <input type="checkbox" checked={limiter} onChange={(e) => setLimiter(e.target.checked)} className="accent-[#38BDF8]" />
                <span>{locale === 'km' ? 'បើក Peak Limiter (ការពារបែកសំឡេង)' : 'Enable peak limiter (prevent clipping)'}</span>
              </label>
            </>
          )}

          {mode === 'speed' && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="flex justify-between font-medium">
                <span>{locale === 'km' ? 'ល្បឿនចាក់' : 'Playback speed'}</span>
                <span className="font-mono text-[#38BDF8]">{speed.toFixed(2)}×</span>
              </span>
              <input type="range" min={0.5} max={2.0} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
            </label>
          )}

          {mode === 'fade' && (
            <>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between font-medium">
                  <span>{locale === 'km' ? 'Fade In (វិនាទី)' : 'Fade in (seconds)'}</span>
                  <span className="font-mono text-[#38BDF8]">{fadeIn}s</span>
                </span>
                <input type="range" min={0} max={10} step={0.5} value={fadeIn} onChange={(e) => setFadeIn(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
              </label>
              <label className="space-y-1.5 text-xs text-[#CBD5E1]">
                <span className="flex justify-between font-medium">
                  <span>{locale === 'km' ? 'Fade Out (វិនាទី)' : 'Fade out (seconds)'}</span>
                  <span className="font-mono text-[#38BDF8]">{fadeOut}s</span>
                </span>
                <input type="range" min={0} max={10} step={0.5} value={fadeOut} onChange={(e) => setFadeOut(Number(e.target.value))} className="w-full accent-[#38BDF8]" />
              </label>
            </>
          )}

          {showOutFormat && (
            <label className="space-y-1.5 text-xs text-[#CBD5E1]">
              <span className="block font-medium">{locale === 'km' ? 'ទម្រង់ទិន្នផល' : 'Output format'}</span>
              <select value={outFormat} onChange={(e) => setOutFormat(e.target.value as 'mp3' | 'wav')} className="ot-input h-10 w-full text-sm">
                <option value="mp3">MP3 (192 kbps)</option>
                <option value="wav">WAV (Lossless PCM)</option>
              </select>
            </label>
          )}
        </div>
      )}

      {file && (
        <button
          type="button"
          disabled={status === 'processing'}
          onClick={handleProcess}
          className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50"
        >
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
          <p className="text-xs font-medium text-emerald-300">{locale === 'km' ? 'លទ្ធផលសំឡេងថ្មី' : 'Processed audio preview'}</p>
          <audio controls src={outputUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}
