import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { isAdmin, isAdminField, isAdminOrSelf } from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Staff Account', plural: 'Staff Accounts' },
  access: {
    admin: authenticated,
    create: isAdmin,
    delete: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
  },
  admin: {
    group: 'Settings',
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
    description: 'People who can log in to this admin panel. Only Admins can add or remove accounts.',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: {
        // Only admins can promote or demote accounts. (Only admins can create accounts at all,
        // apart from the first-user signup, which the hook below makes an Admin.)
        update: isAdminField,
      },
      options: [
        { label: 'Admin (full access, manages staff accounts)', value: 'admin' },
        { label: 'Editor (content and submissions)', value: 'editor' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
  hooks: {
    beforeChange: [
      // The very first account created (via /admin "Create first user") becomes an Admin
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  timestamps: true,
}
