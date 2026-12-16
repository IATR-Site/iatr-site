import type { Block } from 'payload'

import { sectionHeadingFields, sectionTone } from '@/fields/simpleLink'

export const LatestUpdates: Block = {
  slug: 'latestUpdates',
  interfaceName: 'LatestUpdatesBlock',
  labels: { singular: 'Latest reports, news & videos', plural: 'Latest updates' },
  fields: [
    ...sectionHeadingFields,
    {
      type: 'row',
      fields: [
        {
          name: 'sources',
          label: 'Show',
          type: 'select',
          hasMany: true,
          defaultValue: ['reports', 'posts', 'videos'],
          admin: { width: '50%', description: 'Each one becomes a tab.' },
          options: [
            { label: 'Reports', value: 'reports' },
            { label: 'Press & News', value: 'posts' },
            { label: 'Videos', value: 'videos' },
          ],
        },
        {
          name: 'limit',
          label: 'Items per tab',
          type: 'number',
          defaultValue: 3,
          min: 2,
          max: 6,
          admin: { width: '25%' },
        },
        sectionTone('white', '25%'),
      ],
    },
  ],
}
