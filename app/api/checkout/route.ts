// app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';
import { client as sanityClient } from '@/sanity/lib/client';

interface CheckoutItemInput {
  productId: string;
  variantKey?: string | null;
  quantity: number;
}

interface ShippingAddressInput {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  deliveryNotes?: string;
}

const CHECKOUT_PRODUCTS_QUERY = `*[_type == "product" && _id in $ids]{
  _id,
  title,
  price,
  variants[]{ _key, name, price }
}`;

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
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email) {
      return NextResponse.json(
        { error: 'Account email is required for checkout' },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      items?: CheckoutItemInput[];
      shippingAddress?: ShippingAddressInput;
    };

    const requestedItems = Array.isArray(body.items) ? body.items : [];
    if (requestedItems.length === 0) {
      return NextResponse.json({ error: 'Bag is empty' }, { status: 400 });
    }

    // Normalize quantities & deduplicate requested product IDs
    const normalized = requestedItems
      .map((item) => ({
        productId: String(item.productId),
        variantKey: item.variantKey ?? null,
        quantity: Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1))),
      }));

    const uniqueIds = Array.from(new Set(normalized.map((i) => i.productId)));
    const sanityProducts = await sanityClient.fetch<
      Array<{
        _id: string;
        title: string;
        price?: number;
        variants?: Array<{ _key: string; name?: string; price?: number }>;
      }>
    >(CHECKOUT_PRODUCTS_QUERY, { ids: uniqueIds });

    const productMap = new Map(sanityProducts.map((p) => [p._id, p]));

    let totalAmount = 0;
    const itemsSnapshot = normalized.map((reqItem) => {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        throw new Error(`Product not found: ${reqItem.productId}`);
      }

      const variant = reqItem.variantKey
        ? product.variants?.find((v) => v._key === reqItem.variantKey)
        : null;

      const unitPrice = Number(variant?.price ?? product.price ?? 0);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error(`Invalid price for product: ${product.title}`);
      }

      const lineTotal = unitPrice * reqItem.quantity;
      totalAmount += lineTotal;

      return {
        productId: product._id,
        title: product.title,
        variantKey: reqItem.variantKey,
        variantName: variant?.name ?? null,
        unitPrice,
        quantity: reqItem.quantity,
        lineTotal,
      };
    });

    const reference = `ord_${userId.slice(-8)}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    const currency = 'NGN';
    const supabaseAdmin = getSupabaseAdmin();

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: userId,
        total_amount: totalAmount,
        currency,
        status: 'pending',
        shipping_address: body.shippingAddress ?? null,
        items_snapshot: itemsSnapshot,
        payment_gateway_reference: reference,
        payment_provider: 'paystack',
      })
      .select('id, payment_gateway_reference')
      .single();

    if (orderError || !order) {
      console.error('Order insert failed:', orderError?.message);
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      );
    }

    const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
    if (!paystackSecret) {
      return NextResponse.json(
        { error: 'Paystack secret key not configured' },
        { status: 500 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;
    const amountInKobo = Math.round(totalAmount * 100);

    const paystackRes = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: amountInKobo,
          currency,
          reference,
          callback_url: `${appUrl}/checkout/success?reference=${encodeURIComponent(reference)}`,
          metadata: {
            order_id: order.id,
            user_id: userId,
          },
        }),
      }
    );

    const paystackData = (await paystackRes.json()) as {
      status: boolean;
      message?: string;
      data?: { authorization_url: string; access_code: string; reference: string };
    };

    if (!paystackRes.ok || !paystackData.status || !paystackData.data) {
      await supabaseAdmin
        .from('orders')
        .update({ status: 'failed' })
        .eq('id', order.id);

      return NextResponse.json(
        { error: paystackData.message ?? 'Paystack initialization failed' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      authorizationUrl: paystackData.data.authorization_url,
      reference: paystackData.data.reference,
      orderId: order.id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Checkout error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}