// app/api/webhooks/paystack/route.ts
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing Supabase server environment variables');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';

  const expectedSignature = crypto
    .createHmac('sha512', secret)
    .update(rawBody)
    .digest('hex');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    data?: {
      reference?: string;
      amount?: number;
      currency?: string;
      paid_at?: string;
    };
  };

  const reference = event.data?.reference;
  if (!reference) {
    return NextResponse.json({ received: true });
  }

  const supabaseAdmin = getSupabaseAdmin();

  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('id, user_id, total_amount, currency, status')
    .eq('payment_gateway_reference', reference)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ received: true });
  }

  if (event.event === 'charge.success') {
    // Idempotency guard
    if (order.status === 'paid') {
      return NextResponse.json({ received: true });
    }

    // Amount check (Paystack amount is in kobo)
    const expectedKobo = Math.round(Number(order.total_amount) * 100);
    if (event.data?.amount !== expectedKobo) {
      await supabaseAdmin
        .from('orders')
        .update({ status: 'amount_mismatch' })
        .eq('id', order.id);
      return NextResponse.json({ received: true });
    }

    await supabaseAdmin
      .from('orders')
      .update({
        status: 'paid',
        paid_at: event.data?.paid_at ?? new Date().toISOString(),
      })
      .eq('id', order.id);

    // Clear user's persisted cart items after paid order
    if (order.user_id) {
      const { data: cart } = await supabaseAdmin
        .from('carts')
        .select('id')
        .eq('user_id', order.user_id)
        .maybeSingle();

      if (cart) {
        await supabaseAdmin.from('cart_items').delete().eq('cart_id', cart.id);
      }
    }
  } else if (event.event === 'charge.failed' && order.status === 'pending') {
    await supabaseAdmin
      .from('orders')
      .update({ status: 'failed' })
      .eq('id', order.id);
  }

  return NextResponse.json({ received: true });
}