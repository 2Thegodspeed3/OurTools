'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadDataUrl, downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function QrGeneratorTool() {
  const { toast } = useApp();
  const [content, setContent] = useState('https://toolioproject.vercel.app');
  const [size, setSize] = useState(512);
  const [darkColor, setDarkColor] = useState('#050507');
  const [lightColor, setLightColor] = useState('#FFFFFF');
  const [level, setLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [pngUrl, setPngUrl] = useState('');
  const [svgString, setSvgString] = useState('');
  const [error, setError] = useState<string | null>(null);

  const hasContent = content.trim().length > 0;

  useEffect(() => {
    let active = true;
    const value = content.trim();
    if (!value) {
      return;
    }
    const opts = {
      width: size,
      margin: 2,
      errorCorrectionLevel: level,
      color: { dark: darkColor, light: lightColor },
    };
    const timer = window.setTimeout(() => {
      import('qrcode')
        .then(({ default: QRCode }) =>
          Promise.all([
            QRCode.toDataURL(value, opts),
            QRCode.toString(value, { ...opts, type: 'svg' }),
          ])
        )
        .then(([dataUrl, svg]) => {
          if (!active) return;
          setPngUrl(dataUrl);
          setSvgString(svg);
          setError(null);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : 'Could not generate QR code.');
        });
    }, 100);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [content, size, darkColor, lightColor, level]);

  return (
    <div className="grid gap-8 md:grid-cols-12">
      <div className="space-y-4 md:col-span-7">
        <div>
          <label htmlFor="qr-text" className="mb-1.5 block text-xs font-medium text-[#E5E7F2]">
            URL, text, phone number, or Wi-Fi string
          </label>
          <textarea
            id="qr-text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="https://example.com"
            className="ot-input w-full font-mono text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-size" className="mb-1.5 block text-xs text-[#E5E7F2]">
              Resolution: <span className="font-mono tabular-nums">{size}px</span>
            </label>
            <input id="qr-size" type="range" min="200" max="1024" step="64" value={size} onChange={(e) => setSize(Number(e.target.value))} className="mt-2 w-full accent-[#8B5CF6]" />
          </div>
          <div>
            <label htmlFor="qr-level" className="mb-1.5 block text-xs text-[#E5E7F2]">Error correction</label>
            <select id="qr-level" value={level} onChange={(e) => setLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')} className="ot-input w-full">
              <option value="L">L (7% recovery)</option>
              <option value="M">M (15% recovery)</option>
              <option value="Q">Q (25% recovery)</option>
              <option value="H">H (30% recovery)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs text-[#E5E7F2]">Foreground</label>
            <div className="flex items-center gap-2">
              <input type="color" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} aria-label="QR foreground color" className="h-10 w-12 rounded border border-white/10 bg-[#0B0A10] p-0.5" />
              <input type="text" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} className="ot-input w-full font-mono text-xs uppercase" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#E5E7F2]">Background</label>
            <div className="flex items-center gap-2">
              <input type="color" value={lightColor} onChange={(e) => setLightColor(e.target.value)} aria-label="QR background color" className="h-10 w-12 rounded border border-white/10 bg-[#0B0A10] p-0.5" />
              <input type="text" value={lightColor} onChange={(e) => setLightColor(e.target.value)} className="ot-input w-full font-mono text-xs uppercase" />
            </div>
          </div>
        </div>

        {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}
      </div>

      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-[#262230] bg-[#0B0A10] p-6 md:col-span-5">
        {hasContent && pngUrl ? (
          <img
            src={pngUrl}
            alt="Generated QR code"
            data-testid="qr-preview-image"
            className="h-56 w-56 rounded-lg border border-white/10 bg-white p-2 object-contain"
          />
        ) : (
          <div className="flex h-56 w-56 items-center justify-center rounded-lg border border-dashed border-white/15 text-xs text-[#92909F]">
            Enter text to generate QR
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            disabled={!hasContent || !pngUrl}
            onClick={() => {
              downloadDataUrl(pngUrl, 'osja-qr.png');
              toast('QR PNG downloaded.', 'success');
            }}
            className="ot-btn-primary inline-flex items-center gap-2 text-xs"
          >
            <Download className="h-4 w-4" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            disabled={!hasContent || !svgString}
            onClick={() => {
              downloadText(svgString, 'osja-qr.svg', 'image/svg+xml');
              toast('QR SVG downloaded.', 'success');
            }}
            className="ot-btn-secondary inline-flex items-center gap-2 text-xs"
          >
            <Download className="h-4 w-4" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
