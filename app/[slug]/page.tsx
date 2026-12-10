import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { PAGE_BY_SLUG_QUERY_RESULT } from '@/sanity.types';
import { sanityFetch } from '@/sanity/lib/live';
import { PAGE_BY_SLUG_QUERY } from '@/sanity/lib/queries';
import SectionDispatcher from '@/components/SectionDispatcher';

async function DynamicPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
 'use cache';
  const { slug } = await params;

  const { data } = await sanityFetch({
    query: PAGE_BY_SLUG_QUERY,
    params: { slug },
  });

  const page = data as PAGE_BY_SLUG_QUERY_RESULT;

  if (!page) {
    notFound();
  }

  return <SectionDispatcher sections={page.sections ?? []} />;
}

export default function DynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-[420px] w-full animate-pulse rounded-2xl bg-neutral-100" />}>
        <DynamicPageContent params={params} />
      </Suspense>
    </main>
  );
}