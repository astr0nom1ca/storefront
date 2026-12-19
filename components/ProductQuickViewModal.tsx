'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useStoreUI } from '@/store/useStoreUI';
import { useFavorites } from '@/store/useFavoritesStore';
import { useCartStore } from '@/store/useCartStore';

interface ProductVariant {
  _key: string;
  name?: string | null;
  sku?: string | null;
  priceOverride?: number | null;
  inStock?: boolean | null;
}

export default function ProductQuickViewModal() {
  const activeProduct = useStoreUI((s) => s.activeProduct);
  const closeProductModal = useStoreUI((s) => s.closeProductModal);

  const [lastProductId, setLastProductId] = useState<string | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantKey, setSelectedVariantKey] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);

  const {
    favorites,
    toggleFavorite,
    isSyncing: isSyncingFavorite,
  } = useFavorites();

  const isFavorited = activeProduct
    ? favorites.some((f) => f.productId === activeProduct._id)
    : false;

  const currentProductId = activeProduct?._id ?? null;
  if (currentProductId !== lastProductId) {
    setLastProductId(currentProductId);
    setSelectedImageIdx(0);

    const variants: ProductVariant[] = activeProduct?.variants ?? [];
    if (variants.length > 0) {
      const firstAvailable = variants.find((v) => v.inStock !== false) ?? variants[0];
      setSelectedVariantKey(firstAvailable._key);
    } else {
      setSelectedVariantKey(null);
    }
  }

  // Close on Escape and lock background scroll while open
  useEffect(() => {
    if (!activeProduct) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProductModal();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeProduct, closeProductModal]);

  if (!activeProduct) return null;

  const images = activeProduct.images ?? [];
  const currentImage = images[selectedImageIdx] ?? images[0];
  const variants: ProductVariant[] = activeProduct.variants ?? [];
  const activeVariant =
    variants.find((v) => v._key === selectedVariantKey) ?? null;

  const displayPrice =
    typeof activeVariant?.priceOverride === 'number'
      ? activeVariant.priceOverride
      : activeProduct.price;

  const isAvailable = activeVariant
    ? activeVariant.inStock !== false && activeProduct.inStock !== false
    : activeProduct.inStock !== false;

  const hasDiscount =
    typeof activeProduct.compareAtPrice === 'number' &&
    typeof displayPrice === 'number' &&
    activeProduct.compareAtPrice > displayPrice;

  const displaySku = activeVariant?.sku || activeProduct.sku;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={closeProductModal}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeProductModal}
          aria-label="Close product preview"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm ring-1 ring-neutral-200 transition hover:bg-neutral-100 hover:text-neutral-900"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image + Thumbnails */}
          <div className="flex flex-col gap-3 bg-neutral-50 p-4 sm:p-6">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-neutral-100">
              {currentImage?.asset?.url ? (
                <Image
                  src={currentImage.asset.url}
                  alt={currentImage.alt || activeProduct.title || 'Product image'}
                  fill
                  sizes="(max-width: 768px) 100vw, 384px"
                  placeholder={currentImage.asset.metadata?.lqip ? 'blur' : 'empty'}
                  blurDataURL={currentImage.asset.metadata?.lqip ?? undefined}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-neutral-400">
                  No image available
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img: any, idx: number) => (
                  <button
                    key={img._key || idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === selectedImageIdx
                        ? 'border-neutral-900'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    {img?.asset?.url && (
                      <Image
                        src={img.asset.url}
                        alt={img.alt || `${activeProduct.title} ${idx + 1}`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details, Variants & Actions */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-4">
              <div>
                {activeProduct.brand?.name && (
                  <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    {activeProduct.brand.name}
                  </p>
                )}
                <h2
                  id="quick-view-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-neutral-900"
                >
                  {activeProduct.title}
                </h2>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-neutral-900">
                  ₦{displayPrice?.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-neutral-400 line-through">
                    ₦{activeProduct.compareAtPrice.toLocaleString()}
                  </span>
                )}
                {!isAvailable && (
                  <span className="ml-auto rounded-full bg-neutral-900 px-2.5 py-0.5 text-xs font-medium text-white">
                    Out of Stock
                  </span>
                )}
              </div>

              {activeProduct.shortDescription && (
                <p className="text-sm leading-relaxed text-neutral-600">
                  {activeProduct.shortDescription}
                </p>
              )}

              {/* Variant Selector */}
              {variants.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                    Options
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((variant) => {
                      const isSelected = variant._key === selectedVariantKey;
                      const variantOutOfStock = variant.inStock === false;
                      return (
                        <button
                          key={variant._key}
                          type="button"
                          onClick={() => setSelectedVariantKey(variant._key)}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                          } ${variantOutOfStock ? 'opacity-50' : ''}`}
                        >
                          {variant.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Metadata: Categories & SKU */}
              {(activeProduct.categories?.length > 0 || displaySku) && (
                <div className="space-y-1 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                  {activeProduct.categories?.length > 0 && (
                    <p>
                      Categories:{' '}
                      {activeProduct.categories
                        .map((c: any) => c?.title)
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                  {displaySku && <p>SKU: {displaySku}</p>}
                </div>
              )}
            </div>

            {/* Action Footer */}
            <div className="mt-6 flex items-center gap-2.5 border-t border-neutral-100 pt-4">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                    addItem({
                        productId: activeProduct._id,
                        variantKey: activeVariant?._key ?? null,
                        title: activeProduct.title,
                        variantName: activeVariant?.name ?? null,
                        price: displayPrice ?? 0,
                        imageUrl: currentImage?.asset?.url ?? null,
                      });
                      closeProductModal();
                    }}
                className="flex-1 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                {isAvailable ? 'Add to Bag' : 'Out of Stock'}
              </button>
              <button
                type="button"
                disabled={isSyncingFavorite}
                onClick={() => toggleFavorite(activeProduct)}
                aria-label={isFavorited ? 'Remove from favourites' : 'Save to favourites'}
                aria-pressed={isFavorited}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                  isFavorited
                    ? 'border-rose-600 bg-rose-50 text-rose-600'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 hover:text-neutral-900'
                }`}
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill={isFavorited ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}