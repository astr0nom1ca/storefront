import { defineArrayMember, defineField, defineType } from 'sanity'

export const productType = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sku',
      title: 'SKU',
      type: 'string',
      description: 'Optional internal product code.',
    }),
    defineField({
      name: 'brand',
      title: 'Brand',
      type: 'reference',
      to: [{ type: 'brand' }],
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
      description: 'Quick badges or keywords (e.g., budget, waterproof, bestseller).',
    }),
    defineField({
      name: 'price',
      title: 'Price (NGN)',
      type: 'number',
      validation: (Rule) => Rule.required().positive(),
    }),
    defineField({
      name: 'compareAtPrice',
      title: 'Compare-At Price (NGN)',
      type: 'number',
      description: 'Original price before discount. Leave blank if not on sale.',
      validation: (Rule) => Rule.positive(),
    }),
    defineField({
      name: 'inStock',
      title: 'In Stock',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'images',
      title: 'Product Images',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', type: 'string', title: 'Alt Text' }),
          ],
        }),
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'variants',
      title: 'Variants',
      type: 'array',
      description: 'Optional sizes, colors, or options saved to cart_items.selected_variant.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'productVariant',
          fields: [
            defineField({
              name: 'name',
              title: 'Variant Label',
              type: 'string',
              description: 'e.g., Large / Black, 256GB, 1.7L',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'sku',
              title: 'Variant SKU',
              type: 'string',
            }),
            defineField({
              name: 'priceOverride',
              title: 'Price Override (NGN)',
              type: 'number',
              description: 'Optional. Overrides base product price when selected.',
              validation: (Rule) => Rule.positive(),
            }),
            defineField({
              name: 'inStock',
              title: 'In Stock',
              type: 'boolean',
              initialValue: true,
            }),
          ],
          preview: {
            select: { title: 'name', price: 'priceOverride', inStock: 'inStock' },
            prepare({ title, price, inStock }) {
              return {
                title,
                subtitle: `${price ? `₦${price.toLocaleString()}` : 'Base price'} • ${inStock ? 'In stock' : 'Out of stock'}`,
              }
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short Summary',
      type: 'text',
      rows: 2,
      description: 'Used in quick-view modals and product cards.',
    }),
    defineField({
      name: 'description',
      title: 'Full Description & Specs',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      price: 'price',
      media: 'images.0',
      inStock: 'inStock',
    },
    prepare({ title, price, media, inStock }) {
      return {
        title,
        subtitle: `₦${price?.toLocaleString() ?? 0}${inStock ? '' : ' (Out of stock)'}`,
        media,
      }
    },
  },
})