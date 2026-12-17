'use client';

import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function NavbarAuth() {
  return (
    <div className="flex items-center gap-3">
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
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'h-9 w-9',
            },
          }}
        />
    <Link
    href="/profile"
    className="text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
    >
    Saved
    </Link>
      </Show>
    </div>
  );
}