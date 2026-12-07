'use client';

import { create } from 'zustand';

interface StoreUIState {
  activeProduct: any | null;
  activeLook: any | null;
  openProductModal: (product: any) => void;
  closeProductModal: () => void;
  openLookModal: (look: any) => void;
  closeLookModal: () => void;
}

export const useStoreUI = create<StoreUIState>((set) => ({
  activeProduct: null,
  activeLook: null,
  openProductModal: (product) => set({ activeProduct: product, activeLook: null }),
  closeProductModal: () => set({ activeProduct: null }),
  openLookModal: (look) => set({ activeLook: look, activeProduct: null }),
  closeLookModal: () => set({ activeLook: null }),
}));