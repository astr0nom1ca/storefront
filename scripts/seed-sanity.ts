import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: '2025-01-01',
  token: process.env.SANITY_API_WRITE_TOKEN!, // Needs Editor/Write permissions
  useCdn: false,
});

function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

interface SeedProductVariant {
  _key: string;
  _type: 'productVariant';
  name: string;
  sku: string;
  priceOverride?: number;
  inStock: boolean;
}

function buildSampleVariants(
  category: string,
  baseSku: string,
  priceNgn: number,
  isProductInStock: boolean
): SeedProductVariant[] {
  const normalizedCat = category.toLowerCase();

  if (
    normalizedCat.includes('shirt') ||
    normalizedCat.includes('top') ||
    normalizedCat.includes('dress') ||
    normalizedCat.includes('shoe')
  ) {
    return [
      {
        _key: crypto.randomUUID(),
        _type: 'productVariant',
        name: 'Medium / Classic',
        sku: `${baseSku}-M`,
        inStock: isProductInStock,
      },
      {
        _key: crypto.randomUUID(),
        _type: 'productVariant',
        name: 'Large / Classic',
        sku: `${baseSku}-L`,
        priceOverride: Math.round(priceNgn * 1.05),
        inStock: isProductInStock,
      },
      {
        _key: crypto.randomUUID(),
        _type: 'productVariant',
        name: 'XL / Limited',
        sku: `${baseSku}-XL`,
        priceOverride: Math.round(priceNgn * 1.1),
        inStock: false, // Lets you test out-of-stock variant states in modals
      },
    ];
  }

  if (
    normalizedCat.includes('phone') ||
    normalizedCat.includes('laptop') ||
    normalizedCat.includes('tablet') ||
    normalizedCat.includes('watch')
  ) {
    return [
      {
        _key: crypto.randomUUID(),
        _type: 'productVariant',
        name: 'Standard Edition',
        sku: `${baseSku}-STD`,
        inStock: isProductInStock,
      },
      {
        _key: crypto.randomUUID(),
        _type: 'productVariant',
        name: 'Pro / Upgraded',
        sku: `${baseSku}-PRO`,
        priceOverride: Math.round(priceNgn * 1.15),
        inStock: isProductInStock,
      },
    ];
  }

  return [
    {
      _key: crypto.randomUUID(),
      _type: 'productVariant',
      name: 'Standard',
      sku: `${baseSku}-V1`,
      inStock: isProductInStock,
    },
    {
      _key: crypto.randomUUID(),
      _type: 'productVariant',
      name: 'Bundle / Plus',
      sku: `${baseSku}-V2`,
      priceOverride: Math.round(priceNgn * 1.1),
      inStock: isProductInStock,
    },
  ];
}

async function uploadImageFromUrl(url: string, filename: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch image: ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const asset = await client.assets.upload('image', buffer, { filename });
  return {
    _type: 'image',
    _key: crypto.randomUUID(),
    alt: filename,
    asset: {
      _type: 'reference',
      _ref: asset._id,
    },
  };
}

async function seed() {
  console.log('Fetching products from DummyJSON...');
  const res = await fetch('https://dummyjson.com/products?limit=24');
  const { products } = await res.json();

  const categoryCache = new Map<string, string>();
  const brandCache = new Map<string, string>();

  for (const item of products) {
    // 1. Create or reuse Category
    const catSlug = toSlug(item.category);
    let categoryId = categoryCache.get(catSlug);
    if (!categoryId) {
      const catDoc = await client.createOrReplace({
        _id: `category-${catSlug}`,
        _type: 'category',
        title: item.category.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
        slug: { _type: 'slug', current: catSlug },
      });
      categoryId = catDoc._id;
      categoryCache.set(catSlug, categoryId);
    }

    // 2. Create or reuse Brand (if present)
    let brandId: string | undefined;
    if (item.brand) {
      const brandSlug = toSlug(item.brand);
      brandId = brandCache.get(brandSlug);
      if (!brandId) {
        const brandDoc = await client.createOrReplace({
          _id: `brand-${brandSlug}`,
          _type: 'brand',
          name: item.brand,
          slug: { _type: 'slug', current: brandSlug },
        });
        brandId = brandDoc._id;
        brandCache.set(brandSlug, brandId);
      }
    }

    // 3. Upload up to 2 images to Sanity Assets
    const imageUrls: string[] = (item.images || [item.thumbnail]).slice(0, 2);
    const uploadedImages = [];
    for (let i = 0; i < imageUrls.length; i++) {
      try {
        const img = await uploadImageFromUrl(imageUrls[i], `${toSlug(item.title)}-${i + 1}.jpg`);
        uploadedImages.push(img);
      } catch {
        console.warn(`Skipped image for ${item.title}`);
      }
    }

    if (uploadedImages.length === 0) continue;

    // 4. Convert USD mock prices to NGN values, compute compareAtPrice, and build variants
    const priceNgn = Math.round(item.price * 1500);
    const compareAtNgn =
      item.discountPercentage > 5
        ? Math.round(priceNgn / (1 - item.discountPercentage / 100))
        : undefined;
    const isProductInStock = (item.stock ?? 10) > 0;
    const sku = item.sku || `SKU-${item.id}`;
    const variants = buildSampleVariants(item.category, sku, priceNgn, isProductInStock);

    // 5. Upsert Product matching your schema
    const prodSlug = `${toSlug(item.title)}-${item.id}`;
    await client.createOrReplace({
      _id: `product-${item.id}`,
      _type: 'product',
      title: item.title,
      slug: { _type: 'slug', current: prodSlug },
      sku,
      ...(brandId && { brand: { _type: 'reference', _ref: brandId } }),
      categories: [{ _type: 'reference', _ref: categoryId, _key: crypto.randomUUID() }],
      tags: item.tags || [],
      price: priceNgn,
      ...(compareAtNgn && { compareAtPrice: compareAtNgn }),
      inStock: isProductInStock,
      images: uploadedImages,
      variants,
      shortDescription: item.description,
      description: [
        {
          _type: 'block',
          _key: crypto.randomUUID(),
          style: 'normal',
          children: [{ _type: 'span', _key: crypto.randomUUID(), text: item.description }],
        },
      ],
    });

    console.log(`Seeded: ${item.title} (${variants.length} variants)`);
  }

  console.log('Done seeding Sanity!');
}

seed().catch(console.error);