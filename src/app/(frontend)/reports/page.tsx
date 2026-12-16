import type { Metadata } from 'next'

import { Search, X } from 'lucide-react'
import Link from 'next/link'
import type { Where } from 'payload'
import React from 'react'

import { ReportCard } from '@/components/Cards'
import { EmptyState, PageHeader } from '@/components/PageHeader'
import { getPayloadClient } from '@/utilities/queries'

const PER_PAGE = 12

type Args = {
  searchParams: Promise<{ q?: string; topic?: string; year?: string; page?: string }>
}

export default async function ReportsPage({ searchParams }: Args) {
  const { q = '', topic = '', year = '', page = '1' } = await searchParams
  const payload = await getPayloadClient()

  const query = q.trim().slice(0, 100)
  const topicId = /^\d+$/.test(topic) ? Number(topic) : null
  const yearNum = /^\d{4}$/.test(year) ? Number(year) : null
  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1)

  const and: Where[] = []
  if (query) {
    and.push({ or: [{ title: { like: query } }, { summary: { like: query } }, { authors: { like: query } }] })
  }
  if (topicId) and.push({ topics: { in: [topicId] } })
  if (yearNum) {
    and.push({
      publishedAt: {
        greater_than_equal: new Date(Date.UTC(yearNum, 0, 1)).toISOString(),
        less_than: new Date(Date.UTC(yearNum + 1, 0, 1)).toISOString(),
      },
    })
  }

  const [reports, allDates, topics] = await Promise.all([
    payload.find({
      collection: 'reports',
      where: and.length ? { and } : undefined,
      sort: '-publishedAt',
      limit: PER_PAGE,
      page: pageNum,
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'reports',
      select: { publishedAt: true, topics: true },
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({ collection: 'categories', sort: 'title', limit: 200, depth: 0, pagination: false }),
  ])

  const years = [
    ...new Set(allDates.docs.filter((r) => r.publishedAt).map((r) => new Date(r.publishedAt!).getUTCFullYear())),
  ].sort((a, b) => b - a)
  const usedTopicIds = new Set(
    allDates.docs.flatMap((r) => (r.topics ?? []).map((t) => (typeof t === 'object' ? t.id : t))),
  )
  const topicOptions = topics.docs.filter((t) => usedTopicIds.has(t.id))
  const filtering = Boolean(query || topicId || yearNum)

  const pageHref = (n: number) => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (topicId) params.set('topic', String(topicId))
    if (yearNum) params.set('year', String(yearNum))
    if (n > 1) params.set('page', String(n))
    const s = params.toString()
    return s ? `/reports?${s}` : '/reports'
  }

  const fieldClass =
    'h-12 w-full rounded-lg border border-line bg-white px-4 text-ink shadow-sm focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-600/20'

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        intro="Research, model regulations, white papers and conference reports from IATR and its members."
        title="Reports Library"
      />

      <section className="container py-12 md:py-16">
        <form
          action="/reports"
          className="grid gap-3 rounded-2xl border border-line bg-mist p-4 md:grid-cols-12 md:p-5"
          method="get"
          role="search"
        >
          <label className="relative md:col-span-6">
            <span className="sr-only">Search reports</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate" />
            <input
              className={`${fieldClass} pl-12`}
              defaultValue={query}
              name="q"
              placeholder="Search by title, summary or author"
              type="search"
            />
          </label>
          <label className="md:col-span-3">
            <span className="sr-only">Topic</span>
            <select className={fieldClass} defaultValue={topicId ? String(topicId) : ''} name="topic">
              <option value="">All topics</option>
              {topicOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2">
            <span className="sr-only">Year</span>
            <select className={fieldClass} defaultValue={yearNum ? String(yearNum) : ''} name="year">
              <option value="">All years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <button
            className="h-12 rounded-lg bg-navy-900 px-5 font-display font-bold text-white hover:bg-navy-800 md:col-span-1"
            type="submit"
          >
            Filter
          </button>
        </form>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-slate">
            {reports.totalDocs === 1 ? '1 report' : `${reports.totalDocs} reports`}
            {filtering ? ' match your filters' : ''}
          </p>
          {filtering && (
            <Link
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900"
              href="/reports"
            >
              <X className="size-4" />
              Clear filters
            </Link>
          )}
        </div>

        <div className="mt-6">
          {reports.docs.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reports.docs.map((report) => (
                <li key={report.id}>
                  <ReportCard report={report} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={filtering ? 'No reports match those filters' : 'No reports published yet'}>
              {filtering ? 'Try a different search term, or clear the filters.' : 'Published reports will appear here.'}
            </EmptyState>
          )}
        </div>

        {reports.totalPages > 1 && (
          <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: reports.totalPages }, (_, i) => i + 1).map((n) => (
              <Link
                aria-current={n === reports.page ? 'page' : undefined}
                className={
                  n === reports.page
                    ? 'inline-flex size-11 items-center justify-center rounded-lg bg-navy-900 font-semibold text-white'
                    : 'inline-flex size-11 items-center justify-center rounded-lg border border-line font-semibold text-navy-900 hover:bg-navy-50'
                }
                href={pageHref(n)}
                key={n}
              >
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </>
  )
}

export const metadata: Metadata = {
  title: 'Reports Library',
  description: 'Research, model regulations and reports on taxi, ride-hail, paratransit and emerging mobility regulation.',
}
