import { defineArrayMember, defineField, defineType } from 'sanity'

export const storyType = defineType({
  name: 'story',
  title: 'Story',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Headline',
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
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', type: 'string', title: 'Alt Text', validation: (Rule) => Rule.required() }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'body',
      title: 'Article Body',
      type: 'array',
      of: [
        defineArrayMember({ type: 'block' }),
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', type: 'string', title: 'Alt Text' }),
            defineField({ name: 'caption', type: 'string', title: 'Caption' }),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'inlineProduct',
          title: 'Embedded Product Card',
          fields: [
            defineField({
              name: 'product',
              type: 'reference',
              to: [{ type: 'product' }],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'calloutNote',
              title: 'Editor Note (Optional)',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'product.title', media: 'product.images.0' },
            prepare({ title, media }) {
              return { title: title || 'Product Card', subtitle: 'Embedded Product', media }
            },
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'inlinePromo',
          title: 'Embedded Promo Banner',
          fields: [
            defineField({
              name: 'promo',
              type: 'reference',
              to: [{ type: 'promo' }],
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'promo.title', media: 'promo.bannerImage' },
            prepare({ title, media }) {
              return { title: title || 'Promo Banner', subtitle: 'Embedded Promo', media }
            },
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'inlineShoppableLook',
          title: 'Embedded Shoppable Look',
          fields: [
            defineField({
              name: 'look',
              type: 'reference',
              to: [{ type: 'shoppableLook' }],
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'look.title', media: 'look.heroImage' },
            prepare({ title, media }) {
              return { title: title || 'Shoppable Look', subtitle: 'Embedded Look', media }
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      publishedAt: 'publishedAt',
      media: 'coverImage',
    },
    prepare({ title, publishedAt, media }) {
      return {
        title,
        subtitle: publishedAt ? new Date(publishedAt).toLocaleDateString() : 'Draft',
        media,
      }
    },
  },
})