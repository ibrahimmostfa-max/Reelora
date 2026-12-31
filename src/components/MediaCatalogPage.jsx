import { useCallback, useEffect, useState } from 'react';
import { SlidersHorizontal, ArrowUp } from 'lucide-react';
import { discoverMedia, getGenres } from '../services/tmdb';
import MediaCard from './MediaCard';
import SkeletonCard from './SkeletonCard';
import ErrorBanner from './ErrorBanner';

export default function MediaCatalogPage({
  mediaType,
  title,
  subtitle,
  icon: Icon,
}) {
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const releaseSortValue =
    mediaType === 'tv' ? 'first_air_date.desc' : 'primary_release_date.desc';

  const sortOptions = [
    { value: 'popularity.desc', label: 'Popularity' },
    { value: 'vote_average.desc', label: 'Top Rated' },
    { value: releaseSortValue, label: 'Release Date' },
  ];

  // Fetch genre list once per mediaType
  useEffect(() => {
    const controller = new AbortController();
    getGenres(mediaType, controller.signal)
      .then((data) => {
        setGenres(data.genres || []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          // Non-fatal if genres fail; main error banner handles API key/network
        }
      });
    return () => controller.abort();
  }, [mediaType]);

  // Reset pagination when filter or sort changes
  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [mediaType, selectedGenre, sortBy]);

  // Fetch discover results
  useEffect(() => {
    const controller = new AbortController();
    const isFirstPage = page === 1;

    if (isFirstPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    discoverMedia(
      mediaType,
      { page, genreId: selectedGenre, sortBy },
      controller.signal
    )
      .then((data) => {
        const results = data.results || [];
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setItems((prev) => {
          if (isFirstPage) return results;
          const seen = new Set(prev.map((entry) => entry.id));
          const uniqueNext = results.filter((entry) => !seen.has(entry.id));
          return [...prev, ...uniqueNext];
        });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [mediaType, selectedGenre, sortBy, page, retryToken]);

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  const handleLoadMore = () => {
    if (page < totalPages && !loadingMore) {
      setPage((prev) => prev + 1);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            {Icon && (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-3xl">
              {title}
            </h1>
          </div>
          {subtitle && (
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Filter & Sort:</span>
          </div>

          <select
            aria-label="Filter by genre"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort results by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Genre Chips */}
      {genres.length > 0 && (
        <div className="scrollbar-hide mt-5 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedGenre('')}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
              selectedGenre === ''
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400'
            }`}
          >
            All
          </button>
          {genres.map((genre) => {
            const active = String(genre.id) === String(selectedGenre);
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(String(genre.id))}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400'
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mt-6">
          <ErrorBanner error={error} onRetry={handleRetry} />
        </div>
      )}

      {/* Grid */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
        {loading
          ? Array.from({ length: 15 }).map((_, idx) => (
              <SkeletonCard key={`skeleton-${idx}`} />
            ))
          : items.map((item) => (
              <MediaCard
                key={`${mediaType}-${item.id}`}
                item={item}
                mediaTypeFallback={mediaType}
              />
            ))}
      </div>

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-base font-medium text-slate-900 dark:text-[#F8FAFC]">
            No titles found for this filter combination on Reelora.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGenre('');
              setSortBy('popularity.desc');
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus:ring-indigo-400"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Load More / Pagination */}
      {!loading && items.length > 0 && (
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {page < totalPages && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-indigo-500 dark:hover:bg-indigo-500 dark:focus:ring-indigo-400"
            >
              {loadingMore
                ? 'Loading more...'
                : `Load More (Page ${page} of ${totalPages})`}
            </button>
          )}

          {page > 1 && (
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC] dark:focus:ring-indigo-400"
            >
              <ArrowUp className="h-4 w-4" />
              Top
            </button>
          )}
        </div>
      )}
    </div>
  );
}
