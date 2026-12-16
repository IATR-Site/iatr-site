import type { Metadata } from 'next'

import { ArrowRight, CalendarDays, Download, MapPin, Video } from 'lucide-react'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Document, Media as MediaType, Person } from '@/payload-types'

import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import RichText from '@/components/RichText'
import { formatDateRange, formatShortDate } from '@/utilities/formatDates'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { eventPlace, eventTypeLabels, getPayloadClient, upcomingWhere } from '@/utilities/queries'

export const revalidate = 600

type Args = { params: Promise<{ slug: string }> }

const getEvent = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'events',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    overrideAccess: false,
  })
  return docs[0] ?? null
})

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' })

export default async function EventPage({ params }: Args) {
  const { slug } = await params
  const event = await getEvent(decodeURIComponent(slug))
  if (!event) notFound()

  const payload = await getPayloadClient()
  const isUpcoming =
    (
      await payload.count({
        collection: 'events',
        where: { and: [{ id: { equals: event.id } }, upcomingWhere()] },
        overrideAccess: false,
      })
    ).totalDocs > 0

  const place = eventPlace(event)
  const reg = event.registration
  const agendaPdf = event.agendaPdf && typeof event.agendaPdf === 'object' ? (event.agendaPdf as Document) : null
  const sponsors = (event.sponsors ?? []).filter((s): s is MediaType => typeof s === 'object')
  const showRegister = isUpcoming && reg?.status === 'open' && reg.url

  return (
    <article className="pb-20">
      <PageHeader
        breadcrumbs={[{ label: 'Events', href: '/events' }]}
        eyebrow={isUpcoming ? eventTypeLabels[event.eventType] : `Past event · ${eventTypeLabels[event.eventType]}`}
        intro={event.summary}
        title={event.title}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
            <CalendarDays className="size-4 text-gold-400" />
            {formatDateRange(event.startDate, event.endDate)}
          </span>
          {place && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
              <MapPin className="size-4 text-gold-400" />
              {place}
            </span>
          )}
        </div>
        {showRegister && (
          <a
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-gold-500 px-6 font-display font-bold text-navy-950 hover:bg-gold-400"
            href={reg!.url!}
            rel="noopener noreferrer"
            target="_blank"
          >
            Register now
            <ArrowRight className="size-4" />
          </a>
        )}
      </PageHeader>

      <div className="container mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {event.heroImage && typeof event.heroImage === 'object' && (
            <div className="mb-10 overflow-hidden rounded-3xl shadow-lift">
              <Media imgClassName="h-auto w-full" priority resource={event.heroImage} size="(min-width: 1024px) 800px, 100vw" />
            </div>
          )}

          {event.description && <RichText data={event.description} enableGutter={false} />}

          {!!event.agenda?.length && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-navy-900 md:text-3xl">Agenda</h2>
              <span className="gold-rule mt-4" />
              <ol className="mt-8 space-y-4">
                {event.agenda.map((item, i) => {
                  const speakers = (item.speakers ?? []).filter((s): s is Person => typeof s === 'object')
                  return (
                    <li className="flex gap-5 rounded-2xl border border-line bg-white p-6 shadow-card" key={item.id ?? i}>
                      {item.startsAt && (
                        <div className="w-24 shrink-0 text-sm">
                          <p className="font-semibold text-navy-900">{formatShortDate(item.startsAt)}</p>
                          <p className="text-slate">{time.format(new Date(item.startsAt))} ET</p>
                        </div>
                      )}
                      <div>
                        <h3 className="font-display text-lg font-bold text-navy-900">{item.title}</h3>
                        {item.description && <p className="mt-2 leading-relaxed text-slate">{item.description}</p>}
                        {speakers.length > 0 && (
                          <p className="mt-3 text-sm text-slate">
                            <span className="eyebrow mr-2 text-navy-600">Speakers</span>
                            {speakers.map((s) => [s.name, s.organization].filter(Boolean).join(', ')).join('; ')}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          {sponsors.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-navy-900 md:text-3xl">Sponsors</h2>
              <span className="gold-rule mt-4" />
              <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {sponsors.map((logo) => (
                  <li className="flex aspect-[3/2] items-center justify-center rounded-2xl border border-line bg-white p-6" key={logo.id}>
                    <Media imgClassName="max-h-16 w-auto object-contain" resource={logo} size="200px" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-line bg-mist p-6">
              <h2 className="eyebrow text-navy-600">Details</h2>
              <dl className="mt-4 space-y-4 text-[0.95rem]">
                <div>
                  <dt className="font-semibold text-navy-900">Date</dt>
                  <dd className="text-slate">{formatDateRange(event.startDate, event.endDate)}</dd>
                </div>
                {event.location?.format !== 'virtual' && (event.location?.venue || event.location?.address) && (
                  <div>
                    <dt className="font-semibold text-navy-900">Venue</dt>
                    <dd className="whitespace-pre-line text-slate">
                      {[event.location?.venue, event.location?.address].filter(Boolean).join('\n')}
                    </dd>
                  </div>
                )}
                {event.location?.format && event.location.format !== 'in-person' && event.location.virtualLink && isUpcoming && (
                  <div>
                    <dt className="font-semibold text-navy-900">Online</dt>
                    <dd>
                      <a
                        className="inline-flex items-center gap-1.5 font-semibold text-navy-700 underline decoration-gold-500 decoration-2 underline-offset-4"
                        href={event.location.virtualLink}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <Video className="size-4" />
                        Join link
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {isUpcoming && reg && reg.status !== 'none' && (
              <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <h2 className="eyebrow text-navy-600">Registration</h2>
                <p className="mt-2 font-display text-lg font-bold text-navy-900">
                  {reg.status === 'open' ? 'Registration is open' : reg.status === 'soon' ? 'Opening soon' : 'Registration closed'}
                </p>
                {!!reg.pricing?.length && (
                  <ul className="mt-4 divide-y divide-line">
                    {reg.pricing.map((p, i) => (
                      <li className="flex items-baseline justify-between gap-4 py-3" key={p.id ?? i}>
                        <span>
                          <span className="block font-semibold text-navy-900">{p.label}</span>
                          {p.deadline && <span className="text-sm text-slate">Until {formatShortDate(p.deadline)}</span>}
                        </span>
                        {typeof p.price === 'number' && (
                          <span className="font-display text-lg font-bold text-navy-900">{usd.format(p.price)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {showRegister && (
                  <a
                    className="mt-5 flex h-12 items-center justify-center gap-2 rounded-lg bg-gold-500 font-display font-bold text-navy-950 hover:bg-gold-400"
                    href={reg.url!}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Register now
                    <ArrowRight className="size-4" />
                  </a>
                )}
              </div>
            )}

            {agendaPdf?.url && (
              <a
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 font-semibold text-navy-900 shadow-card hover:border-navy-200"
                href={getMediaUrl(agendaPdf.url)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span>Download the agenda (PDF)</span>
                <Download className="size-5 text-navy-600" />
              </a>
            )}
          </div>
        </aside>
      </div>
    </article>
  )
}

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'events',
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    select: { slug: true },
  })
  return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug! }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const event = await getEvent(decodeURIComponent(slug))
  if (!event) return { title: 'Event not found' }
  const image = event.heroImage && typeof event.heroImage === 'object' ? event.heroImage : null
  return {
    title: event.title,
    description: event.summary,
    openGraph: mergeOpenGraph({
      title: event.title,
      description: event.summary,
      url: `/events/${event.slug}`,
      ...(image?.url ? { images: [{ url: getMediaUrl(image.url) }] } : {}),
    }),
  }
}
