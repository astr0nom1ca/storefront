import Image from 'next/image';
import Link from 'next/link';

export default function PromoBannerSection({ data }: { data: any }) {
  const promo = data?.promo;
  if (!promo || promo.isActive === false) return null;

  const desktopImg = promo.bannerImage;
  const mobileImg = promo.mobileBannerImage || desktopImg;

  return (
    <section>
      <Link
        href={`/promos/${promo.slug}`}
        className="group relative block overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-900 text-white"
      >
        {/* Desktop Banner */}
        {desktopImg?.asset?.url && (
          <div className="hidden sm:block relative h-72 md:h-80 w-full">
            <Image
              src={desktopImg.asset.url}
              alt={desktopImg.alt || promo.title}
              fill
              sizes="100vw"
              className="object-cover opacity-75 transition duration-500 group-hover:scale-105"
            />
          </div>
        )}

        {/* Mobile Banner */}
        {mobileImg?.asset?.url && (
          <div className="sm:hidden relative h-64 w-full">
            <Image
              src={mobileImg.asset.url}
              alt={mobileImg.alt || promo.title}
              fill
              sizes="100vw"
              className="object-cover opacity-75"
            />
          </div>
        )}

        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 sm:p-10">
          {promo.badgeText && (
            <span className="mb-2 inline-block w-fit rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-neutral-950">
              {promo.badgeText}
            </span>
          )}
          <h2 className="text-2xl sm:text-4xl font-bold">{promo.title}</h2>
          {promo.tagline && (
            <p className="mt-1.5 max-w-xl text-sm sm:text-base text-neutral-200">
              {promo.tagline}
            </p>
          )}
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:underline">
            Shop Campaign →
          </span>
        </div>
      </Link>
    </section>
  );
}