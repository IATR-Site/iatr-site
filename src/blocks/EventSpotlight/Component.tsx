import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Event, EventSpotlightBlock as EventSpotlightBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { Section } from '@/components/Section'
import { formatDateRange } from '@/utilities/formatDates'
import { eventPlace, eventTypeLabels, getNextFeaturedEvent } from '@/utilities/queries'
import { cn } from '@/utilities/ui'

const registrationLabel: Record<string, string> = {
  open: 'Register now',
  soon: 'Registration opens soon',
  closed: 'Registration closed',
}

export const EventSpotlightBlock = async ({ eyebrow, event: picked, tone }: EventSpotlightBlockProps) => {
  const event: Event | null = picked && typeof picked === 'object' ? picked : await getNextFeaturedEvent()
  if (!event) return null

  const dark = tone === 'navy'
  const href = `/events/${event.slug}`
  const regStatus = event.registration?.status
  const regUrl = regStatus === 'open' ? event.registration?.url : null
  const place = eventPlace(event)

  return (
    <Section tone={tone}>
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className={cn('eyebrow', dark ? 'text-gold-400' : 'text-navy-600')}>
            {eyebrow || eventTypeLabels[event.eventType] || 'Upcoming event'}
          </p>
          <h2
            className={cn(
              'mt-3 text-balance font-display text-3xl font-extrabold leading-[1.1] md:text-5xl',
              dark ? 'text-white' : 'text-navy-900',
            )}
          >
            {event.title}
          </h2>
          <span className="gold-rule mt-6" />
          {event.summary && (
            <p className={cn('mt-6 text-lg leading-relaxed', dark ? 'text-white/75' : 'text-slate')}>
              {event.summary}
            </p>
          )}

          <dl className={cn('mt-8 divide-y border-y', dark ? 'divide-white/10 border-white/10' : 'divide-line border-line')}>
            <div className="flex gap-4 py-4">
              <CalendarDays className={cn('mt-0.5 size-5 shrink-0', dark ? 'text-gold-400' : 'text-navy-600')} />
              <div>
                <dt className={cn('eyebrow', dark ? 'text-white/55' : 'text-slate')}>When</dt>
                <dd className={cn('mt-1 font-display text-lg font-semibold', dark ? 'text-white' : 'text-navy-900')}>
                  {formatDateRange(event.startDate, event.endDate)}
                </dd>
              </div>
            </div>
            {place && (
              <div className="flex gap-4 py-4">
                <MapPin className={cn('mt-0.5 size-5 shrink-0', dark ? 'text-gold-400' : 'text-navy-600')} />
                <div>
                  <dt className={cn('eyebrow', dark ? 'text-white/55' : 'text-slate')}>Where</dt>
                  <dd className={cn('mt-1 font-display text-lg font-semibold', dark ? 'text-white' : 'text-navy-900')}>
                    {place}
                  </dd>
                </div>
              </div>
            )}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            {regUrl ? (
              <a
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-gold-500 px-6 font-display font-bold text-navy-950 hover:bg-gold-400"
                href={regUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {registrationLabel.open}
                <ArrowRight className="size-4" />
              </a>
            ) : null}
            <Link
              className={cn(
                'inline-flex h-12 items-center gap-2 rounded-lg px-6 font-display font-bold transition-colors',
                regUrl
                  ? dark
                    ? 'border border-white/35 text-white hover:bg-white/10'
                    : 'border border-navy-200 text-navy-900 hover:border-navy-700 hover:bg-navy-50'
                  : 'bg-navy-900 text-white hover:bg-navy-800',
              )}
              href={href}
            >
              Event details
              <ArrowRight className="size-4" />
            </Link>
          </div>
          {regStatus && regStatus !== 'open' && regStatus !== 'none' && (
            <p className={cn('mt-4 text-sm font-medium', dark ? 'text-white/60' : 'text-slate')}>
              {registrationLabel[regStatus]}
            </p>
          )}
        </div>

        <div className="lg:col-span-7">
          <Link className="group block" href={href}>
            <div className="relative overflow-hidden rounded-3xl bg-navy-900 shadow-lift ring-1 ring-black/5">
              {event.heroImage && typeof event.heroImage === 'object' ? (
                <Media
                  imgClassName="w-full h-auto transition-transform duration-500 group-hover:scale-[1.02]"
                  resource={event.heroImage}
                  size="(min-width: 1024px) 720px, 100vw"
                />
              ) : (
                <div className="bg-navy-gradient bg-grid-faint flex aspect-[16/10] items-center justify-center p-10 text-center">
                  <span className="font-display text-4xl font-extrabold text-white">{event.title}</span>
                </div>
              )}
            </div>
          </Link>
        </div>
      </div>
    </Section>
  )
}
