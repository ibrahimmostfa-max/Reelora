import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import MediaCard from './MediaCard';
import { SkeletonCard } from './SkeletonCard';

export default function MediaCarousel({
  title,
  subtitle,
  items = [],
  mediaTypeFallback,
  loading = false,
  seeAllTo,
}) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [items, loading, updateScrollButtons]);

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.82, 320);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  if (!loading && items.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 sm:text-sm"
            >
              <span>Explore</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-indigo-500/60 dark:hover:text-indigo-400 dark:focus:ring-indigo-400"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-indigo-500/60 dark:hover:text-indigo-400 dark:focus:ring-indigo-400"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1"
        >
          {loading
            ? Array.from({ length: 8 }).map((_, idx) => (
                <SkeletonCard
                  key={`skeleton-${idx}`}
                  className="w-[150px] shrink-0 snap-start sm:w-[175px] md:w-[190px]"
                />
              ))
            : items.map((item) => {
                const resolvedType =
                  item.media_type ||
                  mediaTypeFallback ||
                  (item.first_air_date ? 'tv' : 'movie');
                return (
                  <MediaCard
                    key={`${resolvedType}-${item.id}`}
                    item={item}
                    mediaTypeFallback={resolvedType}
                    className="w-[150px] shrink-0 snap-start sm:w-[175px] md:w-[190px]"
                  />
                );
              })}
        </div>
      </div>
    </section>
  );
}
