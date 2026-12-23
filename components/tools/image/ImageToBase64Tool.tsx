'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { CopyButton } from '@/components/common/CopyButton';
import { formatBytes, readFileAsDataUrl } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImageToBase64Tool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setFile(f);
    try {
      const encoded = await readFileAsDataUrl(f);
      setDataUrl(encoded);
      toast('Encoded to Base64.', 'success');
    } catch {
      setError('Failed to encode image.');
    }
  };

  const reset = () => {
    setFile(null);
    setDataUrl('');
    setError(null);
  };

  const cssSnippet = dataUrl ? `background-image: url("${dataUrl}");` : '';
  const htmlSnippet = dataUrl ? `<img src="${dataUrl}" alt="${file?.name ?? 'image'}" />` : '';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/*', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']}
        acceptLabel="PNG, JPEG, WebP, SVG, GIF"
        maxSizeMB={10}
        files={file ? [file] : []}
        onFilesAdded={handleFile}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {dataUrl && file && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span className="font-mono tabular-nums">
              File: {formatBytes(file.size)} · Base64 length: {dataUrl.length.toLocaleString()} chars
            </span>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={dataUrl} label="Copy Data URL" />
              <CopyButton value={cssSnippet} label="Copy CSS" />
              <CopyButton value={htmlSnippet} label="Copy HTML" />
              <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
                <RotateCcw className="h-4 w-4" />
                <span>{t.tool.reset}</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            value={dataUrl}
            aria-label="Base64 Data URL output"
            rows={7}
            className="ot-input w-full font-mono text-xs break-all"
          />
        </div>
      )}
    </div>
  );
}
