'use client';

import Image from 'next/image';
import { useStoreUI } from '@/store/useStoreUI';

export default function ShoppableLookSection({ data }: { data: any }) {
  const openLookModal = useStoreUI((s) => s.openLookModal);
  const looks = data?.looks?.filter(Boolean) || [];

  if (looks.length === 0) return null;

  return (
    <section className="space-y-6">
      {data.heading && (
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          {data.heading}
        </h2>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {looks.map((look: any) => (
          <button
            key={look._id}
            type="button"
            onClick={() => openLookModal(look)}
            className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-neutral-100 text-left focus:outline-none focus:ring-2 focus:ring-neutral-900"
          >
            {look.heroImage?.asset?.url && (
              <Image
                src={look.heroImage.asset.url}
                alt={look.heroImage.alt || look.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            )}

            {/* Optional interactive coordinate pins */}
            {look.items?.map(
              (item: any) =>
                typeof item.hotspotX === 'number' &&
                typeof item.hotspotY === 'number' && (
                  <span
                    key={item._key}
                    style={{ left: `${item.hotspotX}%`, top: `${item.hotspotY}%` }}
                    title={item.partLabel}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-xs font-bold text-neutral-900 shadow ring-4 ring-black/20 transition group-hover:scale-110"
                  >
                    +
                  </span>
                )
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
              <p className="text-xs uppercase tracking-wider text-neutral-300">
                Shop the Look • {look.items?.length ?? 0} Pieces
              </p>
              <h3 className="mt-1 text-lg font-bold">{look.title}</h3>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}