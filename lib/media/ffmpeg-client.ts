'use client';

import type { FFmpeg } from '@ffmpeg/ffmpeg';

type ProgressHandler = (percent: number, stage: string) => void;

const CORE_VERSION = '0.12.6';
const CORE_CDNS = [
  `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/umd`,
  `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/umd`,
];

let ffmpegInstance: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;
let logLines: string[] = [];

export function getLastFfmpegLogs(): string {
  return logLines.slice(-12).join('\n');
}

export async function loadFFmpeg(onProgress?: ProgressHandler): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegInstance.loaded) return ffmpegInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    onProgress?.(4, 'Loading FFmpeg engine…');
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      import('@ffmpeg/ffmpeg'),
      import('@ffmpeg/util'),
    ]);

    const instance = new FFmpeg();
    logLines = [];
    instance.on('log', ({ message }) => {
      if (message) {
        logLines.push(message);
        if (logLines.length > 60) logLines.shift();
      }
    });

    let lastErr: unknown = null;
    for (const baseURL of CORE_CDNS) {
      try {
        onProgress?.(8, 'Downloading media engine (~31 MB, cached by browser)…');
        const coreURL = await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        await instance.load({ coreURL, wasmURL });
        ffmpegInstance = instance;
        onProgress?.(15, 'Media engine ready');
        return instance;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr instanceof Error
      ? new Error(`Failed to load FFmpeg WebAssembly engine: ${lastErr.message}`)
      : new Error('Failed to load FFmpeg WebAssembly engine. Check your internet connection.');
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    ffmpegInstance = null;
    throw err;
  }
}

export function cancelFFmpeg(): void {
  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {
      // Ignore
    }
  }
  ffmpegInstance = null;
  loadPromise = null;
}

export interface FfmpegJobOptions {
  inputs: Array<{ name: string; data: File | Blob | Uint8Array }>;
  outputName: string;
  outputMime: string;
  args: string[];
  onProgress?: ProgressHandler;
  signal?: AbortSignal;
}

export async function runFFmpegJob(options: FfmpegJobOptions): Promise<Blob> {
  const { inputs, outputName, outputMime, args, onProgress, signal } = options;
  if (signal?.aborted) throw new DOMException('Processing cancelled.', 'AbortError');

  const ffmpeg = await loadFFmpeg(onProgress);
  if (signal?.aborted) throw new DOMException('Processing cancelled.', 'AbortError');

  const { fetchFile } = await import('@ffmpeg/util');
  const progressCb = ({ progress }: { progress: number }) => {
    const clamped = Math.max(0, Math.min(1, progress));
    onProgress?.(Math.round(15 + clamped * 82), 'Processing media…');
  };
  ffmpeg.on('progress', progressCb);

  const onAbort = () => cancelFFmpeg();
  signal?.addEventListener('abort', onAbort, { once: true });

  const written: string[] = [];
  try {
    logLines = [];
    for (const input of inputs) {
      const bytes = input.data instanceof Uint8Array ? input.data : await fetchFile(input.data);
      await ffmpeg.writeFile(input.name, bytes);
      written.push(input.name);
    }

    onProgress?.(18, 'Processing media…');
    const exitCode = await ffmpeg.exec(args);
    if (signal?.aborted) throw new DOMException('Processing cancelled.', 'AbortError');
    if (exitCode !== 0) {
      const tail = getLastFfmpegLogs();
      throw new Error(tail ? `Conversion failed: ${tail.split('\n').pop()}` : 'FFmpeg conversion failed.');
    }

    onProgress?.(98, 'Finalizing output…');
    const raw = await ffmpeg.readFile(outputName);
    if (typeof raw === 'string') throw new Error('Unexpected text output from media engine.');
    const copy = new Uint8Array(raw.byteLength);
    copy.set(raw);
    onProgress?.(100, 'Done');
    return new Blob([copy.buffer], { type: outputMime });
  } finally {
    signal?.removeEventListener('abort', onAbort);
    try {
      ffmpeg.off('progress', progressCb);
    } catch {
      // Terminated
    }
    if (ffmpegInstance === ffmpeg && ffmpeg.loaded) {
      for (const name of [...written, outputName]) {
        try {
          await ffmpeg.deleteFile(name);
        } catch {
          // Ignore
        }
      }
    }
  }
}

export function getExtension(filename: string, fallback = 'bin'): string {
  const parts = filename.split('.');
  if (parts.length < 2) return fallback;
  return parts.pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || fallback;
}
