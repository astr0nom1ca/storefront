// app/orders/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

type OrderRow = {
  id: string;
  status: string;
  total_amount: number | string;
  currency: string | null;
  payment_gateway_reference: string | null;
  paid_at: string | null;
  created_at: string;
  items_snapshot: Array<{
    title?: string;
    variantName?: string | null;
    quantity?: number;
    lineTotal?: number;
  }> | null;
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function OrdersList() {
  const { userId } = await auth();

  if (!userId) {
    return (
      <div className="rounded border p-6 text-sm">
        <p>Sign in to view your orders.</p>
        <Link href="/sign-in" className="mt-3 inline-block underline">
          Sign in
        </Link>
      </div>
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return (
      <p className="text-sm text-neutral-600">
        Order service is not configured yet.
      </p>
    );
  }

  const { data: orders, error } = await supabase
    .from('orders')
    .select(
      'id, status, total_amount, currency, payment_gateway_reference, paid_at, created_at, items_snapshot'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to load orders:', error.message);
    return (
      <p className="text-sm text-red-600">
        Could not load your orders right now.
      </p>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="rounded border p-6 text-sm text-neutral-600">
        <p>You have no orders yet.</p>
        <Link href="/" className="mt-3 inline-block underline text-black">
          Browse storefront
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {(orders as OrderRow[]).map((order) => (
        <article key={order.id} className="rounded border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-neutral-600">
              {order.payment_gateway_reference ?? order.id}
            </span>
            <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium">
              {order.status}
            </span>
          </div>

          <p className="mt-2 text-base font-medium">
            {order.currency ?? 'NGN'} {Number(order.total_amount).toLocaleString()}
          </p>

          {Array.isArray(order.items_snapshot) && order.items_snapshot.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs text-neutral-600">
              {order.items_snapshot.map((item, idx) => (
                <li key={`${order.id}-${idx}`}>
                  {item.quantity ?? 1}× {item.title ?? 'Item'}
                  {item.variantName ? ` (${item.variantName})` : ''}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 text-xs text-neutral-500">
            Created {new Date(order.created_at).toLocaleString()}
            {order.paid_at ? ` · Paid ${new Date(order.paid_at).toLocaleString()}` : ''}
          </p>
        </article>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <Link href="/" className="text-sm underline">
          Back to storefront
        </Link>
      </div>

      <Suspense fallback={<p className="text-sm text-neutral-600">Loading orders...</p>}>
        <OrdersList />
      </Suspense>
    </main>
  );
}