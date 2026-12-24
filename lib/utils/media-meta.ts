export interface AudioMetadataResult {
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  container: string;
  durationSec: number | null;
  sampleRate: number | null;
  channels: number | null;
  estimatedBitrateKbps: number | null;
  tags: Record<string, string>;
}

export interface VideoMetadataResult {
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  container: string;
  width: number;
  height: number;
  durationSec: number;
  estimatedBitrateKbps: number | null;
  lastModified: string;
}

function readSyncSafeInt(view: DataView, offset: number): number {
  return (
    ((view.getUint8(offset) & 0x7f) << 21) |
    ((view.getUint8(offset + 1) & 0x7f) << 14) |
    ((view.getUint8(offset + 2) & 0x7f) << 7) |
    (view.getUint8(offset + 3) & 0x7f)
  );
}

function decodeTextFrame(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  const encoding = bytes[0];
  const body = bytes.subarray(1);
  try {
    if (encoding === 1 || encoding === 2) {
      return new TextDecoder(encoding === 2 ? 'utf-16be' : 'utf-16').decode(body).replace(/\0/g, '').trim();
    }
    if (encoding === 3) {
      return new TextDecoder('utf-8').decode(body).replace(/\0/g, '').trim();
    }
    return new TextDecoder('iso-8859-1').decode(body).replace(/\0/g, '').trim();
  } catch {
    return '';
  }
}

const ID3_LABELS: Record<string, string> = {
  TIT2: 'Title',
  TPE1: 'Artist',
  TALB: 'Album',
  TPE2: 'Album Artist',
  TYER: 'Year',
  TDRC: 'Date',
  TCON: 'Genre',
  TRCK: 'Track',
  TENC: 'Encoder',
  COMM: 'Comment',
};

export function parseId3v2Tags(buffer: ArrayBuffer): Record<string, string> {
  const tags: Record<string, string> = {};
  if (buffer.byteLength < 10) return tags;
  const view = new DataView(buffer);
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2));
  if (magic !== 'ID3') return tags;

  const version = view.getUint8(3);
  const tagSize = Math.min(readSyncSafeInt(view, 6), buffer.byteLength - 10);
  let offset = 10;
  const end = 10 + tagSize;

  while (offset + 10 <= end) {
    const id = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const size =
      version === 4 ? readSyncSafeInt(view, offset + 4) : view.getUint32(offset + 4, false);
    if (size <= 0 || offset + 10 + size > buffer.byteLength) break;
    if (ID3_LABELS[id]) {
      const val = decodeTextFrame(new Uint8Array(buffer, offset + 10, size));
      if (val) tags[ID3_LABELS[id]] = val;
    }
    offset += 10 + size;
  }
  return tags;
}

export function detectContainer(file: File, buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer, 0, Math.min(16, buffer.byteLength));
  const ascii = String.fromCharCode(...Array.from(bytes));
  if (ascii.startsWith('ID3')) return 'MP3 (ID3v2)';
  if (ascii.startsWith('RIFF') && ascii.includes('WAVE')) return 'WAV (RIFF)';
  if (ascii.startsWith('fLaC')) return 'FLAC';
  if (ascii.startsWith('OggS')) return 'OGG';
  if (ascii.slice(4, 8) === 'ftyp') return `MP4/M4A (${ascii.slice(8, 12).trim()})`;
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'WebM / MKV';
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return 'MP3 (MPEG)';
  return file.type || file.name.split('.').pop()?.toUpperCase() || 'Unknown';
}

export async function inspectAudioFile(file: File): Promise<AudioMetadataResult> {
  const slice = await file.slice(0, Math.min(file.size, 512 * 1024)).arrayBuffer();
  const container = detectContainer(file, slice);
  const tags = parseId3v2Tags(slice);

  let durationSec: number | null = null;
  let sampleRate: number | null = null;
  let channels: number | null = null;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && file.size <= 40 * 1024 * 1024) {
      const ctx = new AudioCtx();
      try {
        const full = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(full.slice(0));
        durationSec = decoded.duration;
        sampleRate = decoded.sampleRate;
        channels = decoded.numberOfChannels;
      } finally {
        await ctx.close();
      }
    }
  } catch {
    // Fallback to HTMLAudioElement for duration only
    durationSec = await new Promise<number | null>((resolve) => {
      const url = URL.createObjectURL(file);
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      const cleanup = () => URL.revokeObjectURL(url);
      audio.onloadedmetadata = () => {
        const d = Number.isFinite(audio.duration) ? audio.duration : null;
        cleanup();
        resolve(d);
      };
      audio.onerror = () => {
        cleanup();
        resolve(null);
      };
      audio.src = url;
    });
  }

  const estimatedBitrateKbps =
    durationSec && durationSec > 0 ? Math.round((file.size * 8) / durationSec / 1000) : null;

  return {
    fileName: file.name,
    sizeBytes: file.size,
    mimeType: file.type || 'audio/*',
    container,
    durationSec,
    sampleRate,
    channels,
    estimatedBitrateKbps,
    tags,
  };
}

export async function inspectVideoFile(file: File): Promise<VideoMetadataResult> {
  const slice = await file.slice(0, 64).arrayBuffer();
  const container = detectContainer(file, slice);
  const url = URL.createObjectURL(file);
  try {
    const meta = await new Promise<{ width: number; height: number; durationSec: number }>((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      video.onloadedmetadata = () => {
        resolve({
          width: video.videoWidth || 0,
          height: video.videoHeight || 0,
          durationSec: Number.isFinite(video.duration) ? video.duration : 0,
        });
      };
      video.onerror = () => reject(new Error('This browser could not decode metadata from the selected video.'));
      video.src = url;
    });
    const estimatedBitrateKbps =
      meta.durationSec > 0 ? Math.round((file.size * 8) / meta.durationSec / 1000) : null;
    return {
      fileName: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'video/*',
      container,
      width: meta.width,
      height: meta.height,
      durationSec: meta.durationSec,
      estimatedBitrateKbps,
      lastModified: new Date(file.lastModified).toISOString().slice(0, 10),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
