'use client';

import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { useCartStore } from '@/store/useCartStore';

export default function NavbarAuth() {
  const openCart = useCartStore((s) => s.openCart);
  const totalItems = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={openCart}
        aria-label="Open shopping bag"
        className="relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
      >
        Bag
        {totalItems > 0 && (
          <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-neutral-900 px-1 text-[11px] font-semibold text-white">
            {totalItems}
          </span>
        )}
      </button>

      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Log in
          </button>
        </SignInButton>
      </Show>

      <Show when="signed-in">
        <Link
          href="/profile"
          className="text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
        >
          Saved
        </Link>
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'h-9 w-9',
            },
          }}
        />
      </Show>
    </div>
  );
}