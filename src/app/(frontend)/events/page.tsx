import type { Metadata } from 'next'

import React from 'react'

import type { Event } from '@/payload-types'

import { EventCard } from '@/components/Cards'
import { EmptyState, PageHeader } from '@/components/PageHeader'
import { getPayloadClient, pastWhere, upcomingWhere } from '@/utilities/queries'

export const revalidate = 600

export default async function EventsPage() {
  const payload = await getPayloadClient()
  const [upcoming, past] = await Promise.all([
    payload.find({
      collection: 'events',
      where: upcomingWhere(),
      sort: 'startDate',
      limit: 50,
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'events',
      where: pastWhere(),
      sort: '-startDate',
      limit: 200,
      depth: 1,
      overrideAccess: false,
    }),
  ])

  const pastByYear = past.docs.reduce<Record<string, Event[]>>((acc, event) => {
    const year = String(new Date(event.startDate).getUTCFullYear())
    ;(acc[year] ||= []).push(event)
    return acc
  }, {})
  const years = Object.keys(pastByYear).sort((a, b) => Number(b) - Number(a))

  return (
    <>
      <PageHeader
        eyebrow="Events"
        intro="The IATR Annual Conference, committee meetings and webinars bring regulators together to share what works."
        title="Conferences & events"
      />

      <section className="container py-14 md:py-20">
        <h2 className="font-display text-2xl font-bold text-navy-900 md:text-3xl">Upcoming</h2>
        <span className="gold-rule mt-4" />
        <div className="mt-8">
          {upcoming.docs.length ? (
            <ul className="grid gap-5 lg:grid-cols-2">
              {upcoming.docs.map((event) => (
                <li key={event.id}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No upcoming events posted yet">
              Subscribe to the newsletter to hear about the next IATR conference and meetings.
            </EmptyState>
          )}
        </div>
      </section>

      {years.length > 0 && (
        <section className="border-t border-line bg-mist py-14 md:py-20">
          <div className="container">
            <h2 className="font-display text-2xl font-bold text-navy-900 md:text-3xl">Past events</h2>
            <span className="gold-rule mt-4" />
            <div className="mt-8 space-y-10">
              {years.map((year) => (
                <div key={year}>
                  <h3 className="eyebrow text-navy-600">{year}</h3>
                  <ul className="mt-4 grid gap-4 lg:grid-cols-2">
                    {pastByYear[year]!.map((event) => (
                      <li key={event.id}>
                        <EventCard event={event} past />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export const metadata: Metadata = {
  title: 'Conferences & Events',
  description: 'IATR Annual Conferences, committee meetings and webinars for transportation regulators.',
}
