'use client';

import React, { useEffect, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { formatBytes } from '@/lib/utils/file';
import { formatDuration } from '@/lib/utils/media-math';
import { inspectAudioFile, type AudioMetadataResult } from '@/lib/utils/media-meta';

export default function AudioMetadataViewerTool() {
  const { locale } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<AudioMetadataResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    setLoading(true);
    setFiles([f]);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
    try {
      const info = await inspectAudioFile(f);
      setMeta(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not inspect this audio file.');
      setMeta(null);
    } finally {
      setLoading(false);
    }
  };

  const rows: Array<[string, string]> = meta
    ? [
        [locale === 'km' ? 'ឈ្មោះឯកសារ' : 'File name', meta.fileName],
        [locale === 'km' ? 'ទម្រង់' : 'Container / Format', meta.container],
        ['MIME Type', meta.mimeType],
        [locale === 'km' ? 'ទំហំឯកសារ' : 'File size', formatBytes(meta.sizeBytes)],
        [locale === 'km' ? 'រយៈពេល' : 'Duration', meta.durationSec !== null ? formatDuration(meta.durationSec) : '—'],
        ['Sample Rate', meta.sampleRate ? `${meta.sampleRate.toLocaleString()} Hz` : '—'],
        [locale === 'km' ? 'ឆានែល' : 'Channels', meta.channels ? (meta.channels === 1 ? '1 (Mono)' : meta.channels === 2 ? '2 (Stereo)' : String(meta.channels)) : '—'],
        [locale === 'km' ? 'Bitrate ប៉ាន់ស្មាន' : 'Estimated Bitrate', meta.estimatedBitrateKbps ? `${meta.estimatedBitrateKbps} kbps` : '—'],
        ...Object.entries(meta.tags),
      ]
    : [];

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg', '.aac']}
        acceptLabel="MP3, WAV, M4A, FLAC, OGG"
        maxSizeMB={80}
        files={files}
        onFilesAdded={handleFile}
        onRemoveFile={() => {
          setFiles([]);
          setMeta(null);
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
        }}
      />

      {loading && <p className="text-sm text-[#94A3B8]">{locale === 'km' ? 'កំពុងអានព័ត៌មាន…' : 'Inspecting audio metadata…'}</p>}
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {previewUrl && <audio controls src={previewUrl} className="w-full" />}

      {meta && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">{locale === 'km' ? 'ព័ត៌មានលម្អិត' : 'Audio Metadata'}</h2>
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
