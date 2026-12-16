import type { Block } from 'payload'

import { sectionTone } from '@/fields/simpleLink'

export const EventSpotlight: Block = {
  slug: 'eventSpotlight',
  interfaceName: 'EventSpotlightBlock',
  labels: { singular: 'Event spotlight', plural: 'Event spotlights' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'eyebrow', type: 'text', defaultValue: 'Save the date', admin: { width: '50%' } },
        sectionTone('mist', '50%'),
      ],
    },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      admin: {
        description:
          'Leave empty to automatically show the next upcoming Annual Conference (or the next event of any type).',
      },
    },
  ],
}
