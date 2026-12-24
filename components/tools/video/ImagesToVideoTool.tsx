'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Video } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob } from '@/lib/utils/file';

export default function ImagesToVideoTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [secondsPerSlide, setSecondsPerSlide] = useState(2);
  const [resolution, setResolution] = useState<'1280x720' | '1080x1080' | '720x1280'>('1280x720');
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

  const handleBuild = async () => {
    if (files.length === 0) return;
    resetOutput();
    const [w, h] = resolution.split('x');
    const inputs = files.map((f, i) => ({ name: `slide${i}.${getExtension(f.name, 'png')}`, data: f }));
    const chains = inputs
      .map(
        (_, i) =>
          `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=24[v${i}]`
      )
      .join(';');
    const refs = inputs.map((_, i) => `[v${i}]`).join('');
    const args = [
      '-y',
      ...inputs.flatMap((inp) => ['-loop', '1', '-t', String(secondsPerSlide), '-i', inp.name]),
      '-filter_complex',
      `${chains};${refs}concat=n=${inputs.length}:v=1:a=0,format=yuv420p[outv]`,
      '-map',
      '[outv]',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '25',
      '-movflags',
      '+faststart',
      'slideshow.mp4',
    ];

    const controller = new AbortController();
    abortRef.current = controller;
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(5);

    try {
      const blob = await runFFmpegJob({
        inputs,
        outputName: 'slideshow.mp4',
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
        toolId: 'images-to-video',
        fileName: `${files.length} images slideshow`,
        inputSize: files.reduce((s, f) => s + f.size, 0),
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបង្កើតវីដេអូរួចរាល់!' : 'Slideshow video created!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') setStatus('idle');
      else {
        setError(err instanceof Error ? err.message : 'Failed to generate video.');
        setStatus('error');
      }
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        multiple
        maxSizeMB={20}
        files={files}
        onFilesAdded={(incoming) => {
          resetOutput();
          setFiles((prev) => [...prev, ...incoming].slice(0, 20));
        }}
        onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
        onClearAll={() => {
          resetOutput();
          setFiles([]);
        }}
      />
      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="flex justify-between">
              <span>{locale === 'km' ? 'រយៈពេលក្នុង ១ រូប' : 'Seconds per slide'}</span>
              <span className="font-mono text-[#38BDF8]">{secondsPerSlide}s</span>
            </span>
            <input type="range" min={1} max={10} step={0.5} value={secondsPerSlide} onChange={(e) => setSecondsPerSlide(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
          </label>
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'ទំហំវីដេអូ' : 'Resolution'}</span>
            <select value={resolution} onChange={(e) => setResolution(e.target.value as '1280x720' | '1080x1080' | '720x1280')} className="ot-input h-10 w-full text-sm">
              <option value="1280x720">1280 × 720 (Landscape)</option>
              <option value="1080x1080">1080 × 1080 (Square)</option>
              <option value="720x1280">720 × 1280 (Vertical)</option>
            </select>
          </label>
        </div>
      )}
      {files.length > 0 && (
        <button type="button" disabled={status === 'processing'} onClick={handleBuild} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <Video className="h-4 w-4" />
          <span>{locale === 'km' ? 'បង្កើតវីដេអូ Slideshow' : 'Create MP4 Slideshow'}</span>
        </button>
      )}
      <ProcessingPanel
        status={status}
        progress={progress}
        stage={stage}
        error={error}
        startedAt={startedAt}
        elapsedMs={elapsedMs}
        inputSize={files.reduce((s, f) => s + f.size, 0) || null}
        outputSize={outputBlob?.size}
        outputName="toolio-slideshow.mp4"
        onCancel={() => {
          abortRef.current?.abort();
          cancelFFmpeg();
        }}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, 'toolio-slideshow.mp4')}
      />
      {outputUrl && <video controls src={outputUrl} className="mx-auto max-h-[340px] w-full rounded-lg bg-black" />}
    </div>
  );
}
