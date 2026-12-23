'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadDataUrl, loadImageElement, readFileAsDataUrl } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

const SIZES = [16, 32, 48, 180, 192, 512];

interface IconAsset {
  size: number;
  dataUrl: string;
}

export default function FaviconGeneratorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [radius, setRadius] = useState(0);
  const [assets, setAssets] = useState<IconAsset[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generate = async (targetFile: File, cornerPct: number) => {
    setError(null);
    try {
      const src = await readFileAsDataUrl(targetFile);
      const img = await loadImageElement(src);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;

      const created: IconAsset[] = SIZES.map((size) => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return { size, dataUrl: '' };
        if (cornerPct > 0) {
          const r = (size * cornerPct) / 100;
          ctx.beginPath();
          ctx.moveTo(r, 0);
          ctx.lineTo(size - r, 0);
          ctx.quadraticCurveTo(size, 0, size, r);
          ctx.lineTo(size, size - r);
          ctx.quadraticCurveTo(size, size, size - r, size);
          ctx.lineTo(r, size);
          ctx.quadraticCurveTo(0, size, 0, size - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.closePath();
          ctx.clip();
        }
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        return { size, dataUrl: canvas.toDataURL('image/png') };
      });
      setAssets(created);
      toast('Favicons generated.', 'success');
    } catch {
      setError('Failed to generate favicons.');
    }
  };

  const htmlSnippet = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

  const reset = () => {
    setFile(null);
    setAssets([]);
    setRadius(0);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', '.png', '.jpg', '.jpeg', '.webp', '.svg']}
        acceptLabel="PNG, JPEG, WebP, SVG"
        files={file ? [file] : []}
        onFilesAdded={(files) => {
          setFile(files[0]);
          generate(files[0], radius);
        }}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <label htmlFor="fav-rad" className="text-xs text-[#CBD5E1] whitespace-nowrap">
              Corner radius: <span className="font-mono text-[#F8FAFC] tabular-nums">{radius}%</span>
            </label>
            <input
              id="fav-rad"
              type="range"
              min="0"
              max="50"
              value={radius}
              onChange={(e) => {
                const next = Number(e.target.value);
                setRadius(next);
                if (file) generate(file, next);
              }}
              className="w-full accent-[#8B5CF6]"
            />
          </div>
          <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
            <RotateCcw className="h-4 w-4" />
            <span>{t.tool.reset}</span>
          </button>
        </div>
      )}

      {assets.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {assets.map((asset) => (
              <div key={asset.size} className="flex flex-col items-center gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#0B0C10]">
                  <img
                    src={asset.dataUrl}
                    alt={`${asset.size}x${asset.size} favicon`}
                    style={{ width: Math.min(48, asset.size), height: Math.min(48, asset.size) }}
                  />
                </div>
                <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                  {asset.size}×{asset.size}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    downloadDataUrl(
                      asset.dataUrl,
                      asset.size === 180 ? 'apple-touch-icon.png' : `favicon-${asset.size}x${asset.size}.png`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#CBD5E1]">HTML link tags</span>
              <CopyButton value={htmlSnippet} />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#12131A] p-4 font-mono text-xs text-[#CBD5E1]">
              {htmlSnippet}
            </pre>
          </div>
        </>
      )}
    </div>
  );
}
