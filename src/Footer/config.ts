import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: {
    group: 'Settings',
    description:
      'The dark footer at the bottom of every page. Address, email and social links come from Site Settings.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'blurb',
      label: 'Short description',
      type: 'textarea',
      admin: {
        description: 'One or two sentences under the logo.',
        placeholder: 'The professional association for the regulators of for-hire and emerging mobility.',
      },
    },
    {
      name: 'columns',
      label: 'Link columns',
      type: 'array',
      maxRows: 4,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
      fields: [
        { name: 'heading', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          maxRows: 8,
          fields: [link({ appearances: false })],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
