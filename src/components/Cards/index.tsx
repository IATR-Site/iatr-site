import { ArrowUpRight, CalendarDays, FileText, MapPin, Play } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Category, Event, Post, Report, Video } from '@/payload-types'

import { Media } from '@/components/Media'
import { dateTile, formatDateRange, formatMonthYear, formatShortDate } from '@/utilities/formatDates'
import { eventPlace, eventTypeLabels } from '@/utilities/queries'
import { cn } from '@/utilities/ui'

const cardShell =
  'group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-lift'

const topicNames = (topics?: (number | Category)[] | null) =>
  (topics ?? []).filter((t): t is Category => typeof t === 'object').map((t) => t.title)

const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <p className={cn('eyebrow text-navy-600', className)}>{children}</p>
)

/** A navy placeholder when a record has no image, so grids still look intentional. */
const Placeholder: React.FC<{ icon: React.ReactNode; label?: string }> = ({ icon, label }) => (
  <div className="bg-navy-gradient bg-grid-faint flex h-full w-full flex-col items-center justify-center gap-3 text-white/85">
    <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/10 text-gold-400">{icon}</span>
    {label && <span className="eyebrow text-white/60">{label}</span>}
  </div>
)

export const ReportCard: React.FC<{ report: Report; className?: string }> = ({ report, className }) => {
  const topics = topicNames(report.topics)
  return (
    <Link className={cn(cardShell, className)} href={`/reports/${report.slug}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
        {report.coverImage && typeof report.coverImage === 'object' ? (
          <Media
            fill
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            resource={report.coverImage}
            size="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <Placeholder icon={<FileText className="size-7" />} label="Report" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Eyebrow>
          Report{report.publishedAt ? ` · ${formatMonthYear(report.publishedAt)}` : ''}
        </Eyebrow>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy-900 group-hover:text-navy-700">
          {report.title}
        </h3>
        {report.summary && <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-slate">{report.summary}</p>}
        {topics.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
            {topics.slice(0, 3).map((t) => (
              <li className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700" key={t}>
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  )
}

export const PostCard: React.FC<{ post: Post; className?: string }> = ({ post, className }) => {
  const image = post.heroImage && typeof post.heroImage === 'object' ? post.heroImage : post.meta?.image
  const description = post.meta?.description
  const categories = topicNames(post.categories)
  return (
    <Link className={cn(cardShell, className)} href={`/posts/${post.slug}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
        {image && typeof image === 'object' ? (
          <Media
            fill
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            resource={image}
            size="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <Placeholder icon={<ArrowUpRight className="size-7" />} label="News" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Eyebrow>
          {categories[0] ?? 'News'}
          {post.publishedAt ? ` · ${formatShortDate(post.publishedAt)}` : ''}
        </Eyebrow>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy-900 group-hover:text-navy-700">
          {post.title}
        </h3>
        {description && <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-slate">{description}</p>}
      </div>
    </Link>
  )
}

export const youtubeThumb = (id?: string | null) => (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null)

export const VideoCard: React.FC<{ video: Video; className?: string }> = ({ video, className }) => {
  const thumb = youtubeThumb(video.youtubeId)
  const year = video.recordedOn ? new Date(video.recordedOn).getUTCFullYear() : null
  return (
    <a
      className={cn(cardShell, className)}
      href={video.youtubeUrl}
      rel="noopener noreferrer"
      target="_blank"
    >
      <div className="relative aspect-video overflow-hidden bg-navy-950">
        {thumb ? (
          <Image
            alt=""
            className="object-cover opacity-90 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            src={thumb}
            unoptimized
          />
        ) : (
          <Placeholder icon={<Play className="size-7" />} />
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-lift transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-6 fill-current" />
          </span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Eyebrow>Video{year ? ` · ${year}` : ''}</Eyebrow>
        <h3 className="mt-2 line-clamp-2 font-display text-lg font-bold leading-snug text-navy-900 group-hover:text-navy-700">
          {video.title}
        </h3>
        {video.description && <p className="mt-2 line-clamp-2 text-[0.95rem] text-slate">{video.description}</p>}
      </div>
    </a>
  )
}

export const EventCard: React.FC<{ event: Event; className?: string; past?: boolean }> = ({
  event,
  className,
  past,
}) => {
  const tile = dateTile(event.startDate)
  const place = eventPlace(event)
  return (
    <Link className={cn(cardShell, 'sm:flex-row', className)} href={`/events/${event.slug}`}>
      <div
        className={cn(
          'flex shrink-0 flex-row items-center justify-center gap-3 px-6 py-5 text-center sm:w-32 sm:flex-col sm:gap-0',
          past ? 'bg-mist text-navy-700' : 'bg-navy-900 text-white',
        )}
      >
        {tile && (
          <>
            <span className={cn('eyebrow', past ? 'text-slate' : 'text-gold-400')}>{tile.month}</span>
            <span className="font-display text-4xl font-extrabold leading-none sm:mt-1">{tile.day}</span>
            <span className={cn('text-sm font-semibold sm:mt-1', past ? 'text-slate' : 'text-white/70')}>
              {tile.year}
            </span>
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Eyebrow>{eventTypeLabels[event.eventType] ?? 'Event'}</Eyebrow>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-navy-900 group-hover:text-navy-700">
          {event.title}
        </h3>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-navy-600" />
            {formatDateRange(event.startDate, event.endDate)}
          </span>
          {place && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-navy-600" />
              {place}
            </span>
          )}
        </div>
        {event.summary && !past && <p className="mt-3 line-clamp-2 text-[0.95rem] text-slate">{event.summary}</p>}
      </div>
    </Link>
  )
}
