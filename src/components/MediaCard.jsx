import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Film, Heart, Star, Trash2, Tv } from 'lucide-react';
import { getImageUrl, IMAGE_SIZES, normalizeMediaItem } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';

export default function MediaCard({
  item,
  mediaTypeFallback,
  onRemove,
  className = '',
}) {
  const normalized = normalizeMediaItem(item, mediaTypeFallback);
  const {
    id,
    media_type: mediaType,
    title,
    poster_path: posterPath,
    vote_average: rating,
    year,
  } = normalized;

  const posterUrl = getImageUrl(posterPath, IMAGE_SIZES.poster);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [posterUrl]);

  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite } =
    useWatchlist();

  const saved = isInWatchlist(id, mediaType);
  const favored = isFavorite(id, mediaType);
  const detailPath = `/${mediaType === 'tv' ? 'tv' : 'movie'}/${id}`;
  const formattedRating = rating > 0 ? rating.toFixed(1) : 'NR';

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/80 dark:border-slate-800 dark:bg-[#111827] dark:shadow-black/30 dark:hover:border-indigo-500/50 dark:hover:shadow-black/50 ${className}`}
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        <Link
          to={detailPath}
          aria-label={`View details for ${title}`}
          className="block h-full w-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 dark:focus:ring-indigo-400"
        >
          {posterUrl && !imgFailed ? (
            <img
              src={posterUrl}
              alt={`${title} poster`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center text-slate-400 dark:from-slate-800 dark:to-slate-900 dark:text-slate-500">
              {mediaType === 'tv' ? (
                <Tv className="h-10 w-10 text-slate-400 dark:text-slate-500" />
              ) : (
                <Film className="h-10 w-10 text-slate-400 dark:text-slate-500" />
              )}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                No Poster Available
              </span>
            </div>
          )}

          {/* Subtle vignette for badge legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-slate-900/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-black/50 dark:to-black/25" />
        </Link>

        {/* Rating Badge */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/95 px-2 py-0.5 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur-sm dark:border-slate-700/80 dark:bg-[#111827]/90 dark:text-[#F8FAFC]">
          <Star
            className={`h-3 w-3 ${
              rating > 0
                ? 'fill-amber-500 text-amber-500'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <span>{formattedRating}</span>
        </div>

        {/* Quick Action Buttons */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(id, mediaType)}
              aria-label={`Remove ${title}`}
              title="Remove"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-rose-600 hover:bg-rose-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#111827]/90 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:bg-rose-500 dark:focus:ring-indigo-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => toggleWatchlist(normalized)}
                aria-label={
                  saved
                    ? `Remove ${title} from Watchlist`
                    : `Add ${title} to Watchlist`
                }
                title={saved ? 'In Watchlist' : 'Add to Watchlist'}
                className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
                  saved
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white/90 text-slate-700 opacity-95 hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:border-slate-700 dark:bg-[#111827]/85 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:bg-rose-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(normalized)}
                aria-label={
                  favored
                    ? `Remove ${title} from Favorites`
                    : `Add ${title} to Favorites`
                }
                title={favored ? 'Favorited' : 'Favorite'}
                className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
                  favored
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white/90 text-slate-700 opacity-95 hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:border-slate-700 dark:bg-[#111827]/85 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:bg-rose-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${favored ? 'fill-current' : ''}`}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Card Metadata */}
      <div className="flex flex-1 flex-col justify-between gap-1 p-3">
        <Link
          to={detailPath}
          className="line-clamp-1 text-sm font-semibold text-slate-900 transition-colors hover:text-indigo-600 dark:text-[#F8FAFC] dark:hover:text-indigo-400"
          title={title}
        >
          {title}
        </Link>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{year || 'TBA'}</span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {mediaType === 'tv' ? 'TV' : 'Movie'}
          </span>
        </div>
      </div>
    </article>
  );
}
