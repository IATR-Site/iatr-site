import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  labels: { singular: 'Topic', plural: 'Topics' },
  admin: {
    group: 'Settings',
    useAsTitle: 'title',
    description: 'Shared tags used to filter reports, videos and press, e.g. "TNCs", "Autonomous Vehicles", "Accessibility".',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
