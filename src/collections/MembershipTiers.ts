import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { isAdmin } from '../access/roles'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidateCollection'

/**
 * Membership levels and their annual dues (e.g. Regulatory $1,000/yr,
 * Associate/Industry $1,500/yr). Staff can change prices here without a
 * developer; the public Membership page and Stripe checkout will read from it.
 */
export const MembershipTiers: CollectionConfig<'membership-tiers'> = {
  slug: 'membership-tiers',
  labels: { singular: 'Membership Tier', plural: 'Membership Tiers' },
  access: {
    create: authenticated,
    // Tier names and prices are public information (shown on the Membership page).
    read: anyone,
    update: authenticated,
    // Deleting a tier would orphan every member on it, so only Admins can.
    delete: isAdmin,
  },
  admin: {
    group: 'Membership',
    useAsTitle: 'name',
    defaultColumns: ['name', 'annualDues', 'isActive', 'sortOrder'],
    description: 'Membership levels and their yearly dues. Changing a price here does not change what existing members already paid.',
  },
  defaultSort: 'sortOrder',
  hooks: {
    // Prices appear in the "Membership tiers" block on public pages.
    afterChange: [revalidateCollection('/membership')],
    afterDelete: [revalidateCollectionDelete('/membership')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, unique: true, admin: { placeholder: 'Regulatory' } },
        {
          name: 'annualDues',
          label: 'Annual dues (USD)',
          type: 'number',
          required: true,
          min: 0,
          admin: { placeholder: '1000' },
        },
      ],
    },
    {
      name: 'description',
      label: 'Who this tier is for',
      type: 'textarea',
      admin: { placeholder: 'Government agencies that regulate for-hire transportation.' },
    },
    {
      name: 'isActive',
      label: 'Open to new members',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Untick to retire a tier without deleting it.' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers are listed first.' },
    },
  ],
}
