import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

/**
 * Refreshes the cached public pages for a collection after an editor saves,
 * so published changes appear on the site within seconds.
 *   basePath '/reports' -> revalidates '/reports', '/reports/<slug>' and every page
 * (records also appear in page blocks such as "Latest updates", "Event spotlight",
 * "People" and "Membership tiers", which can sit on any page; the site is small,
 * so refreshing the whole layout is cheap and never leaves a stale block).
 */
export const revalidateCollection =
  (basePath: string): CollectionAfterChangeHook =>
  ({ doc, previousDoc, req: { payload, context } }) => {
    if (context.disableRevalidate) return doc

    const wasOrIsPublished =
      doc?._status === 'published' ||
      previousDoc?._status === 'published' ||
      // collections without drafts have no _status
      doc?._status === undefined

    if (wasOrIsPublished) {
      payload.logger.info(`Revalidating ${basePath}`)
      revalidatePath(basePath)
      revalidatePath('/', 'layout')
      if (doc?.slug) revalidatePath(`${basePath}/${doc.slug}`)
      if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
        revalidatePath(`${basePath}/${previousDoc.slug}`)
      }
    }
    return doc
  }

export const revalidateCollectionDelete =
  (basePath: string): CollectionAfterDeleteHook =>
  ({ doc, req: { context } }) => {
    if (context.disableRevalidate) return doc
    revalidatePath(basePath)
    revalidatePath('/', 'layout')
    if (doc?.slug) revalidatePath(`${basePath}/${doc.slug}`)
    return doc
  }
