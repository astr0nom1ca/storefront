'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { stegaClean } from '@sanity/client/stega';
import { useCartStore } from '@/store/useCartStore';
import NavbarAuth from './NavbarAuth';

export interface NavCategory {
  _id: string;
  title: string | null;
  slug: string | null;
  description?: string | null;
  children?: Array<{
    _id: string;
    title: string | null;
    slug: string | null;
  }>;
}

export default function NavbarClient({
  categories,
}: {
  categories: NavCategory[];
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Close category dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu Toggle + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 hover:bg-neutral-100 md:hidden"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-neutral-900"
          >
            {/* Replace with your SVG or Sanity Brand Logo */}
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-extrabold text-white">
              S
            </span>
            <span>STOREFRONT</span>
          </Link>
        </div>

        {/* Center: Desktop Navigation & Categories Dropdown */}
        <nav aria-label="Main navigation" className="hidden md:flex md:items-center md:gap-6">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
            >
              <span>Categories</span>
              <svg
                className={`h-4 w-4 text-neutral-500 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl">
                {categories.length === 0 ? (
                  <p className="px-3 py-4 text-sm text-neutral-500">
                    No categories published yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-neutral-100">
                    {categories.map((cat) => {
                      const cleanSlug = cat.slug ? stegaClean(cat.slug) : '';
                      return (
                        <li key={cat._id} className="py-2 first:pt-0 last:pb-0">
                          <Link
                            href={cleanSlug ? `/collections/${cleanSlug}` : '#'}
                            onClick={() => setDropdownOpen(false)}
                            className="block rounded-xl px-3 py-2 transition hover:bg-neutral-50"
                          >
                            <span className="block text-sm font-semibold text-neutral-900">
                              {cat.title}
                            </span>
                            {cat.description && (
                              <span className="mt-0.5 block text-xs text-neutral-500 line-clamp-1">
                                {cat.description}
                              </span>
                            )}
                          </Link>

                          {cat.children && cat.children.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1.5 px-3 pb-1">
                              {cat.children.map((sub) => {
                                const subSlug = sub.slug ? stegaClean(sub.slug) : '';
                                return (
                                  <Link
                                    key={sub._id}
                                    href={subSlug ? `/collections/${subSlug}` : '#'}
                                    onClick={() => setDropdownOpen(false)}
                                    className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-200"
                                  >
                                    {sub.title}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
          >
            Home
          </Link>
        </nav>

{/* Right: Account / Search / Cart Actions */}
        <div className="flex items-center gap-3">
          <NavbarAuth />

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-900"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
              />
            </svg>
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1.5 text-xs font-semibold text-white">
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Categories
          </p>
          <ul className="mt-2 space-y-1">
            {categories.map((cat) => {
              const cleanSlug = cat.slug ? stegaClean(cat.slug) : '';
              return (
                <li key={cat._id}>
                  <Link
                    href={cleanSlug ? `/collections/${cleanSlug}` : '#'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-2 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
                  >
                    {cat.title}
                  </Link>
                  {cat.children && cat.children.length > 0 && (
                    <ul className="ml-4 space-y-1 border-l border-neutral-200 pl-3">
                      {cat.children.map((sub) => {
                        const subSlug = sub.slug ? stegaClean(sub.slug) : '';
                        return (
                          <li key={sub._id}>
                            <Link
                              href={subSlug ? `/collections/${subSlug}` : '#'}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block rounded-lg px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100"
                            >
                              {sub.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}