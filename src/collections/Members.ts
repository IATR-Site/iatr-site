import type { ImportBeforeHook } from '@payloadcms/plugin-import-export/types'
import type { CollectionConfig, FieldHook, TextFieldSingleValidation } from 'payload'

import { authenticated } from '../access/authenticated'
import { isAdmin } from '../access/roles'

/**
 * Spreadsheet imports may name the tier ("Regulatory") instead of its database ID.
 * Swap names for IDs (case-insensitive); unknown names are left as-is so that row
 * fails validation and shows up in the import's error summary.
 */
export const resolveTierNamesOnImport: ImportBeforeHook = async ({ data, req }) => {
  const { docs: tiers } = await req.payload.find({
    collection: 'membership-tiers',
    depth: 0,
    limit: 100,
    pagination: false,
    req,
  })
  const idByName = new Map(tiers.map((tier) => [tier.name.trim().toLowerCase(), tier.id]))
  return data.map((row) => {
    const tier: unknown = (row as { tier?: unknown }).tier
    if (typeof tier !== 'string' || /^\d+$/.test(tier.trim())) return row
    const id = idByName.get(tier.trim().toLowerCase())
    return id ? { ...row, tier: id } : row
  })
}

const LINKEDIN_URL = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/.+/i

/** Accept "linkedin.com/in/jane" or "www.linkedin.com/in/jane" and store a full https:// link. */
const normalizeLinkedIn: FieldHook = ({ value }) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (!trimmed) return trimmed
  return /^https?:\/\//i.test(trimmed) ? trimmed.replace(/^http:/i, 'https:') : `https://${trimmed}`
}

const validateLinkedIn: TextFieldSingleValidation = (value) => {
  if (!value) return true
  const url = /^https?:\/\//i.test(value) ? value.replace(/^http:/i, 'https:') : `https://${value}`
  return LINKEDIN_URL.test(url) || 'Enter a LinkedIn profile link, e.g. https://www.linkedin.com/in/jane-doe'
}

/**
 * IATR members: the people whose dues keep the association running.
 *
 * Private to logged-in staff (never exposed through the public API). Staff can
 * browse, search and edit members here, and use Export / Import in the list
 * view to move member lists in and out as CSV or JSON spreadsheets.
 * Membership dues and Stripe/invoice payments will link to these records.
 */
export const Members: CollectionConfig<'members'> = {
  slug: 'members',
  labels: { singular: 'Member', plural: 'Members' },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: isAdmin,
  },
  admin: {
    group: 'Membership',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'organization', 'tier', 'status', 'yearJoined', 'paidThrough'],
    listSearchableFields: ['fullName', 'email', 'organization', 'city'],
    description:
      'Everyone with an IATR membership. Click a name to edit. To download the list as a spreadsheet, open the ⋯ menu above the list and choose Export.',
  },
  defaultSort: 'lastName',
  fields: [
    // ---- Sidebar: membership status ----
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Pending (awaiting dues)', value: 'pending' },
        { label: 'Lapsed (dues overdue)', value: 'lapsed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      name: 'tier',
      label: 'Membership tier',
      type: 'relationship',
      relationTo: 'membership-tiers',
      required: true,
      admin: { position: 'sidebar' },
      custom: {
        // Spreadsheets show the tier's name ("Regulatory"), not its database ID.
        'plugin-import-export': {
          hooks: {
            beforeExport: ({ value }: { value: unknown }) =>
              value && typeof value === 'object' && 'name' in value ? value.name : value,
          },
        },
      },
    },
    {
      name: 'yearJoined',
      label: 'Year joined',
      type: 'number',
      required: true,
      defaultValue: () => new Date().getFullYear(),
      validate: (value: number | null | undefined) => {
        if (value == null) return 'Enter the year this member joined.'
        const thisYear = new Date().getFullYear()
        if (!Number.isInteger(value) || value < 1980 || value > thisYear) {
          return `Enter a year between 1980 and ${thisYear}.`
        }
        return true
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'paidThrough',
      label: 'Dues paid through',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'MMM d, yyyy' },
        description: 'Last day covered by their most recent dues payment.',
      },
    },
    {
      name: 'showInDirectory',
      label: 'Show in public member directory',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Only tick with the member’s permission.' },
    },

    // ---- Main column: who they are ----
    {
      // Kept in sync with first/last name; used as the record title and for search.
      name: 'fullName',
      type: 'text',
      index: true,
      admin: { hidden: true },
      hooks: {
        beforeChange: [
          ({ siblingData }) =>
            [siblingData.firstName, siblingData.lastName].filter(Boolean).join(' ').trim() || undefined,
        ],
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'firstName', type: 'text', required: true },
        { name: 'lastName', type: 'text', required: true, index: true },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'organization',
          label: 'Company / agency',
          type: 'text',
          required: true,
          index: true,
          admin: { placeholder: 'NYC Taxi & Limousine Commission' },
        },
        { name: 'jobTitle', label: 'Title / position', type: 'text', admin: { placeholder: 'Deputy Commissioner' } },
      ],
    },
    {
      name: 'headshot',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Square photo works best (at least 400×400 px).' },
    },
    {
      type: 'collapsible',
      label: 'Contact & location',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email' },
            { name: 'phone', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'city', type: 'text' },
            { name: 'stateProvince', label: 'State / province', type: 'text' },
            { name: 'country', type: 'text', admin: { placeholder: 'United States' } },
          ],
        },
        {
          name: 'linkedin',
          label: 'LinkedIn URL',
          type: 'text',
          validate: validateLinkedIn,
          hooks: { beforeChange: [normalizeLinkedIn] },
          admin: { placeholder: 'https://www.linkedin.com/in/…' },
        },
      ],
    },
    {
      name: 'notes',
      label: 'Internal notes',
      type: 'textarea',
      admin: { description: 'Only staff can see this.' },
    },
  ],
  timestamps: true,
}
