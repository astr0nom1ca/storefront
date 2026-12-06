import { defineField, defineType } from 'sanity'

export const promoBannerBlock = defineType({
  name: 'promoBannerBlock',
  title: 'Promo Campaign Banner',
  type: 'object',
  fields: [
    defineField({
      name: 'promo',
      title: 'Promo Campaign',
      type: 'reference',
      to: [{ type: 'promo' }],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: 'promo.title', media: 'promo.bannerImage' },
    prepare({ title, media }) {
      return { title: title || 'Promo Banner', subtitle: 'Promo Campaign Section', media }
    },
  },
})