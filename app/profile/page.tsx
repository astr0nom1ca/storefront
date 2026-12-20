// app/profile/page.tsx
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { currentUser } from '@clerk/nextjs/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { client } from '@/sanity/lib/client';
import { FavoriteButton } from '@/components/FavouriteButton';

const SAVED_PRODUCTS_QUERY = `*[_type == "product" && _id in $ids]{
  _id,
  title,
  "slug": slug.current,
  price,
  compareAtPrice,
  inStock,
  brand->{ name },
  "image": images[0]{
    alt,
    asset->{
      url,
      metadata { lqip }
    }
  }
}`;

function ProfileSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-4 border-b border-neutral-200 pb-8">
        <div className="h-16 w-16 animate-pulse rounded-full bg-neutral-200" />
        <div className="space-y-2">
          <div className="h-6 w-40 animate-pulse rounded bg-neutral-200" />
          <div className="h-4 w-56 animate-pulse rounded bg-neutral-100" />
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-2xl border border-neutral-200 bg-neutral-100"
          />
        ))}
      </div>
    </main>
  );
}

async function ProfileContent() {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const supabase = await createServerSupabaseClient();
  const { data: favoriteRows, error } = await supabase
    .from('user_favorites')
    .select('sanity_product_id, product_slug, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch favorites:', error.message);
  }

  const productIds = (favoriteRows ?? []).map((row) => row.sanity_product_id);

  const savedProducts =
    productIds.length > 0
      ? await client.fetch(SAVED_PRODUCTS_QUERY, { ids: productIds })
      : [];

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* User Header */}
      <section className="flex flex-col items-start justify-between gap-6 border-b border-neutral-200 pb-8 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {user.imageUrl && (
            <Image
              src={user.imageUrl}
              alt={user.fullName || 'Profile picture'}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-cover ring-1 ring-neutral-200"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              {user.fullName || user.username || 'Account'}
            </h1>
            <p className="text-sm text-neutral-500">
              {user.primaryEmailAddress?.emailAddress}
            </p>
            <p className="mt-0.5 text-xs text-neutral-400">
              Member since {memberSince}
            </p>
          </div>
        </div>

        <Link
          href="/account"
          className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-900 hover:bg-neutral-50"
        >
          Manage Account
        </Link>
      </section>

      {/* Saved Items Grid */}
      <section className="mt-10">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            Saved Items
          </h2>
          <span className="text-sm text-neutral-500">
            {savedProducts.length}{' '}
            {savedProducts.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {savedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 text-center">
            <p className="text-sm font-medium text-neutral-800">
              You haven&apos;t saved any items yet.
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Tap the heart on any product to keep it here for later.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Browse Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedProducts.map((product: any) => (
              <div
                key={product._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:shadow-md"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                  {product.image?.asset?.url ? (
                    <Image
                      src={product.image.asset.url}
                      alt={product.image.alt || product.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      placeholder={
                        product.image.asset.metadata?.lqip ? 'blur' : 'empty'
                      }
                      blurDataURL={
                        product.image.asset.metadata?.lqip ?? undefined
                      }
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    {product.brand?.name && (
                      <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                        {product.brand.name}
                      </p>
                    )}
                    <h3 className="mt-0.5 line-clamp-1 text-sm font-semibold text-neutral-900">
                      {product.title}
                    </h3>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-neutral-900">
                        ₦{product.price?.toLocaleString()}
                      </span>
                      {typeof product.compareAtPrice === 'number' &&
                        product.compareAtPrice > product.price && (
                          <span className="text-xs text-neutral-400 line-through">
                            ₦{product.compareAtPrice.toLocaleString()}
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-xs font-medium text-neutral-700 underline-offset-4 hover:text-neutral-900 hover:underline"
                    >
                      View Product
                    </Link>
                    <FavoriteButton product={product} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}