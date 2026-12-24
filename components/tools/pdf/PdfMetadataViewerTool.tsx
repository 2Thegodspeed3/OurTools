'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { CopyButton } from '@/components/common/CopyButton';
import { formatBytes } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

interface PdfMeta {
  fileName: string;
  fileSize: string;
  pageCount: number;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
  firstPageSize: string;
}

export default function PdfMetadataViewerTool() {
  const { t } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<PdfMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inspect = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setError(null);
    setMeta(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const firstPage = doc.getPageCount() > 0 ? doc.getPage(0) : null;
      const size = firstPage ? firstPage.getSize() : null;
      setMeta({
        fileName: f.name,
        fileSize: formatBytes(f.size),
        pageCount: doc.getPageCount(),
        title: doc.getTitle() || '—',
        author: doc.getAuthor() || '—',
        subject: doc.getSubject() || '—',
        keywords: doc.getKeywords() || '—',
        creator: doc.getCreator() || '—',
        producer: doc.getProducer() || '—',
        creationDate: doc.getCreationDate()?.toISOString() || '—',
        modificationDate: doc.getModificationDate()?.toISOString() || '—',
        firstPageSize: size ? `${Math.round(size.width)} × ${Math.round(size.height)} pt` : '—',
      });
    } catch {
      setError('Could not read metadata from this PDF.');
    }
  };

  const reset = () => {
    setFile(null);
    setMeta(null);
    setError(null);
  };

  const rows: Array<[string, string]> = meta
    ? [
        ['File name', meta.fileName],
        ['File size', meta.fileSize],
        ['Page count', String(meta.pageCount)],
        ['First page size', meta.firstPageSize],
        ['Title', meta.title],
        ['Author', meta.author],
        ['Subject', meta.subject],
        ['Keywords', meta.keywords],
        ['Creator', meta.creator],
        ['Producer', meta.producer],
        ['Created', meta.creationDate],
        ['Modified', meta.modificationDate],
      ]
    : [];

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['application/pdf', '.pdf']}
        acceptLabel="PDF"
        files={file ? [file] : []}
        onFilesAdded={inspect}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {meta && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">Document properties</h2>
            <div className="flex gap-2">
              <CopyButton value={JSON.stringify(meta, null, 2)} label="Copy JSON" />
              <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
                <RotateCcw className="h-4 w-4" />
                <span>{t.tool.reset}</span>
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131A]">
            <dl className="divide-y divide-white/[0.06]">
              {rows.map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-3 sm:gap-4">
                  <dt className="text-[#94A3B8]">{label}</dt>
                  <dd className="font-mono text-xs text-[#F8FAFC] break-all sm:col-span-2 tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
