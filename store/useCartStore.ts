'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  key: string; // `${productId}:${variantKey ?? 'default'}`
  productId: string;
  variantKey: string | null;
  title: string;
  variantName?: string | null;
  price: number;
  imageUrl?: string | null;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, 'key' | 'quantity'>, qty?: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isCartOpen: false,
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      addItem: (newItem, qty = 1) =>
        set((state) => {
          const key = `${newItem.productId}:${newItem.variantKey ?? 'default'}`;
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, quantity: i.quantity + qty } : i
              ),
              isCartOpen: true,
            };
          }
          return {
            items: [...state.items, { ...newItem, key, quantity: qty }],
            isCartOpen: true,
          };
        }),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((i) => i.key !== key),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'storefront-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);