import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'gs_favorites_v1';

function readStoredFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((x): x is string => typeof x === 'string'));
  } catch {
    return new Set();
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => readStoredFavorites());

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
    } catch {
      // ignore storage quota errors
    }
  }, [favorites]);

  const toggleFavorite = useCallback((uid: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  }, []);

  const isFavorite = useCallback((uid: string) => favorites.has(uid), [favorites]);

  return { favorites, toggleFavorite, isFavorite, count: favorites.size };
}
