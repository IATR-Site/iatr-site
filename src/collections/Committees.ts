import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

export const Committees: CollectionConfig<'committees'> = {
  slug: 'committees',
  labels: { singular: 'Committee', plural: 'Committees' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Organization',
    defaultColumns: ['name', 'chairs'],
    useAsTitle: 'name',
  },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'chairs',
      label: 'Chair(s)',
      type: 'relationship',
      relationTo: 'people',
      hasMany: true,
    },
    {
      name: 'topics',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    slugField({ useAsSlug: 'name' }),
  ],
  hooks: {
    afterChange: [revalidateCollection('/committees')],
    afterDelete: [revalidateCollectionDelete('/committees')],
  },
}
