import type { Block } from 'payload'

import { iconOptions } from '@/components/IconByName'
import { sectionHeadingFields, sectionTone, simpleLink } from '@/fields/simpleLink'

export const FeatureGrid: Block = {
  slug: 'featureGrid',
  interfaceName: 'FeatureGridBlock',
  labels: { singular: 'Cards / icon grid', plural: 'Cards / icon grids' },
  fields: [
    ...sectionHeadingFields,
    {
      type: 'row',
      fields: [
        {
          name: 'style',
          type: 'select',
          defaultValue: 'cards',
          admin: { width: '33%' },
          options: [
            { label: 'Cards with text', value: 'cards' },
            { label: 'Compact icon tiles', value: 'tiles' },
          ],
        },
        {
          name: 'columns',
          type: 'select',
          defaultValue: '3',
          admin: { width: '33%' },
          options: [
            { label: '2 per row', value: '2' },
            { label: '3 per row', value: '3' },
            { label: '4 per row', value: '4' },
          ],
        },
        sectionTone('white', '33%'),
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 16,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'icon', type: 'select', options: iconOptions, admin: { width: '35%' } },
            { name: 'title', type: 'text', required: true, admin: { width: '65%' } },
          ],
        },
        { name: 'text', type: 'textarea' },
        simpleLink('link', 'Link (optional)'),
      ],
    },
    simpleLink('cta', 'Button under the grid (optional)'),
  ],
}
