export default function ToolPageLoading() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="ot-skeleton mb-6 h-4 w-48 rounded" />
      <div className="mb-8 flex items-start gap-4 border-b border-[#262230] pb-6">
        <div className="ot-skeleton h-12 w-12 shrink-0 rounded-xl border border-[#262230]" />
        <div className="flex-1 space-y-2.5">
          <div className="ot-skeleton h-7 w-56 rounded" />
          <div className="ot-skeleton h-4 w-full max-w-xl rounded" />
        </div>
      </div>
      <div className="ot-card min-h-[260px] space-y-4 p-5 sm:p-7">
        <div className="ot-skeleton h-28 w-full rounded-xl" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="ot-skeleton h-10 rounded-lg" />
          <div className="ot-skeleton h-10 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
