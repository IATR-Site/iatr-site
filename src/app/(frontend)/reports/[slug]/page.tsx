import type { Metadata } from 'next'

import { Download, FileText } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Category, Document } from '@/payload-types'

import { ReportCard } from '@/components/Cards'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import RichText from '@/components/RichText'
import { formatDateRange } from '@/utilities/formatDates'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getPayloadClient } from '@/utilities/queries'

export const revalidate = 600

type Args = { params: Promise<{ slug: string }> }

const getReport = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'reports',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return docs[0] ?? null
})

const fileSize = (bytes?: number | null) => {
  if (!bytes) return null
  return bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`
}

export default async function ReportPage({ params }: Args) {
  const { slug } = await params
  const report = await getReport(decodeURIComponent(slug))
  if (!report) notFound()

  const pdf = report.file && typeof report.file === 'object' ? (report.file as Document) : null
  const topics = (report.topics ?? []).filter((t): t is Category => typeof t === 'object')

  const payload = await getPayloadClient()
  const related = topics.length
    ? (
        await payload.find({
          collection: 'reports',
          where: { and: [{ id: { not_equals: report.id } }, { topics: { in: topics.map((t) => t.id) } }] },
          sort: '-publishedAt',
          limit: 3,
          depth: 1,
          overrideAccess: false,
        })
      ).docs
    : []

  return (
    <article className="pb-20">
      <PageHeader
        breadcrumbs={[{ label: 'Reports Library', href: '/reports' }]}
        eyebrow={`Report${report.publishedAt ? ` · ${formatDateRange(report.publishedAt)}` : ''}`}
        intro={report.summary}
        title={report.title}
      >
        {pdf?.url && (
          <a
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-gold-500 px-6 font-display font-bold text-navy-950 hover:bg-gold-400"
            href={getMediaUrl(pdf.url)}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Download className="size-4" />
            Download the report (PDF{fileSize(pdf.filesize) ? `, ${fileSize(pdf.filesize)}` : ''})
          </a>
        )}
      </PageHeader>

      <div className="container mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {report.body ? (
            <RichText data={report.body} enableGutter={false} />
          ) : (
            <p className="text-lg leading-relaxed text-slate">{report.summary}</p>
          )}
        </div>
        <aside className="space-y-5 lg:col-span-4">
          {report.coverImage && typeof report.coverImage === 'object' && (
            <div className="overflow-hidden rounded-2xl border border-line shadow-card">
              <Media imgClassName="h-auto w-full" resource={report.coverImage} size="400px" />
            </div>
          )}
          <div className="rounded-2xl border border-line bg-mist p-6">
            <dl className="space-y-4 text-[0.95rem]">
              {report.publishedAt && (
                <div>
                  <dt className="font-semibold text-navy-900">Published</dt>
                  <dd className="text-slate">{formatDateRange(report.publishedAt)}</dd>
                </div>
              )}
              {report.authors && (
                <div>
                  <dt className="font-semibold text-navy-900">Authors</dt>
                  <dd className="text-slate">{report.authors}</dd>
                </div>
              )}
              {topics.length > 0 && (
                <div>
                  <dt className="font-semibold text-navy-900">Topics</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {topics.map((t) => (
                      <Link
                        className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-navy-700 ring-1 ring-line hover:ring-navy-200"
                        href={`/reports?topic=${t.id}`}
                        key={t.id}
                      >
                        {t.title}
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            {pdf?.url && (
              <a
                className="mt-6 flex items-center gap-3 rounded-xl bg-white p-4 font-semibold text-navy-900 ring-1 ring-line hover:ring-navy-200"
                href={getMediaUrl(pdf.url)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <FileText className="size-5 shrink-0 text-navy-600" />
                <span className="min-w-0 truncate">{pdf.filename ?? 'Report PDF'}</span>
              </a>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="container mt-20">
          <h2 className="font-display text-2xl font-bold text-navy-900 md:text-3xl">Related reports</h2>
          <span className="gold-rule mt-4" />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <ReportCard report={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'reports',
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    select: { slug: true },
  })
  return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug! }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const report = await getReport(decodeURIComponent(slug))
  if (!report) return { title: 'Report not found' }
  const image = report.coverImage && typeof report.coverImage === 'object' ? report.coverImage : null
  return {
    title: report.title,
    description: report.summary,
    openGraph: mergeOpenGraph({
      title: report.title,
      description: report.summary,
      url: `/reports/${report.slug}`,
      ...(image?.url ? { images: [{ url: getMediaUrl(image.url) }] } : {}),
    }),
  }
}
