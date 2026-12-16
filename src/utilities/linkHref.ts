import type { Page, Post } from '@/payload-types'

/** The shape of the `link` group produced by `src/fields/link.ts`. */
export type LinkData = {
  type?: 'custom' | 'reference' | null
  url?: string | null
  label?: string | null
  newTab?: boolean | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
}

/** Resolve a CMS link (internal page/post or custom URL) to an href, or null if incomplete. */
export const linkHref = (link?: LinkData | null): string | null => {
  if (!link) return null
  if (link.type === 'reference') {
    const value = link.reference?.value
    if (value && typeof value === 'object' && value.slug) {
      if (link.reference?.relationTo === 'pages') {
        return value.slug === 'home' ? '/' : `/${value.slug}`
      }
      return `/${link.reference?.relationTo}/${value.slug}`
    }
    return null
  }
  return link.url || null
}

export const isExternal = (href: string) => /^https?:\/\//i.test(href)
