import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Event } from '@/payload-types'

/** Events that haven't finished yet (end date, or start date if there is no end date, is today or later). */
export const upcomingWhere = (now = new Date()): Where => {
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString()
  return {
    or: [
      { endDate: { greater_than_equal: startOfToday } },
      { and: [{ endDate: { exists: false } }, { startDate: { greater_than_equal: startOfToday } }] },
    ],
  }
}

/** The opposite of `upcomingWhere`: events that have finished. */
export const pastWhere = (now = new Date()): Where => {
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString()
  return {
    or: [
      { endDate: { less_than: startOfToday } },
      { and: [{ endDate: { exists: false } }, { startDate: { less_than: startOfToday } }] },
    ],
  }
}

export const getPayloadClient = cache(async () => getPayload({ config: configPromise }))

/** Next upcoming Annual Conference, or else the next upcoming event of any type. */
export const getNextFeaturedEvent = cache(async (): Promise<Event | null> => {
  const payload = await getPayloadClient()
  const base = { collection: 'events' as const, depth: 1, limit: 1, sort: 'startDate', overrideAccess: false }
  const conference = await payload.find({
    ...base,
    where: { and: [upcomingWhere(), { eventType: { equals: 'conference' } }] },
  })
  if (conference.docs[0]) return conference.docs[0]
  const any = await payload.find({ ...base, where: upcomingWhere() })
  return any.docs[0] ?? null
})

export const eventTypeLabels: Record<string, string> = {
  conference: 'Annual Conference',
  'committee-meeting': 'Committee Meeting',
  webinar: 'Webinar',
  hackathon: 'Hackathon',
  other: 'Event',
}

/** "The Woodlands Resort · Houston" / "Virtual". */
export const eventPlace = (event: Pick<Event, 'location'>): string => {
  const loc = event.location
  if (!loc) return ''
  if (loc.format === 'virtual') return 'Virtual'
  const place = [loc.venue, loc.city].filter(Boolean).join(' · ')
  return loc.format === 'hybrid' ? `${place}${place ? ' · ' : ''}Hybrid` : place
}
