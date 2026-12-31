import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Sparkles,
  Star,
} from 'lucide-react';
import { getImageUrl, IMAGE_SIZES, normalizeMediaItem } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';
import { HeroSkeleton } from './SkeletonCard';

export default function HeroBanner({ items = [], loading = false }) {
  const slides = items.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (loading) {
    return <HeroSkeleton />;
  }

  if (slides.length === 0) {
    return null;
  }

  const current = normalizeMediaItem(slides[activeIndex] || slides[0]);
  const backdropUrl = getImageUrl(current.backdrop_path, IMAGE_SIZES.backdrop);
  const saved = isInWatchlist(current.id, current.media_type);
  const detailPath = `/${current.media_type === 'tv' ? 'tv' : 'movie'}/${current.id}`;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured trending title"
      className="relative h-[70vh] min-h-[480px] max-h-[720px] w-full overflow-hidden border-b border-slate-200 bg-slate-900 dark:border-slate-800"
    >
      {/* Backdrop Image */}
      {backdropUrl ? (
        <img
          key={backdropUrl}
          src={backdropUrl}
          alt={`${current.title} backdrop`}
          className="h-full w-full object-cover object-center transition-opacity duration-700"
        />
      ) : (
        <div className="h-full w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-800" />
      )}

      {/* High-contrast gradient scrims readable in both light and dark modes */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/30 dark:from-[#0B0F19] dark:via-[#0B0F19]/35" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-600/85 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-md dark:bg-indigo-500/85">
              <Sparkles className="h-3.5 w-3.5" />
              #{activeIndex + 1} Trending
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-amber-400 backdrop-blur-md">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {current.vote_average > 0
                ? current.vote_average.toFixed(1)
                : 'NR'}
            </span>

            <span className="rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md">
              {current.media_type === 'tv' ? 'TV Series' : 'Movie'}
              {current.year ? ` • ${current.year}` : ''}
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            {current.title}
          </h1>

          {current.overview && (
            <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {current.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={detailPath}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Info className="h-4 w-4" />
              View Details
            </Link>

            <button
              type="button"
              onClick={() => toggleWatchlist(current)}
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold backdrop-blur-md transition focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                saved
                  ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400'
                  : 'border-white/25 bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4" />
                  In Watchlist
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Add to Watchlist
                </>
              )}
            </button>
          </div>
        </div>

        {/* Slide Controls */}
        {slides.length > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={`${slide.media_type || 'media'}-${slide.id}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show trending slide ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    index === activeIndex
                      ? 'w-8 bg-indigo-500'
                      : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured title"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/50 text-white backdrop-blur-md transition hover:bg-slate-950/75 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured title"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/50 text-white backdrop-blur-md transition hover:bg-slate-950/75 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
