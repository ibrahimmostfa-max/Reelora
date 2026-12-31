export function SkeletonCard({ className = '' }) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827] ${className}`}
    >
      <div className="skeleton-shimmer aspect-[2/3] w-full" />
      <div className="space-y-2 p-3">
        <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
        <div className="flex items-center justify-between gap-2">
          <div className="skeleton-shimmer h-3 w-10 rounded-md" />
          <div className="skeleton-shimmer h-4 w-12 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div
      aria-label="Loading Reelora featured titles"
      className="relative h-[68vh] min-h-[460px] max-h-[700px] w-full overflow-hidden bg-slate-200 dark:bg-slate-900"
    >
      <div className="skeleton-shimmer absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-slate-900/20 to-transparent dark:from-[#0B0F19] dark:via-slate-950/50" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-4">
          <div className="flex gap-2">
            <div className="skeleton-shimmer h-6 w-28 rounded-full" />
            <div className="skeleton-shimmer h-6 w-16 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-10 w-3/4 rounded-xl sm:h-12" />
          <div className="space-y-2">
            <div className="skeleton-shimmer h-4 w-full rounded-md" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded-md" />
          </div>
          <div className="flex gap-3 pt-2">
            <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
            <div className="skeleton-shimmer h-11 w-40 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="pb-16">
      <div className="skeleton-shimmer h-[38vh] min-h-[240px] max-h-[420px] w-full" />
      <div className="mx-auto -mt-28 max-w-7xl px-4 sm:-mt-36 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row">
          <div className="skeleton-shimmer mx-auto aspect-[2/3] w-48 shrink-0 rounded-2xl border border-slate-200 shadow-lg dark:border-slate-800 sm:w-60 md:mx-0 md:w-72" />
          <div className="flex-1 space-y-4 pt-2 md:pt-40">
            <div className="skeleton-shimmer h-10 w-2/3 rounded-xl" />
            <div className="skeleton-shimmer h-5 w-1/3 rounded-lg" />
            <div className="flex flex-wrap gap-2">
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
              <div className="skeleton-shimmer h-7 w-24 rounded-full" />
              <div className="skeleton-shimmer h-7 w-16 rounded-full" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="skeleton-shimmer h-4 w-full rounded-md" />
              <div className="skeleton-shimmer h-4 w-full rounded-md" />
              <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SkeletonCard;
