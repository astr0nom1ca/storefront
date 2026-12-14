'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createClient } from '@/utils/supabase/client' 
interface FavoriteEntry {
  productId: string;
  productSlug?: string | null;
}

interface FavoritesState {
  favorites: FavoriteEntry[];
  isSyncing: boolean;
  toggleFavorite: (product: { _id: string; slug?: string | { current?: string } | null }) => Promise<void>;
  setFavoritesFromDb: (rows: Array<{ sanity_product_id: string; product_slug?: string | null }>) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      isSyncing: false,

      setFavoritesFromDb: (rows) =>
        set({
          favorites: rows.map((r) => ({
            productId: r.sanity_product_id,
            productSlug: r.product_slug ?? null,
          })),
        }),

      toggleFavorite: async (product) => {
        const productId = product._id;
        const slug =
          typeof product.slug === 'string'
            ? product.slug
            : product.slug?.current ?? null;

        const exists = get().favorites.some((f) => f.productId === productId);

        // Optimistic UI update
        set((state) => ({
          favorites: exists
            ? state.favorites.filter((f) => f.productId !== productId)
            : [...state.favorites, { productId, productSlug: slug }],
        }));

        // Sync to Supabase if authenticated
        try {
          set({ isSyncing: true });
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();

          if (!user) return;

          if (exists) {
            await supabase
              .from('user_favorites')
              .delete()
              .eq('user_id', user.id)
              .eq('sanity_product_id', productId);
          } else {
            await supabase.from('user_favorites').upsert(
              {
                user_id: user.id,
                sanity_product_id: productId,
                product_slug: slug,
              },
              { onConflict: 'user_id,sanity_product_id' }
            );
          }
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: 'storefront-favorites',
      partialize: (state) => ({ favorites: state.favorites }),
    }
  )
);