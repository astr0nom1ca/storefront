import { Suspense } from 'react';
import type { PAGE_BY_SLUG_QUERY_RESULT } from '@/sanity.types';
import { sanityFetch } from '@/sanity/lib/live';
import { PAGE_BY_SLUG_QUERY } from '@/sanity/lib/queries';
import SectionDispatcher from '@/components/SectionDispatcher';

async function HomeContent() {
  'use cache';

  const { data } = await sanityFetch({
      query: PAGE_BY_SLUG_QUERY,
      params: { slug: 'home' },
    });

const page = data as PAGE_BY_SLUG_QUERY_RESULT;

  if (!page) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <p className="text-neutral-500">
          Create a <strong>Page</strong> document with slug <code>home</code> in Sanity Studio to get started.
        </p>
      </div>
    );
  }

return <SectionDispatcher sections={page.sections ?? []} />;
}

function HomeSkeleton() {
  return (
    <div className="space-y-12">
      <div className="h-[420px] w-full animate-pulse rounded-2xl bg-neutral-100" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-xl bg-neutral-100" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}