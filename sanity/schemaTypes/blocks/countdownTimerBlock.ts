import { defineField, defineType } from 'sanity';
import { CountdownTimerInput } from '@/components/studio/CountdownTimerInput';

export const countdownTimerBlock = defineType({
  name: 'countdownTimerBlock',
  title: 'Countdown Timer Section',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Heading / Label',
      type: 'string',
      initialValue: 'Sale ends in',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'endsAt',
      title: 'Countdown End Time',
      description: 'Target UTC timestamp displayed as a live countdown.',
      type: 'string',
      components: { input: CountdownTimerInput },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'linkedPromo',
      title: 'Linked Promo (Optional)',
      description: 'Optional reference to sync copy or link directly to a campaign.',
      type: 'reference',
      to: [{ type: 'promo' }],
    }),
    defineField({
      name: 'ctaLabel',
      title: 'Button Label (Optional)',
      type: 'string',
    }),
    defineField({
      name: 'ctaHref',
      title: 'Button Link (Optional)',
      type: 'string',
    }),
    defineField({
      name: 'expiredBehavior',
      title: 'When Timer Expires',
      type: 'string',
      options: {
        list: [
          { title: 'Hide block completely', value: 'hide' },
          { title: 'Show expired message', value: 'message' },
        ],
        layout: 'radio',
      },
      initialValue: 'hide',
    }),
    defineField({
      name: 'expiredMessage',
      title: 'Expired Message',
      type: 'string',
      initialValue: 'This offer has ended.',
      hidden: ({ parent }) => parent?.expiredBehavior !== 'message',
    }),
  ],
  preview: {
    select: {
      title: 'label',
      endsAt: 'endsAt',
      promoTitle: 'linkedPromo.title',
    },
    prepare({ title, endsAt, promoTitle }) {
      const formattedEnd = endsAt
        ? new Date(endsAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })
        : 'No end time set';
      return {
        title: title || 'Countdown Timer',
        subtitle: promoTitle ? `${promoTitle} · Ends ${formattedEnd}` : `Ends ${formattedEnd}`,
      };
    },
  },
});