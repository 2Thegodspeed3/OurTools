export default function ToolPageLoading() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10 animate-pulse">
      <div className="mb-6 h-4 w-48 rounded bg-white/[0.05]" />
      <div className="mb-8 flex items-start gap-4 border-b border-white/[0.08] pb-6">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-white/[0.05]" />
        <div className="flex-1 space-y-2.5">
          <div className="h-7 w-56 rounded bg-white/[0.06]" />
          <div className="h-4 w-full max-w-xl rounded bg-white/[0.04]" />
        </div>
      </div>
      <div className="ot-card min-h-[260px] p-5 sm:p-7 space-y-4">
        <div className="h-28 w-full rounded-xl bg-white/[0.04]" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-10 rounded-lg bg-white/[0.04]" />
          <div className="h-10 rounded-lg bg-white/[0.04]" />
        </div>
      </div>
    </div>
  );
}
