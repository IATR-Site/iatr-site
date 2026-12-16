import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    group: 'Settings',
    description:
      'The menu at the top of every page. Each top-level item can open a drop-down of sub-pages.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      label: 'Menu',
      type: 'array',
      maxRows: 7,
      fields: [
        link({ appearances: false }),
        {
          name: 'children',
          label: 'Drop-down items',
          type: 'array',
          maxRows: 10,
          admin: {
            initCollapsed: true,
            description: 'Optional. If added, hovering the menu item opens these links.',
          },
          fields: [
            link({ appearances: false }),
            {
              name: 'description',
              type: 'text',
              admin: { description: 'Short line shown under the link, e.g. "Leadership, board and committees".' },
            },
          ],
        },
      ],
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
    {
      name: 'cta',
      label: 'Highlighted button',
      type: 'group',
      admin: { description: 'The gold button at the right of the menu (e.g. "Become a Member").' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', admin: { placeholder: 'Become a Member' } },
            { name: 'url', label: 'Link', type: 'text', admin: { placeholder: '/membership' } },
          ],
        },
      ],
    },
    {
      name: 'utilityLinks',
      label: 'Top bar links',
      type: 'array',
      maxRows: 4,
      admin: {
        initCollapsed: true,
        description: 'Small links in the dark strip above the menu (e.g. Newsletter, Contact).',
      },
      fields: [link({ appearances: false })],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
