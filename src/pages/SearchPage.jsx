import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, Search, Sparkles, X } from 'lucide-react';
import { searchMulti } from '../services/tmdb';
import { useDebounce } from '../hooks/useDebounce';
import MediaCard from '../components/MediaCard';
import SkeletonCard from '../components/SkeletonCard';
import ErrorBanner from '../components/ErrorBanner';

const SUGGESTIONS = [
  'Dune',
  'Breaking Bad',
  'Interstellar',
  'The Bear',
  'Spider-Man',
  'Severance',
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query.trim(), 400);
  const lastSyncedUrlQRef = useRef(initialQuery);

  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  // Sync local input only when URL query changes externally (Navbar search, browser back/forward)
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    if (urlQ !== lastSyncedUrlQRef.current) {
      lastSyncedUrlQRef.current = urlQ;
      setQuery(urlQ);
    }
  }, [searchParams]);

  // Keep URL query parameter in sync with debounced query
  useEffect(() => {
    const currentUrlQ = searchParams.get('q') || '';
    if (debouncedQuery !== currentUrlQ) {
      lastSyncedUrlQRef.current = debouncedQuery;
      if (debouncedQuery) {
        setSearchParams({ q: debouncedQuery }, { replace: true });
      } else if (currentUrlQ) {
        setSearchParams({}, { replace: true });
      }
    }
  }, [debouncedQuery, searchParams, setSearchParams]);

  // Reset pagination when search query changes
  useEffect(() => {
    setPage(1);
    setResults([]);
  }, [debouncedQuery]);

  useEffect(() => {
    if (!debouncedQuery) {
      setLoading(false);
      setLoadingMore(false);
      setError(null);
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const isFirstPage = page === 1;
    if (isFirstPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    searchMulti(debouncedQuery, page, controller.signal)
      .then((data) => {
        const filtered = (data.results || []).filter(
          (item) => item.media_type === 'movie' || item.media_type === 'tv'
        );
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setResults((prev) => {
          if (isFirstPage) return filtered;
          const seen = new Set(
            prev.map((entry) => `${entry.media_type}-${entry.id}`)
          );
          const uniqueNext = filtered.filter(
            (entry) => !seen.has(`${entry.media_type}-${entry.id}`)
          );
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
  }, [debouncedQuery, page, retryToken]);

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  const clearQuery = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Search Header & Input */}
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-4xl">
          Search Reelora
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
          Instantly discover films, series, ratings, and trailers across TMDB.
        </p>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a movie or TV show title..."
            aria-label="Search movies and TV shows"
            autoFocus
            className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-12 text-base text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-[#111827] dark:text-[#F8FAFC] dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
          />
          {query && (
            <button
              type="button"
              onClick={clearQuery}
              aria-label="Clear search"
              className="absolute right-3.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mt-8">
          <ErrorBanner error={error} onRetry={handleRetry} />
        </div>
      )}

      {/* Empty Query State */}
      {!debouncedQuery && !loading && (
        <div className="mx-auto mt-12 max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Start typing to search Reelora
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Try searching for your favorite titles, or jump in with one of these
            popular picks:
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300 dark:focus:ring-indigo-400"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <SkeletonCard key={`search-skeleton-${idx}`} />
          ))}
        </div>
      )}

      {/* Results Grid */}
      {!loading && debouncedQuery && results.length > 0 && (
        <div className="mt-10">
          <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
            Showing results for{' '}
            <span className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
              &ldquo;{debouncedQuery}&rdquo;
            </span>
          </p>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
            {results.map((item) => (
              <MediaCard
                key={`${item.media_type}-${item.id}`}
                item={item}
                mediaTypeFallback={item.media_type}
              />
            ))}
          </div>

          {page < totalPages && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setPage((prev) => prev + 1)}
                disabled={loadingMore}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-indigo-500 dark:hover:bg-indigo-500 dark:focus:ring-indigo-400"
              >
                {loadingMore ? 'Loading...' : 'Load More Results'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* No Results State */}
      {!loading && !error && debouncedQuery && results.length === 0 && (
        <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Film className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
            No results found
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            We couldn&apos;t find any movies or TV shows matching{' '}
            <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">
              &ldquo;{debouncedQuery}&rdquo;
            </span>
            . Try checking the spelling or searching another title.
          </p>
          <button
            type="button"
            onClick={clearQuery}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus:ring-indigo-400"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
