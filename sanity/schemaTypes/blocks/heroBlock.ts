import { defineField, defineType } from 'sanity'

export const heroBlock = defineType({
  name: 'heroBlock',
  title: 'Hero Banner',
  type: 'object',
  fields: [
    defineField({ name: 'eyebrow', title: 'Eyebrow Text', type: 'string' }),
    defineField({
      name: 'headline',
      title: 'Headline',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'subheadline', title: 'Subheadline', type: 'text', rows: 2 }),
    defineField({
      name: 'image',
      title: 'Background Image',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'primaryCtaLabel', title: 'Primary Button Label', type: 'string' }),
    defineField({ name: 'primaryCtaHref', title: 'Primary Button Link', type: 'string' }),
    defineField({ name: 'secondaryCtaLabel', title: 'Secondary Button Label', type: 'string' }),
    defineField({ name: 'secondaryCtaHref', title: 'Secondary Button Link', type: 'string' }),
  ],
  preview: {
    select: { title: 'headline', media: 'image' },
    prepare({ title, media }) {
      return { title: title || 'Hero Banner', subtitle: 'Hero Section', media }
    },
  },
})