import { defineArrayMember, defineField, defineType } from 'sanity'

export const splitFeatureBlock = defineType({
  name: 'splitFeatureBlock',
  title: 'Image & Text Split',
  type: 'object',
  fields: [
    defineField({
      name: 'layout',
      title: 'Image Placement',
      type: 'string',
      options: {
        list: [
          { title: 'Image Left', value: 'imageLeft' },
          { title: 'Image Right', value: 'imageRight' },
        ],
        layout: 'radio',
      },
      initialValue: 'imageLeft',
    }),
    defineField({
      name: 'image',
      title: 'Feature Image',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Body Copy',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({ name: 'ctaLabel', title: 'Button Label', type: 'string' }),
    defineField({ name: 'ctaHref', title: 'Button Link', type: 'string' }),
  ],
  preview: {
    select: { title: 'heading', media: 'image' },
    prepare({ title, media }) {
      return { title: title || 'Split Feature', subtitle: 'Image + Text Split', media }
    },
  },
})