// app/api/cart/hydrate/route.ts
import { NextResponse } from 'next/server';
import { client } from '@/sanity/lib/client';

const CART_PRODUCTS_QUERY = `*[_type == "product" && _id in $ids]{
  _id,
  title,
  price,
  variants[]{ _key, name, price },
  "imageUrl": images[0].asset->url
}`;

export async function POST(req: Request) {
  const { ids } = (await req.json()) as { ids?: string[] };
  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await client.fetch(CART_PRODUCTS_QUERY, { ids });
  return NextResponse.json({ products });
}