import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Page } from '@/payload-types'

import { isExternal, linkHref } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'

/** Hero buttons: first = solid gold, others = outline. `onDark` for navy heroes. */
export const HeroLinks: React.FC<{ links?: Page['hero']['links']; onDark?: boolean; className?: string }> = ({
  links,
  onDark = true,
  className,
}) => {
  if (!links?.length) return null
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {links.map(({ link }, i) => {
        const href = linkHref(link)
        if (!href) return null
        const primary = i === 0 && link.appearance !== 'outline'
        const external = isExternal(href) || link.newTab
        return (
          <Link
            className={cn(
              'inline-flex h-12 items-center gap-2 rounded-lg px-6 font-display font-bold transition-colors',
              primary
                ? 'bg-gold-500 text-navy-950 shadow-sm hover:bg-gold-400'
                : onDark
                  ? 'border border-white/35 text-white hover:border-white hover:bg-white/10'
                  : 'border border-navy-200 bg-white text-navy-900 hover:border-navy-700 hover:bg-navy-50',
            )}
            href={href}
            key={i}
            {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
          >
            {link.label}
            <ArrowRight className="size-4" />
          </Link>
        )
      })}
    </div>
  )
}

/** The gold "road" curve from the IATR logo, used as a decorative motif. */
export const RoadLine: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden className={cn('pointer-events-none', className)} fill="none" viewBox="0 0 400 600">
    <path
      d="M380 20 C 200 30, 120 120, 210 260 S 250 480, 60 590"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="34"
    />
    <path
      d="M380 20 C 200 30, 120 120, 210 260 S 250 480, 60 590"
      stroke="var(--color-navy-950)"
      strokeDasharray="26 34"
      strokeLinecap="round"
      strokeOpacity="0.35"
      strokeWidth="3"
    />
  </svg>
)
