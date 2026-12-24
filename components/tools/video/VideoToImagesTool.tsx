'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, stripExtension } from '@/lib/utils/file';
import { formatDuration } from '@/lib/utils/media-math';

interface CapturedFrame {
  url: string;
  blob: Blob;
  timeSec: number;
  name: string;
}

export default function VideoToImagesTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [frames, setFrames] = useState<CapturedFrame[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  useEffect(() => {
    return () => {
      frames.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [frames]);

  const captureCurrent = () => {
    const video = videoRef.current;
    const file = files[0];
    if (!video || !file || video.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const timeSec = video.currentTime;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const name = `${stripExtension(file.name)}-${Math.round(timeSec * 10)}ds.${ext}`;
        const url = URL.createObjectURL(blob);
        setFrames((prev) => [{ url, blob, timeSec, name }, ...prev].slice(0, 16));
        toast(locale === 'km' ? 'បានចាប់យករូបភាព!' : 'Frame captured!', 'success');
      },
      format,
      0.92
    );
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['video/*', '.mp4', '.mov', '.webm']}
        acceptLabel="MP4, MOV, WebM"
        maxSizeMB={150}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          frames.forEach((fr) => URL.revokeObjectURL(fr.url));
          setFrames([]);
          if (videoUrl) URL.revokeObjectURL(videoUrl);
          setFiles([f]);
          setVideoUrl(URL.createObjectURL(f));
        }}
        onRemoveFile={() => {
          frames.forEach((fr) => URL.revokeObjectURL(fr.url));
          setFrames([]);
          if (videoUrl) URL.revokeObjectURL(videoUrl);
          setVideoUrl(null);
          setFiles([]);
        }}
      />

      {videoUrl && (
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <video ref={videoRef} controls src={videoUrl} className="mx-auto max-h-[360px] w-full rounded bg-black" />
          <div className="flex flex-wrap items-center gap-3">
            <select value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')} className="ot-input h-10 text-sm">
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPG (Compact)</option>
            </select>
            <button type="button" onClick={captureCurrent} className="ot-btn-primary inline-flex items-center gap-2">
              <Camera className="h-4 w-4" />
              <span>{locale === 'km' ? 'ចាប់យករូបភាពនៅទីនេះ' : 'Capture Current Frame'}</span>
            </button>
          </div>
        </div>
      )}

      {frames.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {frames.map((frame) => (
            <div key={frame.url} className="rounded-xl border border-white/[0.08] bg-[#12131A] p-2.5 space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={frame.url} alt={`Frame at ${formatDuration(frame.timeSec)}`} className="aspect-video w-full rounded object-contain bg-black" />
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#94A3B8]">{formatDuration(frame.timeSec)}</span>
                <button type="button" onClick={() => downloadBlob(frame.blob, frame.name)} className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline">
                  <Download className="h-3.5 w-3.5" />
                  <span>{locale === 'km' ? 'ទាញយក' : 'Download'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
