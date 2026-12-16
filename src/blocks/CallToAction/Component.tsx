import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { isExternal, linkHref } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'

/** Navy call-to-action band with a gold road accent. */
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section className="py-12 md:py-16">
      <div className="container">
        <div className="bg-navy-gradient relative overflow-hidden rounded-3xl px-8 py-12 text-white md:px-14 md:py-16">
          <svg
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-10 h-[140%] w-auto text-gold-500/25"
            fill="none"
            viewBox="0 0 200 300"
          >
            <path d="M190 10 C 80 20, 60 80, 110 150 S 120 260, 40 295" stroke="currentColor" strokeLinecap="round" strokeWidth="22" />
          </svg>
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl [&_h2]:text-3xl [&_h2]:md:text-4xl [&_h3]:text-2xl [&_p]:text-lg [&_p]:text-white/80">
              {richText && <RichText className="prose-invert" data={richText} enableGutter={false} />}
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {(links ?? []).map(({ link }, i) => {
                const href = linkHref(link)
                if (!href) return null
                const external = isExternal(href) || link.newTab
                return (
                  <Link
                    className={cn(
                      'inline-flex h-12 items-center gap-2 rounded-lg px-6 font-display font-bold transition-colors',
                      i === 0 && link.appearance !== 'outline'
                        ? 'bg-gold-500 text-navy-950 hover:bg-gold-400'
                        : 'border border-white/35 text-white hover:bg-white/10',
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
          </div>
        </div>
      </div>
    </section>
  )
}
