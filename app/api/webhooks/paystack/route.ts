// app/api/webhooks/paystack/route.ts
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

type PaystackWebhookEvent = {
  event?: string;
  data?: {
    reference?: string;
    amount?: number;
    currency?: string;
    paid_at?: string;
    status?: string;
  };
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function verifySignature(rawBody: string, signature: string, secret: string): boolean {
  const expected = crypto
    .createHmac('sha512', secret)
    .update(rawBody)
    .digest('hex');

  const sigBuf = Buffer.from(signature.trim().toLowerCase(), 'utf8');
  const expBuf = Buffer.from(expected.toLowerCase(), 'utf8');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Supabase misconfigured' }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: PaystackWebhookEvent;
  try {
    event = JSON.parse(rawBody) as PaystackWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const reference = event.data?.reference;
  if (!reference) {
    return NextResponse.json({ received: true });
  }

  const { data: order, error: fetchError } = await supabaseAdmin
    .from('orders')
    .select('id, user_id, total_amount, currency, status')
    .eq('payment_gateway_reference', reference)
    .maybeSingle();

  if (fetchError) {
    console.error('Paystack webhook order lookup failed:', fetchError);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }

  if (!order) {
    return NextResponse.json({ received: true });
  }

  if (event.event === 'charge.success') {
    if (order.status === 'paid') {
      return NextResponse.json({ received: true });
    }

    const expectedKobo = Math.round(Number(order.total_amount) * 100);
    const expectedCurrency = (order.currency ?? 'NGN').toUpperCase();
    const actualCurrency = (event.data?.currency ?? '').toUpperCase();

    if (event.data?.amount !== expectedKobo || actualCurrency !== expectedCurrency) {
      const { error: mismatchError } = await supabaseAdmin
        .from('orders')
        .update({ status: 'amount_mismatch' })
        .eq('id', order.id)
        .neq('status', 'paid');

      if (mismatchError) {
        console.error('Paystack mismatch update failed:', mismatchError);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
      }

      console.warn('Paystack amount/currency mismatch', {
        orderId: order.id,
        reference,
        expectedKobo,
        actualKobo: event.data?.amount,
        expectedCurrency,
        actualCurrency,
      });
      return NextResponse.json({ received: true });
    }

    const { data: updatedOrder, error: payError } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'paid',
        paid_at: event.data?.paid_at ?? new Date().toISOString(),
      })
      .eq('id', order.id)
      .neq('status', 'paid')
      .select('id')
      .maybeSingle();

    if (payError) {
      console.error('Paystack paid update failed:', payError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    // Only clear cart if this request actually transitioned the order to paid
    if (updatedOrder && order.user_id) {
      const { data: cart, error: cartFetchError } = await supabaseAdmin
        .from('carts')
        .select('id')
        .eq('user_id', order.user_id)
        .maybeSingle();

      if (cartFetchError) {
        console.error('Cart lookup failed after payment:', cartFetchError);
      } else if (cart) {
        const { error: clearError } = await supabaseAdmin
          .from('cart_items')
          .delete()
          .eq('cart_id', cart.id);

        if (clearError) {
          console.error('Cart cleanup failed after payment:', clearError);
        }
      }
    }
  } else if (event.event === 'charge.failed' && order.status === 'pending') {
    const { error: failError } = await supabaseAdmin
      .from('orders')
      .update({ status: 'failed' })
      .eq('id', order.id)
      .eq('status', 'pending');

    if (failError) {
      console.error('Paystack failed update failed:', failError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}