'use client';

import React, { useEffect, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { formatBytes } from '@/lib/utils/file';
import { computeAspectRatioLabel, formatDuration } from '@/lib/utils/media-math';
import { inspectVideoFile, type VideoMetadataResult } from '@/lib/utils/media-meta';

export default function VideoMetadataViewerTool() {
  const { locale } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<VideoMetadataResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const handleFile = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    setFiles([f]);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(f));
    try {
      const info = await inspectVideoFile(f);
      setMeta(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect this video.');
      setMeta(null);
    }
  };

  const rows: Array<[string, string]> = meta
    ? [
        [locale === 'km' ? 'ឈ្មោះឯកសារ' : 'File name', meta.fileName],
        [locale === 'km' ? 'ទម្រង់' : 'Container', meta.container],
        ['MIME Type', meta.mimeType],
        [locale === 'km' ? 'ទំហំឯកសារ' : 'File size', formatBytes(meta.sizeBytes)],
        [locale === 'km' ? 'កម្រិតបង្ហាញ' : 'Resolution', meta.width && meta.height ? `${meta.width} × ${meta.height}` : '—'],
        [locale === 'km' ? 'សមាមាត្រ' : 'Aspect ratio', computeAspectRatioLabel(meta.width, meta.height)],
        [locale === 'km' ? 'រយៈពេល' : 'Duration', formatDuration(meta.durationSec)],
        [locale === 'km' ? 'Bitrate ប៉ាន់ស្មាន' : 'Estimated Bitrate', meta.estimatedBitrateKbps ? `${meta.estimatedBitrateKbps.toLocaleString()} kbps` : '—'],
        [locale === 'km' ? 'កែប្រែចុងក្រោយ' : 'Last modified', meta.lastModified],
      ]
    : [];

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['video/*', '.mp4', '.mov', '.webm', '.mkv']}
        acceptLabel="MP4, MOV, WebM, MKV"
        maxSizeMB={200}
        files={files}
        onFilesAdded={handleFile}
        onRemoveFile={() => {
          setFiles([]);
          setMeta(null);
          if (videoUrl) URL.revokeObjectURL(videoUrl);
          setVideoUrl(null);
        }}
      />
      {error && <p className="text-sm text-rose-400">{error}</p>}
      {videoUrl && <video controls src={videoUrl} className="mx-auto max-h-[280px] w-full rounded bg-black" />}
      {meta && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">{locale === 'km' ? 'ព័ត៌មានវីដេអូ' : 'Video Metadata'}</h2>
            <CopyButton value={JSON.stringify(meta, null, 2)} label={locale === 'km' ? 'ចម្លង JSON' : 'Copy JSON'} />
          </div>
          <dl className="divide-y divide-white/[0.06] text-xs">
            {rows.map(([label, val]) => (
              <div key={label} className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                <dt className="font-medium text-[#94A3B8]">{label}</dt>
                <dd className="sm:col-span-2 font-mono text-[#F8FAFC] break-all">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
