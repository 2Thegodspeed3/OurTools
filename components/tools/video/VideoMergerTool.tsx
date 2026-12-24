'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Combine } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob } from '@/lib/utils/file';

export default function VideoMergerTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [resolution, setResolution] = useState<'1280x720' | '1920x1080' | '720x1280'>('1280x720');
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

  const move = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= files.length) return;
    const copy = [...files];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setFiles(copy);
  };

  const handleMerge = async () => {
    if (files.length < 2) return;
    resetOutput();
    const [w, h] = resolution.split('x');
    const inputs = files.map((f, i) => ({ name: `clip${i}.${getExtension(f.name, 'mp4')}`, data: f }));
    const scaled = inputs
      .map(
        (_, i) =>
          `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v${i}]`
      )
      .join(';');
    const concatRefs = inputs.map((_, i) => `[v${i}]`).join('');
    const args = [
      '-y',
      ...inputs.flatMap((inp) => ['-i', inp.name]),
      '-filter_complex',
      `${scaled};${concatRefs}concat=n=${inputs.length}:v=1:a=0[outv]`,
      '-map',
      '[outv]',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '25',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      'merged.mp4',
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
        outputName: 'merged.mp4',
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
        toolId: 'video-merger',
        fileName: `${files.length} clips merged`,
        inputSize: files.reduce((s, f) => s + f.size, 0),
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបញ្ចូលវីដេអូរួចរាល់!' : 'Videos merged!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') setStatus('idle');
      else {
        setError(err instanceof Error ? err.message : 'Failed to merge videos.');
        setStatus('error');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-white/[0.08] bg-[#12131A] px-4 py-3 text-xs text-[#94A3B8]">
        {locale === 'km'
          ? 'ឃ្លីបវីដេអូត្រូវបានកែទំហំឱ្យស្មើគ្នា (30 fps) ហើយបញ្ចូលគ្នាជា MP4 តែមួយ (វីដេអូដែលបញ្ចូលគ្មានសំឡេង ដើម្បីធានាភាពឆបគ្នារវាងឯកសារផ្សេងគ្នា)។'
          : 'Clips are standardized to the chosen resolution at 30 fps and joined into a single MP4 (audio tracks omitted so clips with/without sound merge reliably).'}
      </div>
      <FileDropzone
        accept={['video/*', '.mp4', '.mov', '.webm', '.mkv']}
        acceptLabel="MP4, MOV, WebM, MKV"
        multiple
        maxSizeMB={80}
        files={files}
        onFilesAdded={(incoming) => {
          resetOutput();
          setFiles((prev) => [...prev, ...incoming].slice(0, 6));
        }}
        onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
        onClearAll={() => {
          resetOutput();
          setFiles([]);
        }}
      />
      {files.length >= 2 && (
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#191A23] px-3 py-2 text-xs">
              <span className="truncate text-[#F8FAFC]">{i + 1}. {f.name}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1 text-[#94A3B8] hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} className="rounded p-1 text-[#94A3B8] hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
          <label className="block max-w-xs space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'ទំហំទិន្នផល' : 'Output resolution'}</span>
            <select value={resolution} onChange={(e) => setResolution(e.target.value as '1280x720' | '1920x1080' | '720x1280')} className="ot-input h-10 w-full text-sm">
              <option value="1280x720">1280 × 720 (HD)</option>
              <option value="1920x1080">1920 × 1080 (Full HD)</option>
              <option value="720x1280">720 × 1280 (Vertical)</option>
            </select>
          </label>
          <button type="button" disabled={status === 'processing'} onClick={handleMerge} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
            <Combine className="h-4 w-4" />
            <span>{locale === 'km' ? 'បញ្ចូលវីដេអូ' : 'Merge Videos'}</span>
          </button>
        </div>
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
        outputName="toolio-merged.mp4"
        onCancel={() => {
          abortRef.current?.abort();
          cancelFFmpeg();
        }}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, 'toolio-merged.mp4')}
      />
      {outputUrl && <video controls src={outputUrl} className="mx-auto max-h-[340px] w-full rounded-lg bg-black" />}
    </div>
  );
}
