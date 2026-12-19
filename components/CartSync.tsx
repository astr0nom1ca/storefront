// components/CartSync.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabaseClient } from '@/lib/supabase/client';
import { useCartStore, type CartItem } from '@/store/useCartStore';

export function CartSync() {
  const { user, isSignedIn, isLoaded } = useUser();
  const supabase = useSupabaseClient();
  const hasHydratedRef = useRef(false);
  const isSyncingRef = useRef(false);
  const cartIdRef = useRef<string | null>(null);

  const items = useCartStore((s) => s.items);

  // 1. On sign-in: atomically get/create the ONE cart row, merge, and hydrate
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user || !supabase) {
      hasHydratedRef.current = false;
      cartIdRef.current = null;
      return;
    }

    if (hasHydratedRef.current || isSyncingRef.current) return;
    isSyncingRef.current = true;

    let cancelled = false;

    const loadAndMergeCart = async () => {
      try {
        const { data: cart, error: upsertError } = await supabase
          .from('carts')
          .upsert(
            {
              user_id: user.id,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          )
          .select('id')
          .single();

        if (upsertError || !cart) {
          console.error('Failed to upsert cart:', upsertError?.message);
          return;
        }

        if (cancelled) return;
        cartIdRef.current = cart.id;

        const { data: dbItems, error: fetchError } = await supabase
          .from('cart_items')
          .select('sanity_product_id, quantity, selected_variant')
          .eq('cart_id', cart.id);

        if (fetchError) {
          console.error('Failed to load cart_items:', fetchError.message);
          return;
        }

        const localItems = useCartStore.getState().items;
        const mergedMap = new Map<
          string,
          { sanity_product_id: string; selected_variant: string | null; quantity: number }
        >();

        for (const row of dbItems ?? []) {
          const key = `${row.sanity_product_id}:${row.selected_variant ?? 'default'}`;
          mergedMap.set(key, {
            sanity_product_id: row.sanity_product_id,
            selected_variant: row.selected_variant,
            quantity: row.quantity,
          });
        }

        for (const local of localItems) {
          const key = `${local.productId}:${local.variantKey ?? 'default'}`;
          const existing = mergedMap.get(key);
          mergedMap.set(key, {
            sanity_product_id: local.productId,
            selected_variant: local.variantKey ?? null,
            quantity: existing
              ? Math.max(existing.quantity, local.quantity)
              : local.quantity,
          });
        }

        const mergedRows = Array.from(mergedMap.values());

        if (mergedRows.length > 0) {
          await supabase.from('cart_items').delete().eq('cart_id', cart.id);
          await supabase.from('cart_items').insert(
            mergedRows.map((row) => ({
              cart_id: cart.id,
              sanity_product_id: row.sanity_product_id,
              selected_variant: row.selected_variant,
              quantity: row.quantity,
            }))
          );

          const uniqueIds = Array.from(
            new Set(mergedRows.map((r) => r.sanity_product_id))
          );
          const res = await fetch('/api/cart/hydrate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: uniqueIds }),
          });

          if (res.ok && !cancelled) {
            const { products } = (await res.json()) as { products: any[] };
            const productMap = new Map(products.map((p) => [p._id, p]));

            const hydrated: CartItem[] = mergedRows
              .map((row) => {
                const product = productMap.get(row.sanity_product_id);
                if (!product) return null;

                const variant = row.selected_variant
                  ? product.variants?.find(
                      (v: any) => v._key === row.selected_variant
                    )
                  : null;

                return {
                  key: `${row.sanity_product_id}:${row.selected_variant ?? 'default'}`,
                  productId: row.sanity_product_id,
                  variantKey: row.selected_variant,
                  title: product.title,
                  variantName: variant?.name ?? null,
                  price: variant?.price ?? product.price ?? 0,
                  imageUrl: product.imageUrl ?? null,
                  quantity: row.quantity,
                };
              })
              .filter(Boolean) as CartItem[];

            useCartStore.setState({ items: hydrated });
          }
        }

        hasHydratedRef.current = true;
      } finally {
        isSyncingRef.current = false;
      }
    };

    loadAndMergeCart();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, user, supabase]);

  // 2. Push subsequent cart changes to the single cartIdRef
  useEffect(() => {
    if (
      !hasHydratedRef.current ||
      !cartIdRef.current ||
      !isSignedIn ||
      !user ||
      !supabase
    ) {
      return;
    }

    const cartId = cartIdRef.current;

    const timer = setTimeout(async () => {
      await supabase.from('cart_items').delete().eq('cart_id', cartId);

      if (items.length > 0) {
        await supabase.from('cart_items').insert(
          items.map((item) => ({
            cart_id: cartId,
            sanity_product_id: item.productId,
            selected_variant: item.variantKey ?? null,
            quantity: item.quantity,
          }))
        );
      }

      await supabase
        .from('carts')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', cartId);
    }, 300);

    return () => clearTimeout(timer);
  }, [items, isSignedIn, user, supabase]);

  return null;
}