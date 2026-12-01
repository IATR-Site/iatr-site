import type { Access, FieldAccess } from 'payload'

/**
 * Two roles keep handoff simple:
 * - admin:  everything, including managing user accounts
 * - editor: manage content and review submissions, but not other users
 */
export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin'

/** Admins can manage anyone; editors can only read/update their own account. */
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}
