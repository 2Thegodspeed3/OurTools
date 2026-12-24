'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Combine } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { cancelFFmpeg, getExtension, runFFmpegJob } from '@/lib/media/ffmpeg-client';
import { downloadBlob } from '@/lib/utils/file';

export default function AudioMergerTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [outFormat, setOutFormat] = useState<'mp3' | 'wav'>('mp3');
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

  const moveFile = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= files.length) return;
    const copy = [...files];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setFiles(copy);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError(locale === 'km' ? 'សូមបញ្ចូលឯកសារសំឡេងយ៉ាងតិច ២។' : 'Add at least 2 audio files to merge.');
      setStatus('error');
      return;
    }
    resetOutput();
    const controller = new AbortController();
    abortRef.current = controller;
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(5);

    const inputs = files.map((f, i) => ({
      name: `track${i}.${getExtension(f.name, 'mp3')}`,
      data: f,
    }));
    const filterInputs = inputs.map((_, i) => `[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo[a${i}]`).join(';');
    const concatRefs = inputs.map((_, i) => `[a${i}]`).join('');
    const outFile = `merged.${outFormat}`;
    const args = [
      '-y',
      ...inputs.flatMap((inp) => ['-i', inp.name]),
      '-filter_complex',
      `${filterInputs};${concatRefs}concat=n=${inputs.length}:v=0:a=1[outa]`,
      '-map',
      '[outa]',
      ...(outFormat === 'mp3' ? ['-codec:a', 'libmp3lame', '-b:a', '192k'] : ['-acodec', 'pcm_s16le']),
      outFile,
    ];

    try {
      const blob = await runFFmpegJob({
        inputs,
        outputName: outFile,
        outputMime: outFormat === 'mp3' ? 'audio/mpeg' : 'audio/wav',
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
        toolId: 'audio-merger',
        fileName: `${files.length} tracks merged`,
        inputSize: files.reduce((acc, f) => acc + f.size, 0),
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបញ្ចូលសំឡេងរួចរាល់!' : 'Audio tracks merged!', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('idle');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to merge audio tracks.');
        setStatus('error');
      }
    }
  };

  const totalInput = files.reduce((sum, f) => sum + f.size, 0);
  const outName = `toolio-merged.${outFormat}`;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg', '.aac']}
        acceptLabel="MP3, WAV, M4A, FLAC, OGG"
        multiple
        maxSizeMB={80}
        files={files}
        onFilesAdded={(incoming) => {
          resetOutput();
          setFiles((prev) => [...prev, ...incoming].slice(0, 12));
        }}
        onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
        onClearAll={() => {
          resetOutput();
          setFiles([]);
        }}
      />

      {files.length >= 2 && (
        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#94A3B8]">
              {locale === 'km' ? 'លំដាប់បទ (កែលំដាប់ខាងក្រោម)' : 'Track order'}
            </p>
            {files.map((f, i) => (
              <div key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#191A23] px-3 py-2 text-xs">
                <span className="truncate text-[#F8FAFC]">
                  {i + 1}. {f.name}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => moveFile(i, -1)} disabled={i === 0} className="rounded p-1 text-[#94A3B8] hover:text-white disabled:opacity-30">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveFile(i, 1)} disabled={i === files.length - 1} className="rounded p-1 text-[#94A3B8] hover:text-white disabled:opacity-30">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <label className="block max-w-xs space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="block font-medium">{locale === 'km' ? 'ទម្រង់ទិន្នផល' : 'Output format'}</span>
            <select value={outFormat} onChange={(e) => setOutFormat(e.target.value as 'mp3' | 'wav')} className="ot-input h-10 w-full text-sm">
              <option value="mp3">MP3 (192 kbps)</option>
              <option value="wav">WAV (PCM)</option>
            </select>
          </label>

          <button type="button" disabled={status === 'processing'} onClick={handleMerge} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
            <Combine className="h-4 w-4" />
            <span>{locale === 'km' ? 'បញ្ចូលសំឡេង' : 'Merge Audio Tracks'}</span>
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
        inputSize={totalInput || null}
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
          <p className="text-xs font-medium text-emerald-300">{locale === 'km' ? 'សំឡេងដែលបានបញ្ចូល' : 'Merged audio preview'}</p>
          <audio controls src={outputUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}
