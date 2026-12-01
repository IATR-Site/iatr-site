import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

const YOUTUBE_ID = /(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/

/**
 * One list of videos, filterable by year/event/topic on the site.
 * Replaces the nine separate "Videos 2018 … Videos 2026" pages.
 */
export const Videos: CollectionConfig<'videos'> = {
  slug: 'videos',
  labels: { singular: 'Video', plural: 'Videos' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Content',
    defaultColumns: ['title', 'recordedOn', 'event'],
    useAsTitle: 'title',
    description: 'Paste a YouTube link. The video player and thumbnail are added automatically.',
  },
  defaultSort: '-recordedOn',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'youtubeUrl',
      label: 'YouTube link',
      type: 'text',
      required: true,
      validate: (value: string | null | undefined) =>
        (value && YOUTUBE_ID.test(value)) || 'Please paste a valid YouTube video link.',
    },
    {
      name: 'youtubeId',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar', description: 'Filled in automatically.' },
      hooks: {
        beforeChange: [({ siblingData }) => siblingData?.youtubeUrl?.match(YOUTUBE_ID)?.[1] ?? null],
      },
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'recordedOn',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      admin: { position: 'sidebar', description: 'Which conference or meeting this is from' },
    },
    {
      name: 'speakers',
      type: 'relationship',
      relationTo: 'people',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'topics',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
  ],
  hooks: {
    afterChange: [revalidateCollection('/videos')],
    afterDelete: [revalidateCollectionDelete('/videos')],
  },
}
