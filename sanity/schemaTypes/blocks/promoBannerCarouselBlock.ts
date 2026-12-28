import { defineArrayMember, defineField, defineType } from 'sanity';

export const promoBannerCarouselBlock = defineType({
  name: 'promoBannerCarouselBlock',
  title: 'Promo Banner Slideshow',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      description: 'Optional heading for accessibility or section framing.',
      type: 'string',
      initialValue: 'Featured Promotions',
    }),
    defineField({
      name: 'slides',
      title: 'Promo Slides (Ordered)',
      description:
        'Select and drag promo campaigns to control slide order. Leave empty to auto-load all active promos.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'promo' }],
        }),
      ],
    }),
    defineField({
      name: 'autoplay',
      title: 'Autoplay Slideshow',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'intervalSeconds',
      title: 'Slide Interval (seconds)',
      type: 'number',
      initialValue: 6,
      hidden: ({ parent }) => parent?.autoplay === false,
      validation: (Rule) => Rule.min(2).max(60),
    }),
    defineField({
      name: 'showCountdown',
      title: 'Show Sale Countdown on Slides',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      slides: 'slides',
      media: 'slides.0.bannerImage',
    },
    prepare({ title, slides, media }) {
      const count = Array.isArray(slides) ? slides.length : 0;
      return {
        title: title || 'Promo Banner Slideshow',
        subtitle:
          count > 0
            ? `${count} ordered promo slide${count === 1 ? '' : 's'}`
            : 'Auto-loads all active promos',
        media,
      };
    },
  },
});