import { defineArrayMember, defineField, defineType } from 'sanity'

export const productGridBlock = defineType({
  name: 'productGridBlock',
  title: 'Product Grid',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'subheading', title: 'Subheading', type: 'string' }),
    defineField({
      name: 'sourceType',
      title: 'Product Source',
      type: 'string',
      options: {
        list: [
          { title: 'Manual Selection', value: 'manual' },
          { title: 'By Category', value: 'category' },
          { title: 'By Promo Campaign', value: 'promo' },
        ],
        layout: 'radio',
      },
      initialValue: 'manual',
    }),
    defineField({
      name: 'products',
      title: 'Selected Products',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'product' }] })],
      hidden: ({ parent }) => parent?.sourceType !== 'manual',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'category' }],
      hidden: ({ parent }) => parent?.sourceType !== 'category',
    }),
    defineField({
      name: 'promo',
      title: 'Promo Campaign',
      type: 'reference',
      to: [{ type: 'promo' }],
      hidden: ({ parent }) => parent?.sourceType !== 'promo',
    }),
    defineField({
      name: 'maxItems',
      title: 'Max Items to Display',
      type: 'number',
      initialValue: 8,
      validation: (Rule) => Rule.min(2).max(16),
    }),
  ],
  preview: {
    select: { title: 'heading', sourceType: 'sourceType' },
    prepare({ title, sourceType }) {
      return { title: title || 'Product Grid', subtitle: `Product Grid (${sourceType || 'manual'})` }
    },
  },
})