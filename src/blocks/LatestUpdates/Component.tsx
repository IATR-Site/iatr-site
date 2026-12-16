import React from 'react'

import type { LatestUpdatesBlock as LatestUpdatesBlockProps } from '@/payload-types'

import { PostCard, ReportCard, VideoCard } from '@/components/Cards'
import { Section, SectionHeading } from '@/components/Section'
import { getPayloadClient } from '@/utilities/queries'

import { UpdatesTabs, type UpdatesTab } from './Tabs.client'

export const LatestUpdatesBlock = async ({
  eyebrow,
  heading,
  intro,
  sources,
  limit,
  tone,
}: LatestUpdatesBlockProps) => {
  const payload = await getPayloadClient()
  const take = Math.min(Math.max(limit ?? 3, 2), 6)
  const wanted = sources?.length ? sources : (['reports', 'posts', 'videos'] as const)
  const base = { depth: 1, limit: take, overrideAccess: false } as const

  const tabs: UpdatesTab[] = []
  for (const source of wanted) {
    if (source === 'reports') {
      const { docs } = await payload.find({ ...base, collection: 'reports', sort: '-publishedAt' })
      if (docs.length)
        tabs.push({
          key: 'reports',
          label: 'Reports',
          href: '/reports',
          more: 'Browse the Reports Library',
          cards: docs.map((r) => <ReportCard key={r.id} report={r} />),
        })
    }
    if (source === 'posts') {
      const { docs } = await payload.find({ ...base, collection: 'posts', sort: '-publishedAt' })
      if (docs.length)
        tabs.push({
          key: 'posts',
          label: 'Press & News',
          href: '/posts',
          more: 'All press & news',
          cards: docs.map((p) => <PostCard key={p.id} post={p} />),
        })
    }
    if (source === 'videos') {
      const { docs } = await payload.find({ ...base, collection: 'videos', sort: '-recordedOn' })
      if (docs.length)
        tabs.push({
          key: 'videos',
          label: 'Videos',
          href: '/videos',
          more: 'Watch more videos',
          cards: docs.map((v) => <VideoCard key={v.id} video={v} />),
        })
    }
  }

  if (!tabs.length) return null

  return (
    <Section tone={tone}>
      <SectionHeading eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <UpdatesTabs dark={tone === 'navy'} tabs={tabs} />
    </Section>
  )
}
