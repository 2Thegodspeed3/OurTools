export function parseTimecode(input: string): number | null {
  const raw = input.trim();
  if (!raw) return null;
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const val = Number.parseFloat(raw);
    return Number.isFinite(val) && val >= 0 ? val : null;
  }
  const parts = raw.split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  const nums = parts.map((p) => Number.parseFloat(p));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    const [m, s] = nums;
    if (s >= 60) return null;
    return m * 60 + s;
  }
  const [h, m, s] = nums;
  if (m >= 60 || s >= 60) return null;
  return h * 3600 + m * 60 + s;
}

export function formatTimecode(seconds: number, includeMs = false): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const totalSec = Math.floor(safe);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const base = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (!includeMs) return base;
  const ms = Math.round((safe - totalSec) * 1000);
  return `${base}.${String(Math.min(999, ms)).padStart(3, '0')}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatElapsedMs(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  if (safe < 1000) return `${safe}ms`;
  const sec = safe / 1000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const rem = Math.round(sec % 60);
  return `${m}m ${rem}s`;
}

export function sanitizeDownloadFilename(name: string, fallback = 'toolio-media'): string {
  const cleaned = name
    .trim()
    .replace(/[\x00-\x1F\x7F<>:"/\\|?*]+/g, '-')
    .replace(/\.\.+/g, '.')
    .replace(/^[-.\s]+|[-.\s]+$/g, '')
    .slice(0, 120);
  return cleaned || fallback;
}

export function extractFilenameFromUrl(urlString: string, contentDisposition?: string | null): string {
  if (contentDisposition) {
    const utf8 = contentDisposition.match(/filename\*=UTF-8''([^;\r\n]+)/i);
    if (utf8?.[1]) {
      try {
        return sanitizeDownloadFilename(decodeURIComponent(utf8[1]));
      } catch {
        // Fallback below
      }
    }
    const plain = contentDisposition.match(/filename="?([^";\r\n]+)"?/i);
    if (plain?.[1]) return sanitizeDownloadFilename(plain[1]);
  }
  try {
    const u = new URL(urlString);
    const segment = u.pathname.split('/').filter(Boolean).pop();
    if (segment) return sanitizeDownloadFilename(decodeURIComponent(segment));
  } catch {
    // Fallback below
  }
  return 'toolio-media';
}

export function isPublicIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!clean) return false;

  // IPv6 checks
  if (clean.includes(':')) {
    if (clean === '::' || clean === '::1') return false;
    if (clean.startsWith('::ffff:')) {
      return isPublicIp(clean.slice('::ffff:'.length));
    }
    if (clean.startsWith('fc') || clean.startsWith('fd')) return false; // unique local
    if (clean.startsWith('fe8') || clean.startsWith('fe9') || clean.startsWith('fea') || clean.startsWith('feb')) {
      return false; // link-local
    }
    if (clean.startsWith('ff')) return false; // multicast
    return true;
  }

  // IPv4 checks
  const octets = clean.split('.').map((p) => Number.parseInt(p, 10));
  if (octets.length !== 4 || octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    return false;
  }
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
  if (a === 169 && b === 254) return false; // link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return false; // private
  if (a === 192 && b === 168) return false; // private
  if (a === 192 && b === 0 && (octets[2] === 0 || octets[2] === 2)) return false;
  if (a === 198 && (b === 18 || b === 19 || (b === 51 && octets[2] === 100))) return false;
  if (a === 203 && b === 0 && octets[2] === 113) return false;
  if (a >= 224) return false; // multicast/reserved
  return true;
}

export function isPublicHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!host) return false;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return false;
  }
  if (host === 'metadata' || host === 'metadata.google.internal' || host === 'metadata.goog') {
    return false;
  }
  // Reject integer/hex/octal obfuscated IPv4 hostnames
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return false;
  if (/^0[0-7]+\./.test(host)) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) {
    return isPublicIp(host);
  }
  return host.includes('.');
}

export function validateExternalHttpUrl(raw: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Please enter a URL.' };
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Enter a valid http:// or https:// URL.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// public URLs are allowed.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed.' };
  }
  if (!isPublicHostname(parsed.hostname)) {
    return { ok: false, error: 'Private, local, or internal network URLs are not allowed.' };
  }
  return { ok: true, url: parsed };
}

export type MediaKind = 'image' | 'audio' | 'video';

export function isAllowedMediaContentType(contentType: string | null, expected?: MediaKind): boolean {
  if (!contentType) return false;
  const mime = contentType.split(';')[0].trim().toLowerCase();
  if (expected) {
    return mime.startsWith(`${expected}/`);
  }
  return mime.startsWith('image/') || mime.startsWith('audio/') || mime.startsWith('video/');
}

export interface CollageCell {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function computeCollageCells(
  count: number,
  layout: 'grid' | 'horizontal' | 'vertical' | 'mosaic',
  canvasW: number,
  canvasH: number,
  gap: number
): CollageCell[] {
  const n = Math.max(1, count);
  if (layout === 'horizontal') {
    const w = (canvasW - gap * (n + 1)) / n;
    const h = canvasH - gap * 2;
    return Array.from({ length: n }, (_, i) => ({ x: gap + i * (w + gap), y: gap, w, h }));
  }
  if (layout === 'vertical') {
    const w = canvasW - gap * 2;
    const h = (canvasH - gap * (n + 1)) / n;
    return Array.from({ length: n }, (_, i) => ({ x: gap, y: gap + i * (h + gap), w, h }));
  }
  if (layout === 'mosaic' && n >= 2) {
    const leftW = Math.round((canvasW - gap * 3) * 0.62);
    const rightW = canvasW - gap * 3 - leftW;
    const rightCount = n - 1;
    const cellH = (canvasH - gap * (rightCount + 1)) / rightCount;
    return [
      { x: gap, y: gap, w: leftW, h: canvasH - gap * 2 },
      ...Array.from({ length: rightCount }, (_, i) => ({
        x: gap * 2 + leftW,
        y: gap + i * (cellH + gap),
        w: rightW,
        h: cellH,
      })),
    ];
  }
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const w = (canvasW - gap * (cols + 1)) / cols;
  const h = (canvasH - gap * (rows + 1)) / rows;
  return Array.from({ length: n }, (_, i) => ({
    x: gap + (i % cols) * (w + gap),
    y: gap + Math.floor(i / cols) * (h + gap),
    w,
    h,
  }));
}

export function getUpscaleDimensions(
  srcW: number,
  srcH: number,
  scale: number,
  maxSide = 4096
): { width: number; height: number; capped: boolean } {
  const safeW = Math.max(1, srcW);
  const safeH = Math.max(1, srcH);
  let targetW = Math.round(safeW * scale);
  let targetH = Math.round(safeH * scale);
  let capped = false;
  if (targetW > maxSide || targetH > maxSide) {
    const ratio = Math.min(maxSide / targetW, maxSide / targetH);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));
    capped = true;
  }
  return { width: targetW, height: targetH, capped };
}

export function computeAspectRatioLabel(w: number, h: number): string {
  if (!w || !h) return '—';
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(Math.round(w), Math.round(h));
  const rw = Math.round(w) / g;
  const rh = Math.round(h) / g;
  if (rw > 32 || rh > 32) return `${(w / h).toFixed(2)}:1`;
  return `${rw}:${rh}`;
}
