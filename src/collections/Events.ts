import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

/**
 * Conferences, committee meetings, webinars, hackathons.
 * Upcoming vs. past is worked out automatically from the dates, so editors
 * never have to move an event to a "Previous Events" page by hand.
 */
export const Events: CollectionConfig<'events'> = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Events' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    eventType: true,
    startDate: true,
    endDate: true,
    location: true,
    summary: true,
    heroImage: true,
  },
  admin: {
    group: 'Content',
    defaultColumns: ['title', 'eventType', 'startDate', '_status'],
    useAsTitle: 'title',
    listSearchableFields: ['title', 'summary'],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'eventType',
          label: 'Type',
          type: 'select',
          required: true,
          defaultValue: 'conference',
          options: [
            { label: 'Annual Conference', value: 'conference' },
            { label: 'Committee Meeting', value: 'committee-meeting' },
            { label: 'Webinar', value: 'webinar' },
            { label: 'Hackathon', value: 'hackathon' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayAndTime' } },
          validate: (value: Date | string | null | undefined, { siblingData }: { siblingData: any }) => {
            if (value && siblingData?.startDate && new Date(value) < new Date(siblingData.startDate)) {
              return 'End date must be after the start date.'
            }
            return true
          },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 400,
      admin: { description: 'Short description shown on event cards.' },
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [{ name: 'description', type: 'richText' }],
        },
        {
          label: 'Location',
          fields: [
            {
              name: 'location',
              type: 'group',
              fields: [
                {
                  name: 'format',
                  type: 'radio',
                  defaultValue: 'in-person',
                  options: [
                    { label: 'In person', value: 'in-person' },
                    { label: 'Virtual', value: 'virtual' },
                    { label: 'Hybrid', value: 'hybrid' },
                  ],
                },
                {
                  name: 'venue',
                  type: 'text',
                  admin: { condition: (_, s) => s?.format !== 'virtual' },
                },
                {
                  name: 'city',
                  type: 'text',
                  admin: {
                    description: 'e.g. "Nashville, TN"',
                    condition: (_, s) => s?.format !== 'virtual',
                  },
                },
                { name: 'address', type: 'textarea', admin: { condition: (_, s) => s?.format !== 'virtual' } },
                {
                  name: 'virtualLink',
                  label: 'Meeting link',
                  type: 'text',
                  admin: {
                    description: 'Zoom/Teams link. Only shown to visitors if you want it public.',
                    condition: (_, s) => s?.format !== 'in-person',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Agenda & Speakers',
          fields: [
            {
              name: 'agenda',
              type: 'array',
              labels: { singular: 'Session', plural: 'Sessions' },
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'startsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
                    { name: 'title', type: 'text', required: true },
                  ],
                },
                { name: 'description', type: 'textarea' },
                { name: 'speakers', type: 'relationship', relationTo: 'people', hasMany: true },
              ],
            },
            {
              name: 'agendaPdf',
              label: 'Agenda PDF (optional)',
              type: 'upload',
              relationTo: 'documents',
            },
          ],
        },
        {
          label: 'Registration',
          fields: [
            {
              name: 'registration',
              type: 'group',
              fields: [
                {
                  name: 'status',
                  type: 'select',
                  defaultValue: 'none',
                  options: [
                    { label: 'No registration needed', value: 'none' },
                    { label: 'Coming soon', value: 'soon' },
                    { label: 'Open', value: 'open' },
                    { label: 'Closed / Sold out', value: 'closed' },
                  ],
                },
                {
                  name: 'url',
                  label: 'Registration link',
                  type: 'text',
                  admin: {
                    description: 'Temporary until online registration is built into the site.',
                    condition: (_, s) => s?.status === 'open',
                  },
                },
                {
                  name: 'pricing',
                  type: 'array',
                  admin: { condition: (_, s) => s?.status !== 'none' },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'label', type: 'text', required: true, admin: { placeholder: 'Regulator – Early Bird' } },
                        { name: 'price', type: 'number', min: 0, admin: { description: 'USD' } },
                        { name: 'deadline', type: 'date' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'sponsors',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Sponsor logos' },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateCollection('/events')],
    afterDelete: [revalidateCollectionDelete('/events')],
  },
  versions: {
    drafts: { schedulePublish: true },
    maxPerDoc: 25,
  },
}
