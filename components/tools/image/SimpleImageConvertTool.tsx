'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement, stripExtension } from '@/lib/utils/file';

interface SimpleImageConvertToolProps {
  toolId: string;
  accept: string[];
  acceptLabel: string;
  outputMime: 'image/jpeg' | 'image/png';
  outputExt: 'jpg' | 'png';
  buttonLabelEn: string;
  buttonLabelKm: string;
}

export function SimpleImageConvertTool({
  toolId,
  accept,
  acceptLabel,
  outputMime,
  outputExt,
  buttonLabelEn,
  buttonLabelKm,
}: SimpleImageConvertToolProps) {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(92);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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
    setProgress(25);
    const srcUrl = previewUrl ?? URL.createObjectURL(file);
    try {
      const img = await loadImageElement(srcUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable.');
      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      setProgress(75);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Image export failed.'))),
          outputMime,
          outputMime === 'image/jpeg' ? quality / 100 : undefined
        );
      });
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(100);
      setStatus('done');
      recordProcessing({
        toolId,
        fileName: file.name,
        inputSize: file.size,
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានបំលែងរូបភាពរួចរាល់!' : 'Image converted!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
      setStatus('error');
    } finally {
      if (!previewUrl) URL.revokeObjectURL(srcUrl);
    }
  };

  const file = files[0];
  const outName = file ? `${stripExtension(file.name)}.${outputExt}` : `toolio-image.${outputExt}`;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={accept}
        acceptLabel={acceptLabel}
        maxSizeMB={30}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setFiles([f]);
          setPreviewUrl(URL.createObjectURL(f));
        }}
        onRemoveFile={() => {
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
          setFiles([]);
        }}
      />

      {file && outputMime === 'image/jpeg' && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="flex justify-between">
              <span>{locale === 'km' ? 'គុណភាព JPG' : 'JPG Quality'}</span>
              <span className="font-mono text-[#38BDF8]">{quality}%</span>
            </span>
            <input type="range" min={30} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
          </label>
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'ពណ៌ផ្ទៃខាងក្រោយ (សម្រាប់តំបន់ថ្លា)' : 'Matte background color'}</span>
            <div className="flex items-center gap-2">
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-white/10 bg-transparent" />
              <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="ot-input h-9 flex-1 font-mono text-xs" />
            </div>
          </label>
        </div>
      )}

      {file && (
        <button type="button" disabled={status === 'processing'} onClick={handleConvert} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <RefreshCw className="h-4 w-4" />
          <span>{locale === 'km' ? buttonLabelKm : buttonLabelEn}</span>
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
          <img src={outputUrl} alt="Converted preview" className="mx-auto max-h-[300px] rounded object-contain" />
        </div>
      )}
    </div>
  );
}
