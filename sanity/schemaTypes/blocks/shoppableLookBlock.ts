import { defineField, defineType } from 'sanity'

export const shoppableLookBlock = defineType({
  name: 'shoppableLookBlock',
  title: 'Shoppable Look Showcase',
  type: 'object',
  fields: [
    defineField({ name: 'heading', title: 'Section Heading', type: 'string' }),
    defineField({
      name: 'looks',
      title: 'Shoppable Looks',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'shoppableLook' }] }],
      validation: (Rule) => Rule.required().min(1).max(4),
    }),
  ],
  preview: {
    select: { title: 'heading', firstLook: 'looks.0.title', media: 'looks.0.heroImage' },
    prepare({ title, firstLook, media }) {
      return {
        title: title || firstLook || 'Shoppable Look Showcase',
        subtitle: 'Shoppable Look Section',
        media,
      }
    },
  },
})