import type { Block } from 'payload'

import { sectionHeadingFields, sectionTone } from '@/fields/simpleLink'

export const PeopleGrid: Block = {
  slug: 'peopleGrid',
  interfaceName: 'PeopleGridBlock',
  labels: { singular: 'People (leadership / board)', plural: 'People grids' },
  fields: [
    ...sectionHeadingFields,
    {
      type: 'row',
      fields: [
        {
          name: 'group',
          label: 'Show people in',
          type: 'select',
          required: true,
          defaultValue: 'leadership',
          admin: { width: '50%', description: 'Manage people under Organization → People.' },
          options: [
            { label: 'Leadership Team', value: 'leadership' },
            { label: 'Advisory Board', value: 'advisory-board' },
            { label: 'Board of Directors', value: 'board' },
          ],
        },
        sectionTone('white', '50%'),
      ],
    },
  ],
}

export const CommitteesList: Block = {
  slug: 'committeesList',
  interfaceName: 'CommitteesListBlock',
  labels: { singular: 'Committees list', plural: 'Committees lists' },
  fields: [...sectionHeadingFields, sectionTone('mist')],
}
