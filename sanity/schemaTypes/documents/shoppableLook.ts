import { defineArrayMember, defineField, defineType } from 'sanity'

export const shoppableLookType = defineType({
  name: 'shoppableLook',
  title: 'Shoppable Look',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Look Title',
      type: 'string',
      description: 'e.g., Rainy Day Layering Edit',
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
      name: 'heroImage',
      title: 'Full Outfit Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', type: 'string', title: 'Alt Text', validation: (Rule) => Rule.required() }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'stylistNote',
      title: 'Stylist / Editorial Note',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'items',
      title: 'Outfit Pieces (Top-to-Bottom Order)',
      description: 'Order determines the stacked sequence inside the modal (e.g., Beanie, Jacket, Shirt, Pants).',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'lookItem',
          fields: [
            defineField({
              name: 'partLabel',
              title: 'Piece Label',
              type: 'string',
              description: 'e.g., Beanie, Jacket, Shirt, Pants, Sneakers',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'product',
              title: 'Product',
              type: 'reference',
              to: [{ type: 'product' }],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'hotspotX',
              title: 'Pin X Position (%)',
              type: 'number',
              description: 'Optional 0–100 coordinate for interactive pins on the outfit image.',
              validation: (Rule) => Rule.min(0).max(100),
            }),
            defineField({
              name: 'hotspotY',
              title: 'Pin Y Position (%)',
              type: 'number',
              description: 'Optional 0–100 coordinate for interactive pins on the outfit image.',
              validation: (Rule) => Rule.min(0).max(100),
            }),
          ],
          preview: {
            select: {
              partLabel: 'partLabel',
              productTitle: 'product.title',
              media: 'product.images.0',
            },
            prepare({ partLabel, productTitle, media }) {
              return {
                title: partLabel || 'Piece',
                subtitle: productTitle,
                media,
              }
            },
          },
        }),
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'heroImage',
      items: 'items',
    },
    prepare({ title, media, items }) {
      const count = items?.length ?? 0
      return {
        title,
        subtitle: `${count} piece${count === 1 ? '' : 's'} in look`,
        media,
      }
    },
  },
})