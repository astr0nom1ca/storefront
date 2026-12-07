'use client';

import Image from 'next/image';
import { useStoreUI } from '@/store/useStoreUI';

export default function ProductCard({ product }: { product: any }) {
  const openProductModal = useStoreUI((s) => s.openProductModal);

  if (!product) return null;

  const mainImage = product.images?.[0];
  const hasDiscount =
    typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.price;

  return (
    <button
      type="button"
      onClick={() => openProductModal(product)}
      className="group flex flex-col text-left rounded-xl border border-neutral-200 bg-white overflow-hidden transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-neutral-900"
    >
      <div className="relative aspect-square w-full bg-neutral-100 overflow-hidden">
        {mainImage?.asset?.url && (
          <Image
            src={mainImage.asset.url}
            alt={mainImage.alt || product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            placeholder={mainImage.asset.metadata?.lqip ? 'blur' : 'empty'}
            blurDataURL={mainImage.asset.metadata?.lqip}
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {!product.inStock && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-neutral-900/85 px-2.5 py-1 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
        {hasDiscount && product.inStock && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white">
            Sale
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-2">
        <div>
          {product.brand?.name && (
            <p className="text-xs uppercase tracking-wider text-neutral-500">
              {product.brand.name}
            </p>
          )}
          <h3 className="mt-0.5 text-sm font-semibold text-neutral-900 line-clamp-2 group-hover:underline">
            {product.title}
          </h3>
        </div>

        <div className="flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-neutral-900">
            ₦{product.price?.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-neutral-400 line-through">
              ₦{product.compareAtPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}