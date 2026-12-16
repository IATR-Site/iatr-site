import type { Block } from 'payload'

import { sectionHeadingFields, sectionTone, simpleLink } from '@/fields/simpleLink'

export const MembershipTiersBlock: Block = {
  slug: 'membershipTiers',
  interfaceName: 'MembershipTiersBlock',
  labels: { singular: 'Membership tiers & benefits', plural: 'Membership tiers & benefits' },
  fields: [
    ...sectionHeadingFields,
    sectionTone('navy'),
    {
      name: 'benefits',
      label: 'Benefits (shown on every tier)',
      type: 'array',
      admin: {
        initCollapsed: true,
        description: 'Tier names and prices come from Membership → Membership Tiers automatically.',
      },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    simpleLink('cta', 'Join button'),
    {
      name: 'note',
      type: 'text',
      admin: { placeholder: 'Agencies paying by purchase order or check: contact us for an invoice.' },
    },
  ],
}
