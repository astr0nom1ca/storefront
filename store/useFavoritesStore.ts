'use client';

import { useCallback } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useUser } from '@clerk/nextjs';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useSupabaseClient } from '@/lib/supabase/client';

export interface FavoriteEntry {
  productId: string;
  productSlug?: string | null;
}

interface FavoritesState {
  favorites: FavoriteEntry[];
  isSyncing: boolean;
  loadFavorites: (supabase: SupabaseClient, userId: string) => Promise<void>;
  toggleFavorite: (
    product: { _id: string; slug?: string | { current?: string } | null },
    options?: { supabase?: SupabaseClient | null; userId?: string | null }
  ) => Promise<void>;
  setFavoritesFromDb: (
    rows: Array<{ sanity_product_id: string; product_slug?: string | null }>
  ) => void;
  clearFavorites: () => void;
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

      clearFavorites: () => set({ favorites: [] }),

      loadFavorites: async (supabase, userId) => {
        if (!userId) return;
        set({ isSyncing: true });
        try {
          const { data, error } = await supabase
            .from('user_favorites')
            .select('sanity_product_id, product_slug')
            .eq('user_id', userId);

          if (error) {
            console.error('Failed to load favorites:', error.message);
            return;
          }

          if (data) {
            get().setFavoritesFromDb(data);
          }
        } finally {
          set({ isSyncing: false });
        }
      },

      toggleFavorite: async (product, options) => {
        const productId = product._id;
        const slug =
          typeof product.slug === 'string'
            ? product.slug
            : product.slug?.current ?? null;

        const previousFavorites = get().favorites;
        const exists = previousFavorites.some((f) => f.productId === productId);

        // Optimistic UI update
        set({
          favorites: exists
            ? previousFavorites.filter((f) => f.productId !== productId)
            : [...previousFavorites, { productId, productSlug: slug }],
        });

        const supabase = options?.supabase;
        const userId = options?.userId;

        // Signed-out users keep local persisted favorites only
        if (!supabase || !userId) return;

        try {
          set({ isSyncing: true });

          if (exists) {
            const { error } = await supabase
              .from('user_favorites')
              .delete()
              .eq('user_id', userId)
              .eq('sanity_product_id', productId);

            if (error) {
              console.error('Failed to remove favorite:', error.message);
              set({ favorites: previousFavorites });
            }
          } else {
            const { error } = await supabase.from('user_favorites').upsert(
              {
                user_id: userId,
                sanity_product_id: productId,
                product_slug: slug,
              },
              { onConflict: 'user_id,sanity_product_id' }
            );

            if (error) {
              console.error('Failed to save favorite:', error.message);
              set({ favorites: previousFavorites });
            }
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

/**
 * Convenience hook for components & quick-view modals:
 * automatically supplies the Clerk-authenticated Supabase client and Clerk userId.
 */
export function useFavorites() {
  const supabase = useSupabaseClient();
  const { user, isLoaded } = useUser();
  const userId = user?.id ?? null;

  const favorites = useFavoritesStore((s) => s.favorites);
  const isSyncing = useFavoritesStore((s) => s.isSyncing);
  const storeToggle = useFavoritesStore((s) => s.toggleFavorite);
  const storeLoad = useFavoritesStore((s) => s.loadFavorites);

  const toggleFavorite = (
    product: { _id: string; slug?: string | { current?: string } | null }
  ) =>
    storeToggle(product, {
      supabase,
      userId,
    });

  const refreshFavorites = () => {
    if (!userId) return Promise.resolve();
    return storeLoad(supabase, userId);
  };

  return {
    favorites,
    isSyncing,
    isLoaded,
    userId,
    toggleFavorite,
    refreshFavorites,
  };
}