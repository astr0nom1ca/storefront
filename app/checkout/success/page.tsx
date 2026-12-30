// app/checkout/success/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function OrderStatusContent({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const { userId } = await auth();
  const params = await searchParams;
  const rawRef = params.reference ?? params.trxref ?? null;
  const reference = Array.isArray(rawRef) ? rawRef[0] : rawRef;

  let status: string | null = null;
  let totalAmount: number | null = null;
  let currency = 'NGN';

  if (reference && userId) {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data } = await supabase
        .from('orders')
        .select('status, total_amount, currency')
        .eq('payment_gateway_reference', reference)
        .eq('user_id', userId)
        .maybeSingle();

      if (data) {
        status = data.status;
        totalAmount = Number(data.total_amount);
        currency = data.currency ?? 'NGN';
      }
    }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">
        {status === 'paid' ? 'Payment confirmed' : 'Checking your order'}
      </h1>

      <p className="mt-3 text-sm text-neutral-600">
        {status === 'paid'
          ? 'Your Paystack payment went through and your order is marked paid.'
          : status === 'pending'
            ? 'Payment was submitted, and we are still waiting on the Paystack webhook confirmation.'
            : 'We could not immediately verify this reference yet.'}
      </p>

      {reference && (
        <p className="mt-4 rounded border p-3 text-xs font-mono">
          Reference: {reference}
          {totalAmount !== null ? ` · ${currency} ${totalAmount}` : ''}
        </p>
      )}
    </>
  );
}

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <Suspense fallback={<p className="text-sm text-neutral-600">Checking your order...</p>}>
        <OrderStatusContent searchParams={searchParams} />
      </Suspense>

      <div className="mt-8 flex gap-4 text-sm">
        <Link href="/orders" className="underline">
          View orders
        </Link>
        <Link href="/" className="underline">
          Back to storefront
        </Link>
      </div>
    </main>
  );
}