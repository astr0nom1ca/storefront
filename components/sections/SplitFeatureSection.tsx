import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from 'next-sanity';

export default function SplitFeatureSection({ data }: { data: any }) {
  const isImageRight = data.layout === 'imageRight';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-10">
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-200 ${
          isImageRight ? 'lg:order-2' : ''
        }`}
      >
        {data.image?.asset?.url && (
          <Image
            src={data.image.asset.url}
            alt={data.image.alt || data.heading}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        )}
      </div>

      <div className={`space-y-4 ${isImageRight ? 'lg:order-1' : ''}`}>
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
          {data.heading}
        </h2>
        {data.body && (
          <div className="prose prose-neutral max-w-none text-neutral-600">
            <PortableText value={data.body} />
          </div>
        )}
        {data.ctaLabel && data.ctaHref && (
          <div className="pt-2">
            <Link
              href={data.ctaHref}
              className="inline-block rounded-lg bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              {data.ctaLabel}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}