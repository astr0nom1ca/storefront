import Image from 'next/image';
import Link from 'next/link';

export default function HeroSection({ data }: { data: any }) {
  const {
    eyebrow,
    headline,
    subheadline,
    image,
    primaryCtaLabel,
    primaryCtaHref,
    secondaryCtaLabel,
    secondaryCtaHref,
  } = data;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-neutral-900 text-white">
      {image?.asset?.url && (
        <Image
          src={image.asset.url}
          alt={image.alt || headline}
          fill
          priority
          sizes="100vw"
          placeholder={image.asset.metadata?.lqip ? 'blur' : 'empty'}
          blurDataURL={image.asset.metadata?.lqip}
          className="object-cover opacity-60"
        />
      )}

      <div className="relative z-10 flex min-h-[420px] sm:min-h-[520px] flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 max-w-3xl">
        {eyebrow && (
          <span className="mb-3 inline-block w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest backdrop-blur-sm">
            {eyebrow}
          </span>
        )}
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
          {headline}
        </h1>
        {subheadline && (
          <p className="mt-4 text-base sm:text-lg text-neutral-200 max-w-xl">
            {subheadline}
          </p>
        )}

        {(primaryCtaLabel || secondaryCtaLabel) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {primaryCtaLabel && primaryCtaHref && (
              <Link
                href={primaryCtaHref}
                className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100"
              >
                {primaryCtaLabel}
              </Link>
            )}
            {secondaryCtaLabel && secondaryCtaHref && (
              <Link
                href={secondaryCtaHref}
                className="rounded-lg border border-white/40 bg-black/30 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                {secondaryCtaLabel}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}