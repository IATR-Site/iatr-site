import type { Block } from 'payload'

import { sectionHeadingFields, sectionTone } from '@/fields/simpleLink'

export const Stats: Block = {
  slug: 'stats',
  interfaceName: 'StatsBlock',
  labels: { singular: 'Key numbers', plural: 'Key numbers' },
  fields: [
    ...sectionHeadingFields,
    sectionTone('white'),
    {
      name: 'items',
      label: 'Numbers',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      admin: { description: 'Use real, checkable figures (e.g. "40th" Annual Conference).' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true, admin: { width: '30%', placeholder: '40th' } },
            { name: 'label', type: 'text', required: true, admin: { width: '70%', placeholder: 'Annual Conference' } },
          ],
        },
        { name: 'description', type: 'text' },
      ],
    },
  ],
}
