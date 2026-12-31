const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const IMAGE_SIZES = {
  poster: 'w500',
  posterLarge: 'w780',
  backdrop: 'w1280',
  backdropOriginal: 'original',
  profile: 'w185',
};

/**
 * Builds a full TMDB image URL or returns null if path is missing.
 */
export function getImageUrl(path, size = IMAGE_SIZES.poster) {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

/**
 * Custom error class for TMDB API errors so UI can differentiate missing keys vs network errors.
 */
export class TMDBError extends Error {
  constructor(message, { status = null, isMissingKey = false } = {}) {
    super(message);
    this.name = 'TMDBError';
    this.status = status;
    this.isMissingKey = isMissingKey;
  }
}

function getApiKey() {
  const key = import.meta.env.VITE_TMDB_API_KEY?.trim();
  if (!key || key === 'your_tmdb_api_key_here') {
    throw new TMDBError(
      'TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file and restart the dev server.',
      { isMissingKey: true }
    );
  }
  return key;
}

/**
 * Core fetch wrapper for TMDB v3 API.
 * Supports both standard v3 API keys (query param) and v4 Read Access Tokens (Bearer header).
 */
async function tmdbFetch(endpoint, params = {}, signal) {
  const apiKey = getApiKey();
  const isBearerToken = apiKey.startsWith('eyJ');

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('language', 'en-US');

  if (!isBearerToken) {
    url.searchParams.set('api_key', apiKey);
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const headers = {
    Accept: 'application/json',
  };

  if (isBearerToken) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  let response;
  try {
    response = await fetch(url.toString(), { headers, signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new TMDBError(
      'Unable to reach TMDB. Please check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    let message = `TMDB request failed (${response.status})`;
    try {
      const errorData = await response.json();
      if (errorData?.status_message) {
        message = errorData.status_message;
      }
    } catch {
      // Ignore JSON parse failures on error responses
    }
    throw new TMDBError(message, { status: response.status });
  }

  return response.json();
}

export function getTrending(mediaType = 'all', timeWindow = 'week', signal) {
  return tmdbFetch(`/trending/${mediaType}/${timeWindow}`, {}, signal);
}

export function getPopularMovies(page = 1, signal) {
  return tmdbFetch('/movie/popular', { page }, signal);
}

export function getTopRatedMovies(page = 1, signal) {
  return tmdbFetch('/movie/top_rated', { page }, signal);
}

export function getPopularTV(page = 1, signal) {
  return tmdbFetch('/tv/popular', { page }, signal);
}

export function getAiringTodayTV(page = 1, signal) {
  return tmdbFetch('/tv/airing_today', { page }, signal);
}

export function getGenres(mediaType = 'movie', signal) {
  return tmdbFetch(`/genre/${mediaType}/list`, {}, signal);
}

export function discoverMedia(
  mediaType = 'movie',
  { page = 1, genreId = '', sortBy = 'popularity.desc' } = {},
  signal
) {
  const params = {
    page,
    sort_by: sortBy,
    include_adult: false,
  };

  if (genreId) {
    params.with_genres = genreId;
  }

  // Ensure Top Rated sorting surfaces genuinely well-rated titles rather than 1-vote outliers
  if (sortBy === 'vote_average.desc') {
    params['vote_count.gte'] = 150;
  }

  // Prevent unreleased future items from crowding Release Date sort
  const today = new Date().toISOString().split('T')[0];
  if (sortBy === 'primary_release_date.desc') {
    params['primary_release_date.lte'] = today;
  } else if (sortBy === 'first_air_date.desc') {
    params['first_air_date.lte'] = today;
  }

  return tmdbFetch(`/discover/${mediaType}`, params, signal);
}

export function searchMulti(query, page = 1, signal) {
  return tmdbFetch(
    '/search/multi',
    {
      query,
      page,
      include_adult: false,
    },
    signal
  );
}

export function getMediaDetails(mediaType, id, signal) {
  return tmdbFetch(
    `/${mediaType}/${id}`,
    {
      append_to_response: 'credits,videos,recommendations,similar',
    },
    signal
  );
}

/**
 * Picks the best official YouTube trailer/teaser from a TMDB videos array.
 */
export function selectOfficialTrailer(videos = []) {
  const youtubeVideos = videos.filter((v) => v.site === 'YouTube' && v.key);
  if (youtubeVideos.length === 0) return null;

  return (
    youtubeVideos.find((v) => v.type === 'Trailer' && v.official) ||
    youtubeVideos.find((v) => v.type === 'Trailer') ||
    youtubeVideos.find((v) => v.type === 'Teaser' && v.official) ||
    youtubeVideos.find((v) => v.type === 'Teaser') ||
    youtubeVideos[0]
  );
}

/**
 * Normalizes a movie or TV item into a consistent card-friendly shape.
 */
export function normalizeMediaItem(item, fallbackType) {
  const mediaType =
    item.media_type || fallbackType || (item.first_air_date ? 'tv' : 'movie');
  const title = item.title || item.name || 'Untitled';
  const releaseDate = item.release_date || item.first_air_date || '';
  const year = releaseDate ? releaseDate.slice(0, 4) : '';

  return {
    id: item.id,
    media_type: mediaType,
    title,
    poster_path: item.poster_path || null,
    backdrop_path: item.backdrop_path || null,
    vote_average: typeof item.vote_average === 'number' ? item.vote_average : 0,
    release_date: releaseDate,
    year,
    overview: item.overview || '',
  };
}
