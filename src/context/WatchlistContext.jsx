import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { normalizeMediaItem } from '../services/tmdb';

const WatchlistContext = createContext(null);

function makeItemKey(id, mediaType) {
  return `${mediaType}-${id}`;
}

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useLocalStorage('cinevault_watchlist', []);
  const [favorites, setFavorites] = useLocalStorage('cinevault_favorites', []);

  const watchlistSet = useMemo(
    () => new Set(watchlist.map((item) => makeItemKey(item.id, item.media_type))),
    [watchlist]
  );

  const favoritesSet = useMemo(
    () => new Set(favorites.map((item) => makeItemKey(item.id, item.media_type))),
    [favorites]
  );

  const isInWatchlist = useCallback(
    (id, mediaType) => watchlistSet.has(makeItemKey(id, mediaType)),
    [watchlistSet]
  );

  const isFavorite = useCallback(
    (id, mediaType) => favoritesSet.has(makeItemKey(id, mediaType)),
    [favoritesSet]
  );

  const toggleWatchlist = useCallback(
    (rawItem, fallbackType) => {
      const normalized = normalizeMediaItem(rawItem, fallbackType);
      const targetKey = makeItemKey(normalized.id, normalized.media_type);

      setWatchlist((prev) => {
        const exists = prev.some(
          (entry) => makeItemKey(entry.id, entry.media_type) === targetKey
        );
        if (exists) {
          return prev.filter(
            (entry) => makeItemKey(entry.id, entry.media_type) !== targetKey
          );
        }
        return [{ ...normalized, addedAt: Date.now() }, ...prev];
      });
    },
    [setWatchlist]
  );

  const removeFromWatchlist = useCallback(
    (id, mediaType) => {
      const targetKey = makeItemKey(id, mediaType);
      setWatchlist((prev) =>
        prev.filter((entry) => makeItemKey(entry.id, entry.media_type) !== targetKey)
      );
    },
    [setWatchlist]
  );

  const toggleFavorite = useCallback(
    (rawItem, fallbackType) => {
      const normalized = normalizeMediaItem(rawItem, fallbackType);
      const targetKey = makeItemKey(normalized.id, normalized.media_type);

      setFavorites((prev) => {
        const exists = prev.some(
          (entry) => makeItemKey(entry.id, entry.media_type) === targetKey
        );
        if (exists) {
          return prev.filter(
            (entry) => makeItemKey(entry.id, entry.media_type) !== targetKey
          );
        }
        return [{ ...normalized, addedAt: Date.now() }, ...prev];
      });
    },
    [setFavorites]
  );

  const removeFromFavorites = useCallback(
    (id, mediaType) => {
      const targetKey = makeItemKey(id, mediaType);
      setFavorites((prev) =>
        prev.filter((entry) => makeItemKey(entry.id, entry.media_type) !== targetKey)
      );
    },
    [setFavorites]
  );

  const value = useMemo(
    () => ({
      watchlist,
      favorites,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      removeFromWatchlist,
      toggleFavorite,
      removeFromFavorites,
    }),
    [
      watchlist,
      favorites,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      removeFromWatchlist,
      toggleFavorite,
      removeFromFavorites,
    ]
  );

  return (
    <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return ctx;
}
