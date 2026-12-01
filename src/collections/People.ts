import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

/**
 * Everyone shown on the site: leadership team, advisory board, committee chairs
 * and event speakers. One record per person, reused everywhere they appear.
 */
export const People: CollectionConfig<'people'> = {
  slug: 'people',
  labels: { singular: 'Person', plural: 'People' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Organization',
    defaultColumns: ['name', 'position', 'organization', 'groups'],
    useAsTitle: 'name',
    description: 'Leadership, advisory board, committee chairs and speakers.',
  },
  defaultSort: 'sortOrder',
  defaultPopulate: {
    name: true,
    position: true,
    organization: true,
    photo: true,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'position', label: 'Title / Position', type: 'text', admin: { placeholder: 'President' } },
        { name: 'organization', type: 'text', admin: { placeholder: 'NYC Taxi & Limousine Commission' } },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'richText' },
    {
      name: 'groups',
      label: 'Show on',
      type: 'select',
      hasMany: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Leadership Team', value: 'leadership' },
        { label: 'Advisory Board', value: 'advisory-board' },
        { label: 'Board of Directors', value: 'board' },
      ],
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers are listed first.' },
    },
    { name: 'linkedin', label: 'LinkedIn URL', type: 'text', admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/about')],
    afterDelete: [revalidateCollectionDelete('/about')],
  },
}
