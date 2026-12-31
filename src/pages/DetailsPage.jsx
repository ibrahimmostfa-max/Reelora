import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Film,
  Heart,
  Layers,
  Play,
  Star,
  Tv,
  User,
} from 'lucide-react';
import {
  getImageUrl,
  getMediaDetails,
  IMAGE_SIZES,
  normalizeMediaItem,
  selectOfficialTrailer,
} from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';
import MediaCarousel from '../components/MediaCarousel';
import TrailerModal from '../components/TrailerModal';
import ErrorBanner from '../components/ErrorBanner';
import { DetailsSkeleton } from '../components/SkeletonCard';

function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function formatDate(dateStr) {
  if (!dateStr) return 'TBA';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function CastCard({ person }) {
  const [imgFailed, setImgFailed] = useState(false);
  const profileUrl = getImageUrl(person.profile_path, IMAGE_SIZES.profile);

  return (
    <div className="w-[130px] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:shadow-black/30 sm:w-[148px]">
      <div className="aspect-[2/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        {profileUrl && !imgFailed ? (
          <img
            src={profileUrl}
            alt={person.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 dark:from-slate-800 dark:to-slate-900 dark:text-slate-500">
            <User className="h-10 w-10" />
          </div>
        )}
      </div>
      <div className="p-2.5">
        <p className="line-clamp-1 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
          {person.name}
        </p>
        {person.character && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
            {person.character}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DetailsPage({ mediaType }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite } =
    useWatchlist();

  useEffect(() => {
    window.scrollTo(0, 0);
    setPosterFailed(false);
    setTrailerOpen(false);
  }, [mediaType, id]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getMediaDetails(mediaType, id, controller.signal)
      .then((data) => {
        setDetails(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [mediaType, id, retryToken]);

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </button>
        <ErrorBanner error={error} onRetry={handleRetry} />
      </div>
    );
  }

  if (!details) return null;

  const title = details.title || details.name || 'Untitled';
  const releaseDate = details.release_date || details.first_air_date;
  const backdropUrl = getImageUrl(details.backdrop_path, IMAGE_SIZES.backdrop);
  const posterUrl = getImageUrl(details.poster_path, IMAGE_SIZES.posterLarge);
  const rating =
    typeof details.vote_average === 'number' ? details.vote_average : 0;
  const runtimeText =
    mediaType === 'movie' ? formatRuntime(details.runtime) : null;
  const seasonsCount =
    mediaType === 'tv' ? details.number_of_seasons : null;
  const episodesCount =
    mediaType === 'tv' ? details.number_of_episodes : null;

  const cast = (details.credits?.cast || []).slice(0, 10);
  const trailer = selectOfficialTrailer(details.videos?.results || []);
  const recommendations =
    details.recommendations?.results?.length > 0
      ? details.recommendations.results
      : details.similar?.results || [];

  const normalizedForStorage = normalizeMediaItem(details, mediaType);
  const inWatchlist = isInWatchlist(details.id, mediaType);
  const favored = isFavorite(details.id, mediaType);

  return (
    <div className="pb-16">
      {/* Backdrop Header with bottom fade matching page background in light & dark mode */}
      <div className="relative h-[38vh] min-h-[240px] max-h-[420px] w-full overflow-hidden bg-slate-900">
        {backdropUrl ? (
          <img
            src={backdropUrl}
            alt={`${title} backdrop`}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/20 to-[#F8FAFC] dark:to-[#0B0F19]" />

        <div className="absolute left-0 right-0 top-6 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-900 shadow-md backdrop-blur-md transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#111827]/90 dark:text-[#F8FAFC] dark:hover:bg-[#111827] dark:focus:ring-indigo-400 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      {/* Main Details Content */}
      <div className="relative z-10 mx-auto -mt-28 max-w-7xl px-4 sm:-mt-36 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row">
          {/* Poster */}
          <div className="mx-auto w-48 shrink-0 sm:w-60 md:mx-0 md:w-72">
            <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/15 dark:border-slate-800 dark:bg-[#111827] dark:shadow-black/60">
              {posterUrl && !posterFailed ? (
                <img
                  src={posterUrl}
                  alt={`${title} poster`}
                  onError={() => setPosterFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center text-slate-400 dark:from-slate-800 dark:to-slate-900 dark:text-slate-500">
                  {mediaType === 'tv' ? (
                    <Tv className="h-12 w-12" />
                  ) : (
                    <Film className="h-12 w-12" />
                  )}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No Poster Available
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="flex-1 space-y-5 md:pt-40">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span>{mediaType === 'tv' ? 'TV Series' : 'Movie'}</span>
                {details.status && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {details.status}
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-4xl lg:text-5xl">
                {title}
              </h1>

              {details.tagline && (
                <p className="mt-2 text-base italic text-slate-500 dark:text-slate-400 sm:text-lg">
                  &ldquo;{details.tagline}&rdquo;
                </p>
              )}
            </div>

            {/* Metadata Pills */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                {rating > 0 ? rating.toFixed(1) : 'NR'}
                {details.vote_count > 0 && (
                  <span className="text-xs font-normal text-amber-700/80 dark:text-amber-200/75">
                    ({details.vote_count.toLocaleString()})
                  </span>
                )}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 shadow-sm dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
                <Calendar className="h-4 w-4 text-slate-400" />
                {formatDate(releaseDate)}
              </span>

              {runtimeText && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 shadow-sm dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {runtimeText}
                </span>
              )}

              {seasonsCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 shadow-sm dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
                  <Layers className="h-4 w-4 text-slate-400" />
                  {seasonsCount} {seasonsCount === 1 ? 'Season' : 'Seasons'}
                  {episodesCount ? ` (${episodesCount} Episodes)` : ''}
                </span>
              )}
            </div>

            {/* Genres */}
            {details.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {details.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            {/* Overview */}
            <div className="space-y-2 pt-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Overview
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {details.overview || 'No overview available for this title.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {trailer ? (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus:ring-indigo-400"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Trailer
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-medium text-slate-400 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-500">
                  <Play className="h-4 w-4" />
                  Trailer Unavailable
                </span>
              )}

              <button
                type="button"
                onClick={() => toggleWatchlist(normalizedForStorage, mediaType)}
                className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
                  inWatchlist
                    ? 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-rose-500/60 dark:hover:text-rose-400'
                }`}
              >
                {inWatchlist ? (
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

              <button
                type="button"
                onClick={() => toggleFavorite(normalizedForStorage, mediaType)}
                aria-label={
                  favored ? 'Remove from Favorites' : 'Add to Favorites'
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 ${
                  favored
                    ? 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-rose-500/60 dark:hover:text-rose-400'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${favored ? 'fill-current' : ''}`}
                />
                <span>{favored ? 'Favorited' : 'Favorite'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top Cast Carousel */}
        {cast.length > 0 && (
          <section className="mt-14 space-y-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-2xl">
              Top Cast
            </h2>
            <div className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
              {cast.map((person) => (
                <CastCard
                  key={`${person.id}-${person.cast_id || person.credit_id || person.name}`}
                  person={person}
                />
              ))}
            </div>
          </section>
        )}

        {/* Similar / Recommended Section */}
        {recommendations.length > 0 && (
          <div className="mt-14">
            <MediaCarousel
              title="Similar & Recommended"
              subtitle="Titles you might also enjoy on Reelora"
              items={recommendations}
              mediaTypeFallback={mediaType}
            />
          </div>
        )}
      </div>

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        video={trailer}
      />
    </div>
  );
}
