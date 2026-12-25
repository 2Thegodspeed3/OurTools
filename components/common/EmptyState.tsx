import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="ot-card flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#262230] bg-[#0B0A10] text-[#A78BFA]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[#F5F5F7]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#92909F]">{body}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="ot-btn-primary mt-6 inline-flex items-center">
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button type="button" onClick={onAction} className="ot-btn-primary mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
