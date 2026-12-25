'use client';

import React, { useId, useRef, useState } from 'react';
import { UploadCloud, X, File as FileIcon } from 'lucide-react';
import { formatBytes, validateFileType } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

interface FileDropzoneProps {
  accept: string[];
  acceptLabel: string;
  multiple?: boolean;
  maxSizeMB?: number;
  files: File[];
  onFilesAdded: (files: File[]) => void;
  onRemoveFile?: (index: number) => void;
  onClearAll?: () => void;
  error?: string | null;
  onError?: (msg: string | null) => void;
}

export function FileDropzone({
  accept,
  acceptLabel,
  multiple = false,
  maxSizeMB = 50,
  files,
  onFilesAdded,
  onRemoveFile,
  onClearAll,
  error,
  onError,
}: FileDropzoneProps) {
  const { t, locale } = useApp();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleIncoming = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    onError?.(null);
    const maxBytes = maxSizeMB * 1024 * 1024;
    const valid: File[] = [];
    const errors: string[] = [];

    Array.from(incoming).forEach((file) => {
      if (!validateFileType(file, accept)) {
        errors.push(
          locale === 'km'
            ? `ប្រភេទឯកសារ "${file.name}" មិនត្រូវបានគាំទ្រទេ។`
            : `Unsupported file type: "${file.name}".`
        );
        return;
      }
      if (file.size > maxBytes) {
        errors.push(
          locale === 'km'
            ? `ឯកសារ "${file.name}" ធំជាង ${maxSizeMB} MB។`
            : `"${file.name}" exceeds ${maxSizeMB} MB limit.`
        );
        return;
      }
      valid.push(file);
    });

    if (errors.length > 0) {
      onError?.(errors[0]);
    }
    if (valid.length > 0) {
      onFilesAdded(multiple ? valid : [valid[0]]);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleIncoming(e.dataTransfer.files);
        }}
        className={`relative flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-9 text-center transition-all duration-150 ${
          dragging
            ? 'border-[#8B5CF6] bg-[#8B5CF6]/12 shadow-[inset_0_0_32px_rgba(139,92,246,0.12)]'
            : 'border-[#262230] bg-[#0B0A10] hover:border-[#8B5CF6]/45'
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept.join(',')}
          multiple={multiple}
          onChange={(e) => handleIncoming(e.target.files)}
          className="sr-only"
        />
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#262230] bg-[#111018] text-[#A78BFA]">
          <UploadCloud className="h-5 w-5" />
        </div>
        <label
          htmlFor={inputId}
          className="cursor-pointer text-sm font-semibold text-[#F5F5F7] transition-colors hover:text-[#A78BFA]"
        >
          {t.tool.dropTitle}
        </label>
        <p className="mt-1.5 text-xs text-[#92909F]">
          {t.tool.dropHint} {acceptLabel} · {t.tool.maxSize} {maxSizeMB} MB
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="ot-btn-secondary mt-4 text-xs"
        >
          {locale === 'km' ? 'ជ្រើសរើសឯកសារ' : 'Browse files'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-400">
          {t.tool.errorPrefix} {error}
        </p>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#92909F]">
            <span className="tabular-nums">
              {files.length} {files.length === 1 ? 'file' : 'files'}
            </span>
            {onClearAll && files.length > 1 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-[#92909F] transition-colors hover:text-[#F5F5F7]"
              >
                {t.tool.clearFiles}
              </button>
            )}
          </div>
          <ul className="divide-y divide-[#262230] rounded-lg border border-[#262230] bg-[#0B0A10]">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileIcon className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                  <span className="truncate font-medium text-[#F5F5F7]">{file.name}</span>
                  <span className="shrink-0 font-mono text-xs text-[#92909F] tabular-nums">
                    {formatBytes(file.size)}
                  </span>
                </div>
                {onRemoveFile && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(idx)}
                    aria-label={`${t.tool.removeFile} ${file.name}`}
                    className="rounded p-1 text-[#92909F] transition-colors hover:bg-[#171522] hover:text-rose-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
