'use client';

import { useCallback } from 'react';
import type { Favorite } from '@/lib/types';
import useLocalStorage from './use-local-storage';

export function useFavorites() {
  const [favorites, setFavorites, isInitialized] = useLocalStorage<Favorite[]>('favorites', []);

  const addFavorite = useCallback(
    (newFavorite: Omit<Favorite, 'id'>) => {
      const favoriteExists = favorites.some(
        (fav) => fav.name.toLowerCase() === newFavorite.name.toLowerCase() && fav.type === newFavorite.type
      );
      if (!favoriteExists) {
        setFavorites((prev) => [...prev, { ...newFavorite, id: crypto.randomUUID() }]);
      }
    },
    [favorites, setFavorites]
  );

  const removeFavorite = useCallback(
    (favoriteId: string) => {
      setFavorites((prev) => prev.filter((fav) => fav.id !== favoriteId));
    },
    [setFavorites]
  );
  
  const favoriteSports = favorites.filter(fav => fav.type === 'sport');
  const favoriteLeagues = favorites.filter(fav => fav.type === 'league');

  return { favorites, favoriteSports, favoriteLeagues, addFavorite, removeFavorite, isInitialized };
}
