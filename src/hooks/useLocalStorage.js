import { useEffect, useState } from 'react';

/**
 * Syncs React state with localStorage safely (handles SSR/private mode/corrupt JSON).
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota or private browsing write errors
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
