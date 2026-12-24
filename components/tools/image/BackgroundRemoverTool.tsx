'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Pipette, Sparkles } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, stripExtension } from '@/lib/utils/file';

type RemovalMode = 'ai' | 'chroma';

interface BackgroundRemovalModule {
  removeBackground: (
    image: Blob | File | string,
    config?: {
      progress?: (key: string, current: number, total: number) => void;
    }
  ) => Promise<Blob>;
}

const REMOTE_BG_REMOVAL_ESM = 'https://esm.sh/@imgly/background-removal@1.5.5';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

export default function BackgroundRemoverTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [mode, setMode] = useState<RemovalMode>('ai');
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [targetColor, setTargetColor] = useState('#ffffff');
  const [tolerance, setTolerance] = useState(42);
  const [feather, setFeather] = useState(18);
  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const sampleImgRef = useRef<HTMLImageElement | null>(null);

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

  const resetOutput = useCallback(() => {
    setOutputUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setOutputBlob(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
  }, []);

  const handleSampleCorner = async (url: string) => {
    try {
      const img = await loadImageElement(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      setTargetColor(rgbToHex(r, g, b));
    } catch {
      // Keep current color if sampling fails
    }
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (mode !== 'chroma' || !sampleImgRef.current) return;
    const img = sampleImgRef.current;
    const rect = img.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    const px = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(xRatio * img.naturalWidth)));
    const py = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(yRatio * img.naturalHeight)));

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(px, py, 1, 1).data;
    const sampled = rgbToHex(r, g, b);
    setTargetColor(sampled);
    toast(
      locale === 'km' ? `បានជ្រើសពណ៌ផ្ទៃខាងក្រោយ ${sampled}` : `Sampled background color ${sampled}`,
      'info'
    );
  };

  const runChromaCutout = async (file: File, start: number) => {
    setStage(locale === 'km' ? 'កំពុងលុបពណ៌ផ្ទៃខាងក្រោយលើឧបករណ៍…' : 'Removing background color locally…');
    setProgress(35);
    const srcUrl = previewUrl ?? URL.createObjectURL(file);
    const shouldRevoke = !previewUrl;
    try {
      const img = await loadImageElement(srcUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const [tr, tg, tb] = hexToRgb(targetColor);
      const maxDist = Math.sqrt(3 * 255 * 255);
      const thresh = (tolerance / 100) * maxDist * 0.55;
      const soft = (feather / 100) * maxDist * 0.35;

      for (let i = 0; i < data.length; i += 4) {
        const dr = data[i] - tr;
        const dg = data[i + 1] - tg;
        const db = data[i + 2] - tb;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (dist <= thresh) {
          data[i + 3] = 0;
        } else if (soft > 0 && dist < thresh + soft) {
          const factor = (dist - thresh) / soft;
          data[i + 3] = Math.round(data[i + 3] * factor);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setProgress(90);

      const resultBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('Failed to export PNG cutout.'))),
          'image/png'
        );
      });

      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setOutputBlob(resultBlob);
      setOutputUrl(URL.createObjectURL(resultBlob));
      setProgress(100);
      setStatus('done');
      recordProcessing({
        toolId: 'background-remover',
        fileName: file.name,
        inputSize: file.size,
        outputSize: resultBlob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានលុបផ្ទៃខាងក្រោយរួចរាល់!' : 'Background removed locally!', 'success');
    } finally {
      if (shouldRevoke) URL.revokeObjectURL(srcUrl);
    }
  };

  const runAiRemoval = async (file: File, start: number) => {
    setStage(
      locale === 'km'
        ? 'កំពុងផ្ទុកម៉ូដែល AI ឥតគិតថ្លៃ (ដំណើរការដំបូងទាញយក ~40 MB)…'
        : 'Loading free local AI model (first run downloads ~40 MB)…'
    );
    setProgress(8);

    // Load remotely at runtime so webpack/Next.js build stays fast and lightweight.
    const dynamicImport = new Function('u', 'return import(u)') as (
      url: string
    ) => Promise<BackgroundRemovalModule>;
    const mod = await dynamicImport(REMOTE_BG_REMOVAL_ESM);
    if (!mod || typeof mod.removeBackground !== 'function') {
      throw new Error('Could not initialize the browser AI segmentation module.');
    }

    const resultBlob = await mod.removeBackground(file, {
      progress: (key, current, total) => {
        const pct = total > 0 ? Math.round((current / total) * 100) : 50;
        setProgress(Math.max(10, Math.min(98, pct)));
        setStage(
          key.includes('fetch')
            ? locale === 'km'
              ? 'កំពុងទាញយកទិន្នន័យម៉ូដែល AI ឥតគិតថ្លៃ…'
              : 'Downloading free local AI model…'
            : locale === 'km'
              ? 'កំពុងលុបផ្ទៃខាងក្រោយលើឧបករណ៍…'
              : 'Removing background on device…'
        );
      },
    });

    const elapsed = Date.now() - start;
    setElapsedMs(elapsed);
    setOutputBlob(resultBlob);
    setOutputUrl(URL.createObjectURL(resultBlob));
    setProgress(100);
    setStatus('done');
    recordProcessing({
      toolId: 'background-remover',
      fileName: file.name,
      inputSize: file.size,
      outputSize: resultBlob.size,
      durationMs: elapsed,
      status: 'success',
    });
    toast(locale === 'km' ? 'បានលុបផ្ទៃខាងក្រោយរួចរាល់!' : 'Background removed locally!', 'success');
  };

  const handleRemove = async () => {
    const file = files[0];
    if (!file) return;
    resetOutput();
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(5);

    try {
      if (mode === 'chroma') {
        await runChromaCutout(file, start);
      } else {
        await runAiRemoval(file, start);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? locale === 'km'
            ? `មិនអាចដំណើរការបានទេ៖ ${err.message}។ អ្នកអាចសាកល្បងរបៀប Color Cutout ភ្លាមៗបាន។`
            : `Could not remove background: ${err.message}. You can switch to Instant Color Cutout mode to process offline right away.`
          : locale === 'km'
            ? 'ការលុបផ្ទៃខាងក្រោយបានបរាជ័យលើឧបករណ៍នេះ។'
            : 'Background removal failed on this device.'
      );
      setStatus('error');
    }
  };

  const file = files[0];
  const outName = file ? `${stripExtension(file.name)}-no-bg.png` : 'toolio-cutout.png';

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode('ai')}
          className={`rounded-xl border p-3.5 text-left transition-colors ${
            mode === 'ai'
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#F8FAFC]'
              : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8] hover:border-white/20'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
            <span>{locale === 'km' ? 'AI លើឧបករណ៍ (រូបថតទូទៅ)' : 'On-device AI (Photos & People)'}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
            {locale === 'km'
              ? 'ឥតគិតថ្លៃ មិនផ្ញើរូបទៅម៉ាស៊ីនមេ។ ប្រើលើកដំបូងទាញយកម៉ូដែល ~40 MB។'
              : 'Free open-source model in browser. Photos never leave your device (~40 MB first-run download).'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('chroma')}
          className={`rounded-xl border p-3.5 text-left transition-colors ${
            mode === 'chroma'
              ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#F8FAFC]'
              : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8] hover:border-white/20'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Pipette className="h-4 w-4 text-[#38BDF8]" />
            <span>{locale === 'km' ? 'លុបពណ៌ភ្លាមៗ (ក្រៅបណ្តាញ)' : 'Instant Color Cutout (Offline)'}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
            {locale === 'km'
              ? 'លុបផ្ទៃពណ៌ឯកសណ្ឋាន (ស, បៃតង, ខៀវ) ភ្លាមៗ ដោយមិនចាំបាច់ទាញយកម៉ូដែល។'
              : 'Zero download, ideal for solid studio, white, or green backgrounds on any phone.'}
          </p>
        </button>
      </div>

      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        maxSizeMB={15}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          const url = URL.createObjectURL(f);
          setFiles([f]);
          setPreviewUrl(url);
          void handleSampleCorner(url);
        }}
        onRemoveFile={() => {
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
          setFiles([]);
        }}
      />

      {mode === 'chroma' && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="block font-medium">
              {locale === 'km' ? 'ពណ៌ផ្ទៃខាងក្រោយ' : 'Background color'}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={targetColor}
                onChange={(e) => setTargetColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-white/10 bg-transparent"
              />
              <input
                type="text"
                value={targetColor}
                onChange={(e) => setTargetColor(e.target.value)}
                className="ot-input h-9 flex-1 font-mono text-xs"
              />
            </div>
          </label>

          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="flex justify-between font-medium">
              <span>{locale === 'km' ? 'កម្រិតភាពដូចគ្នា' : 'Tolerance'}</span>
              <span className="text-[#38BDF8]">{tolerance}%</span>
            </span>
            <input
              type="range"
              min={5}
              max={100}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full accent-[#38BDF8]"
            />
          </label>

          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span className="flex justify-between font-medium">
              <span>{locale === 'km' ? 'ភាពទន់គែម' : 'Edge feather'}</span>
              <span className="text-[#8B5CF6]">{feather}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={80}
              value={feather}
              onChange={(e) => setFeather(Number(e.target.value))}
              className="w-full accent-[#8B5CF6]"
            />
          </label>
        </div>
      )}

      {file && (
        <button
          type="button"
          disabled={status === 'processing'}
          onClick={handleRemove}
          className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Eraser className="h-4 w-4" />
          <span>{locale === 'km' ? 'លុបផ្ទៃខាងក្រោយ' : 'Remove Background'}</span>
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
        outputName={outName}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, outName)}
      />

      {(previewUrl || outputUrl) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {previewUrl && (
            <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3">
              <p className="mb-2 text-xs text-[#94A3B8]">
                {mode === 'chroma'
                  ? locale === 'km'
                    ? 'រូបដើម (ចុចលើរូបដើម្បីជ្រើសពណ៌ផ្ទៃ)'
                    : 'Original (click any pixel to pick color)'
                  : locale === 'km'
                    ? 'រូបដើម'
                    : 'Original'}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={sampleImgRef}
                src={previewUrl}
                alt="Original"
                onClick={handlePreviewClick}
                className={`mx-auto max-h-[300px] rounded object-contain ${
                  mode === 'chroma' ? 'cursor-crosshair' : ''
                }`}
              />
            </div>
          )}
          {outputUrl && (
            <div className="rounded-xl border border-emerald-500/20 bg-[linear-gradient(45deg,#1d1f2b_25%,transparent_25%),linear-gradient(-45deg,#1d1f2b_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#1d1f2b_75%),linear-gradient(-45deg,transparent_75%,#1d1f2b_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] p-3">
              <p className="mb-2 text-xs font-medium text-emerald-300">
                {locale === 'km' ? 'លទ្ធផលគ្មានផ្ទៃខាងក្រោយ (PNG)' : 'Transparent cutout (PNG)'}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={outputUrl} alt="Background removed" className="mx-auto max-h-[300px] rounded object-contain" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
