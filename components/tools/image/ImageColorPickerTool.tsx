'use client';

import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { CopyButton } from '@/components/common/CopyButton';
import { loadImageElement, readFileAsDataUrl } from '@/lib/utils/file';
import { rgbToHex, rgbToHsl } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

interface PickedColor {
  hex: string;
  rgb: string;
  hsl: string;
}

export default function ImageColorPickerTool() {
  const { t } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [picked, setPicked] = useState<PickedColor | null>(null);
  const [history, setHistory] = useState<PickedColor[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setFile(f);
    setPicked(null);
    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxW = 900;
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } catch {
      setError('Could not load image.');
    }
  };

  const samplePixel = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    const hslObj = rgbToHsl(pixel[0], pixel[1], pixel[2]);
    const entry: PickedColor = {
      hex,
      rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`,
      hsl: `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`,
    };
    setPicked(entry);
    setHistory((prev) => [entry, ...prev.filter((c) => c.hex !== hex)].slice(0, 8));
  };

  const reset = () => {
    setFile(null);
    setPicked(null);
    setHistory([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp', '.png', '.jpg', '.jpeg', '.webp']}
        acceptLabel="PNG, JPEG, WebP"
        files={file ? [file] : []}
        onFilesAdded={handleFile}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-2">
            <p className="text-xs text-[#94A3B8]">Click anywhere on the image to sample a pixel color.</p>
            <div className="overflow-auto rounded-xl border border-white/[0.08] bg-[#0B0C10] p-2">
              <canvas
                ref={canvasRef}
                onClick={samplePixel}
                data-testid="image-color-canvas"
                className="mx-auto max-w-full cursor-crosshair rounded"
              />
            </div>
          </div>

          <div className="space-y-4">
            {picked ? (
              <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-3">
                <div
                  className="h-20 w-full rounded-lg border border-white/10"
                  style={{ backgroundColor: picked.hex }}
                />
                {([
                  ['HEX', picked.hex],
                  ['RGB', picked.rgb],
                  ['HSL', picked.hsl],
                ] as const).map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#94A3B8]">{label}</p>
                      <p className="font-mono text-xs text-[#F8FAFC]">{val}</p>
                    </div>
                    <CopyButton value={val} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-[#94A3B8]">
                No pixel selected yet.
              </div>
            )}

            {history.length > 0 && (
              <div>
                <p className="mb-2 text-xs text-[#94A3B8]">Sampled swatches</p>
                <div className="flex flex-wrap gap-2">
                  {history.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setPicked(c)}
                      title={c.hex}
                      aria-label={`Select color ${c.hex}`}
                      className="h-8 w-8 rounded-md border border-white/15"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5 w-full justify-center">
              <RotateCcw className="h-4 w-4" />
              <span>{t.tool.reset}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
