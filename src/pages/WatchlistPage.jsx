import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Film, Heart, Tv } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import MediaCard from '../components/MediaCard';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
];

export default function WatchlistPage() {
  const {
    watchlist,
    favorites,
    removeFromWatchlist,
    removeFromFavorites,
  } = useWatchlist();

  const [collection, setCollection] = useState('watchlist');
  const [activeTab, setActiveTab] = useState('all');

  const sourceList = collection === 'watchlist' ? watchlist : favorites;
  const handleRemove =
    collection === 'watchlist' ? removeFromWatchlist : removeFromFavorites;

  const counts = useMemo(() => {
    const movieCount = sourceList.filter(
      (item) => item.media_type === 'movie'
    ).length;
    const tvCount = sourceList.filter(
      (item) => item.media_type === 'tv'
    ).length;
    return {
      all: sourceList.length,
      movie: movieCount,
      tv: tvCount,
    };
  }, [sourceList]);

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return sourceList;
    return sourceList.filter((item) => item.media_type === activeTab);
  }, [sourceList, activeTab]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              {collection === 'watchlist' ? (
                <Bookmark className="h-5 w-5" />
              ) : (
                <Heart className="h-5 w-5" />
              )}
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-3xl">
              {collection === 'watchlist' ? 'My Watchlist' : 'My Favorites'}
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Saved locally in your browser so your Reelora picks are always ready.
          </p>
        </div>

        {/* Watchlist / Favorites Switcher */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <button
            type="button"
            onClick={() => setCollection('watchlist')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 sm:text-sm ${
              collection === 'watchlist'
                ? 'bg-rose-600 text-white shadow-sm dark:bg-rose-500'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-[#F8FAFC]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            Watchlist ({watchlist.length})
          </button>
          <button
            type="button"
            onClick={() => setCollection('favorites')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 sm:text-sm ${
              collection === 'favorites'
                ? 'bg-rose-600 text-white shadow-sm dark:bg-rose-500'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-[#F8FAFC]'
            }`}
          >
            <Heart className="h-4 w-4" />
            Favorites ({favorites.length})
          </button>
        </div>
      </div>

      {/* Filter Tabs: All / Movies / TV Shows */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 sm:text-sm ${
                isActive
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Saved Items Grid or Empty State */}
      {filteredItems.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
          {filteredItems.map((item) => (
            <MediaCard
              key={`${item.media_type}-${item.id}`}
              item={item}
              mediaTypeFallback={item.media_type}
              onRemove={handleRemove}
            />
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            {collection === 'watchlist' ? (
              <Bookmark className="h-7 w-7" />
            ) : (
              <Heart className="h-7 w-7" />
            )}
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {sourceList.length === 0
              ? `Your Reelora ${collection} is empty`
              : `No ${activeTab === 'movie' ? 'movies' : 'TV shows'} in your ${collection}`}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {sourceList.length === 0
              ? 'Browse trending movies and series and click the bookmark or heart icon to save them here.'
              : 'Try switching tabs or explore more titles to add to your collection.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus:ring-indigo-400"
            >
              <Film className="h-4 w-4" />
              Browse Movies
            </Link>
            <Link
              to="/tv"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-[#F8FAFC] dark:hover:bg-slate-700 dark:focus:ring-indigo-400"
            >
              <Tv className="h-4 w-4" />
              Browse TV Shows
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
