import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { populatePublishedAt } from '../hooks/populatePublishedAt'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

export const Reports: CollectionConfig<'reports'> = {
  slug: 'reports',
  labels: { singular: 'Report', plural: 'Reports' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    summary: true,
    publishedAt: true,
    coverImage: true,
    topics: true,
  },
  admin: {
    group: 'Content',
    defaultColumns: ['title', 'publishedAt', '_status', 'updatedAt'],
    useAsTitle: 'title',
    description: 'IATR research reports and white papers shown in the Reports Library.',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 400,
      admin: { description: 'One or two sentences shown on report cards and in search results.' },
    },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    {
      name: 'file',
      label: 'Report PDF',
      type: 'upload',
      relationTo: 'documents',
      admin: { description: 'The downloadable report. Upload a new PDF or pick one already uploaded.' },
    },
    {
      name: 'body',
      label: 'Full text / announcement',
      type: 'richText',
      admin: { description: 'Optional. Key findings, press release text, or the full report.' },
    },
    {
      name: 'publishedAt',
      label: 'Publication date',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
        description: 'Defaults to today if left blank.',
      },
    },
    {
      name: 'topics',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'authors',
      type: 'text',
      admin: { position: 'sidebar', description: 'e.g. "IATR Autonomous Vehicles Committee"' },
    },
    slugField(),
  ],
  hooks: {
    beforeChange: [populatePublishedAt],
    afterChange: [revalidateCollection('/reports')],
    afterDelete: [revalidateCollectionDelete('/reports')],
  },
  versions: {
    drafts: { schedulePublish: true },
    maxPerDoc: 25,
  },
}
