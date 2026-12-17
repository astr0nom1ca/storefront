'use client';

import { useFavorites } from '@/store/useFavoritesStore';

export function FavoriteButton({
  product,
}: {
  product: { _id: string; slug?: string | { current?: string } | null };
}) {
  const { favorites, toggleFavorite, isSyncing } = useFavorites();
  const isFavorited = favorites.some((item) => item.productId === product._id);

  return (
    <button
      type="button"
      disabled={isSyncing}
      onClick={() => toggleFavorite(product)}
    >
      {isFavorited ? 'Saved' : 'Save'}
    </button>
  );
}