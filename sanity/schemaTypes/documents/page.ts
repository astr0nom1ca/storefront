import { defineArrayMember, defineField, defineType } from 'sanity'

export const pageType = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Page Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      description: 'Use "home" for the main storefront homepage.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sections',
      title: 'Page Sections',
      type: 'array',
      of: [
        defineArrayMember({ type: 'heroBlock' }),
        defineArrayMember({ type: 'promoBannerBlock' }),
        defineArrayMember({ type: 'shoppableLookBlock' }),
        defineArrayMember({ type: 'productGridBlock' }),
        defineArrayMember({ type: 'featuredStoriesBlock' }),
        defineArrayMember({ type: 'splitFeatureBlock' }),
      ],
    }),
  ],
})