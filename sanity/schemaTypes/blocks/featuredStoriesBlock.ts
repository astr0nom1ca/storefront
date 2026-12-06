import { defineArrayMember, defineField, defineType } from 'sanity'

export const featuredStoriesBlock = defineType({
  name: 'featuredStoriesBlock',
  title: 'Featured Stories',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      initialValue: 'Editorial Stories',
    }),
    defineField({
      name: 'stories',
      title: 'Stories',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'story' }] })],
      validation: (Rule) => Rule.required().min(1).max(6),
    }),
  ],
  preview: {
    select: { title: 'heading', media: 'stories.0.coverImage' },
    prepare({ title, media }) {
      return { title: title || 'Featured Stories', subtitle: 'Stories Strip', media }
    },
  },
})