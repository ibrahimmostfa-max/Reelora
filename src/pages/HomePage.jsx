import { useCallback, useEffect, useState } from 'react';
import {
  getAiringTodayTV,
  getPopularMovies,
  getPopularTV,
  getTopRatedMovies,
  getTrending,
} from '../services/tmdb';
import HeroBanner from '../components/HeroBanner';
import MediaCarousel from '../components/MediaCarousel';
import ErrorBanner from '../components/ErrorBanner';

export default function HomePage() {
  const [sections, setSections] = useState({
    trending: [],
    popularMovies: [],
    topRatedMovies: [],
    popularTV: [],
    airingTodayTV: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([
      getTrending('all', 'week', controller.signal),
      getPopularMovies(1, controller.signal),
      getTopRatedMovies(1, controller.signal),
      getPopularTV(1, controller.signal),
      getAiringTodayTV(1, controller.signal),
    ])
      .then(([trendingRes, popMoviesRes, topMoviesRes, popTVRes, airingRes]) => {
        // Filter trending to movies & tv only (excludes person entries)
        const trendingMedia = (trendingRes.results || []).filter(
          (item) => item.media_type === 'movie' || item.media_type === 'tv'
        );

        setSections({
          trending: trendingMedia,
          popularMovies: popMoviesRes.results || [],
          topRatedMovies: topMoviesRes.results || [],
          popularTV: popTVRes.results || [],
          airingTodayTV: airingRes.results || [],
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
        }
      });

    return () => controller.abort();
  }, [retryToken]);

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  return (
    <div>
      <HeroBanner items={sections.trending} loading={loading} />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {error && <ErrorBanner error={error} onRetry={handleRetry} />}

        <MediaCarousel
          title="Trending Now"
          subtitle="The most talked-about movies and series this week"
          items={sections.trending}
          loading={loading}
        />

        <MediaCarousel
          title="Popular Movies"
          subtitle="Blockbusters and crowd favorites lighting up screens"
          items={sections.popularMovies}
          mediaTypeFallback="movie"
          loading={loading}
          seeAllTo="/movies"
        />

        <MediaCarousel
          title="Top Rated Movies"
          subtitle="Critically acclaimed cinema of all time"
          items={sections.topRatedMovies}
          mediaTypeFallback="movie"
          loading={loading}
          seeAllTo="/movies"
        />

        <MediaCarousel
          title="Popular TV Shows"
          subtitle="Binge-worthy series everyone is watching"
          items={sections.popularTV}
          mediaTypeFallback="tv"
          loading={loading}
          seeAllTo="/tv"
        />

        <MediaCarousel
          title="Airing Today"
          subtitle="Fresh episodes premiering today"
          items={sections.airingTodayTV}
          mediaTypeFallback="tv"
          loading={loading}
          seeAllTo="/tv"
        />
      </div>
    </div>
  );
}
