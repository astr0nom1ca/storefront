import { Suspense } from 'react';
import { sanityFetch } from '@/sanity/lib/live';
import { NAV_CATEGORIES_QUERY } from '@/sanity/lib/queries';
import NavbarClient, { type NavCategory } from './NavbarClient';

async function NavbarData() {
  'use cache';

  const { data } = await sanityFetch({
    query: NAV_CATEGORIES_QUERY,
  });

  const categories = (data ?? []) as NavCategory[];
  return <NavbarClient categories={categories} />;
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 w-full border-b border-neutral-200/80 bg-white/95" />
      }
    >
      <NavbarData />
    </Suspense>
  );
}