import { sanityFetch } from '@/sanity/lib/live';
import { PAGE_BY_SLUG_QUERY } from '@/sanity/lib/queries';
import SectionDispatcher from '@/components/SectionDispatcher';

export default async function HomePage() {
  const { data: page } = await sanityFetch({
    query: PAGE_BY_SLUG_QUERY,
    params: { slug: 'home' },
  });

  if (!page) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center">
        <p className="text-neutral-500">
          Create a <strong>Page</strong> document with slug <code>home</code> in Sanity Studio to get started.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SectionDispatcher sections={page.sections} />
    </main>
  );
}