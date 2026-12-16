import type { Metadata } from 'next'

import React from 'react'

import type { Video } from '@/payload-types'

import { VideoCard } from '@/components/Cards'
import { EmptyState, PageHeader } from '@/components/PageHeader'
import { getPayloadClient } from '@/utilities/queries'

export const revalidate = 600

export default async function VideosPage() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'videos',
    sort: '-recordedOn',
    limit: 1000,
    pagination: false,
    depth: 0,
    overrideAccess: false,
  })

  const byYear = docs.reduce<Record<string, Video[]>>((acc, v) => {
    const year = v.recordedOn ? String(new Date(v.recordedOn).getUTCFullYear()) : 'Other'
    ;(acc[year] ||= []).push(v)
    return acc
  }, {})
  const years = Object.keys(byYear).sort((a, b) => (b === 'Other' ? -1 : a === 'Other' ? 1 : Number(b) - Number(a)))

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        intro="Keynotes, panels and sessions from IATR Annual Conferences and webinars."
        title="Video library"
      >
        {years.length > 1 && (
          <nav aria-label="Jump to year" className="mt-8 flex flex-wrap gap-2">
            {years.map((year) => (
              <a
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-gold-500 hover:text-navy-950"
                href={`#year-${year}`}
                key={year}
              >
                {year}
              </a>
            ))}
          </nav>
        )}
      </PageHeader>

      <div className="container py-14 md:py-20">
        {years.length ? (
          <div className="space-y-16">
            {years.map((year) => (
              <section className="scroll-mt-28" id={`year-${year}`} key={year}>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                  <h2 className="font-display text-3xl font-extrabold text-navy-900">{year}</h2>
                  <p className="text-sm font-semibold text-slate">
                    {byYear[year]!.length} {byYear[year]!.length === 1 ? 'video' : 'videos'}
                  </p>
                </div>
                <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byYear[year]!.map((video) => (
                    <li key={video.id}>
                      <VideoCard video={video} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState title="No videos yet">Conference recordings will appear here.</EmptyState>
        )}
      </div>
    </>
  )
}

export const metadata: Metadata = {
  title: 'Video Library',
  description: 'Recordings of IATR Annual Conference sessions, keynotes and webinars.',
}
