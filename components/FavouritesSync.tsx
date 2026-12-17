'use client';

import { useEffect } from 'react';
import { useFavorites } from '@/store/useFavoritesStore';

export function FavoritesSync() {
  const { isLoaded, userId, refreshFavorites } = useFavorites();

  useEffect(() => {
    if (!isLoaded || !userId) return;
    void refreshFavorites();
  }, [isLoaded, userId]);

  return null;
}