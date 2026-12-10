import dynamic from 'next/dynamic';
import { stegaClean } from '@sanity/client/stega';
import type { ComponentType } from 'react';
import type { PAGE_BY_SLUG_QUERY_RESULT } from '@/sanity.types';

// Eager-load Hero for immediate LCP
import HeroSection from './sections/HeroSection';

// Lazy-load below-the-fold sections with lightweight skeleton placeholders to prevent CLS
const PromoBannerSection = dynamic(() => import('./sections/PromoBannerSection'), {
  loading: () => <div className="h-64 w-full animate-pulse rounded-xl bg-neutral-100" />,
});
const ShoppableLookSection = dynamic(() => import('./sections/ShoppableLookSection'), {
  loading: () => <div className="h-96 w-full animate-pulse rounded-xl bg-neutral-100" />,
});
const ProductGridSection = dynamic(() => import('./sections/ProductGridSection'), {
  loading: () => <div className="h-96 w-full animate-pulse rounded-xl bg-neutral-100" />,
});
const FeaturedStoriesSection = dynamic(() => import('./sections/FeaturedStoriesSection'), {
  loading: () => <div className="h-80 w-full animate-pulse rounded-xl bg-neutral-100" />,
});
const SplitFeatureSection = dynamic(() => import('./sections/SplitFeatureSection'), {
  loading: () => <div className="h-80 w-full animate-pulse rounded-xl bg-neutral-100" />,
});

export type PageSections = NonNullable<
  NonNullable<PAGE_BY_SLUG_QUERY_RESULT>['sections']
>;
export type PageSectionItem = PageSections[number];

const sectionComponents: Record<PageSectionItem['_type'], ComponentType<{ data: any }>> = {
  heroBlock: HeroSection,
  promoBannerBlock: PromoBannerSection,
  shoppableLookBlock: ShoppableLookSection,
  productGridBlock: ProductGridSection,
  featuredStoriesBlock: FeaturedStoriesSection,
  splitFeatureBlock: SplitFeatureSection,
};

// Keys used for routing, Sanity references, variants, or conditional rendering
// Must be stripped of invisible stega characters
const NON_DISPLAY_KEYS = new Set([
  '_id',
  '_key',
  '_type',
  'current', // slug.current
  'primaryCtaHref',
  'secondaryCtaHref',
  'ctaHref',
  'href',
  'url',
  'layout',
  'sourceType',
  'sku',
]);

function cleanSectionStega<T>(value: T, key?: string): T {
  if (typeof value === 'string') {
    return (key && NON_DISPLAY_KEYS.has(key) ? stegaClean(value) : value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cleanSectionStega(item, key)) as T;
  }
  if (value && typeof value === 'object') {
    const cleanedObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      cleanedObj[k] = cleanSectionStega(v, k);
    }
    return cleanedObj as T;
  }
  return value;
}

export default function SectionDispatcher({
  sections,
}: {
  sections?: PageSections | null;
}) {
  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16">
      {sections.map((rawSection, index) => {
        const section = cleanSectionStega(rawSection);
        const type = section?._type as PageSectionItem['_type'] | undefined;
        const Component = type ? sectionComponents[type] : undefined;

        if (!Component) {
          if (process.env.NODE_ENV === 'development') {
            console.warn(`No component found for section type: ${type}`, section);
          }
          return null;
        }

        const reactKey =
          typeof section?._key === 'string' && section._key.length > 0
            ? section._key
            : `section-${index}`;

        return <Component key={reactKey} data={section} />;
      })}
    </div>
  );
}