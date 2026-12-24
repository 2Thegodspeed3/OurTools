'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, stripExtension } from '@/lib/utils/file';

export default function HeicToJpgTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [outFormat, setOutFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);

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

  const handleConvert = async () => {
    const file = files[0];
    if (!file) return;
    resetOutput();
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(15);
    try {
      const heic2any = (await import('heic2any')).default;
      setProgress(45);
      const result = await heic2any({
        blob: file,
        toType: outFormat,
        quality: quality / 100,
      });
      const blob = Array.isArray(result) ? result[0] : result;
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(100);
      setStatus('done');
      recordProcessing({
        toolId: 'heic-to-jpg',
        fileName: file.name,
        inputSize: file.size,
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបំលែង HEIC រួចរាល់!' : 'HEIC photo converted!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode HEIC file.');
      setStatus('error');
    }
  };

  const file = files[0];
  const ext = outFormat === 'image/png' ? 'png' : 'jpg';
  const outName = file ? `${stripExtension(file.name)}.${ext}` : `toolio-photo.${ext}`;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/heic', 'image/heif', '.heic', '.heif']}
        acceptLabel="HEIC, HEIF"
        maxSizeMB={30}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          setFiles([f]);
        }}
        onRemoveFile={() => {
          resetOutput();
          setFiles([]);
        }}
      />
      {file && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'ទម្រង់ទិន្នផល' : 'Output format'}</span>
            <select value={outFormat} onChange={(e) => setOutFormat(e.target.value as 'image/jpeg' | 'image/png')} className="ot-input h-10 w-full text-sm">
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="flex justify-between">
              <span>{locale === 'km' ? 'គុណភាព' : 'Quality'}</span>
              <span className="font-mono text-[#38BDF8]">{quality}%</span>
            </span>
            <input type="range" min={30} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
          </label>
        </div>
      )}
      {file && (
        <button type="button" disabled={status === 'processing'} onClick={handleConvert} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <RefreshCw className="h-4 w-4" />
          <span>{locale === 'km' ? `បំលែងទៅ ${ext.toUpperCase()}` : `Convert to ${ext.toUpperCase()}`}</span>
        </button>
      )}
      <ProcessingPanel
        status={status}
        progress={progress}
        error={error}
        startedAt={startedAt}
        elapsedMs={elapsedMs}
        inputSize={file?.size}
        outputSize={outputBlob?.size}
        outputName={outName}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, outName)}
      />
      {outputUrl && (
        <div className="rounded-xl border border-emerald-500/20 bg-[#12131A] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={outputUrl} alt="Converted HEIC preview" className="mx-auto max-h-[300px] rounded object-contain" />
        </div>
      )}
    </div>
  );
}
