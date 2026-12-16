import React from 'react'

import type { StatsBlock as StatsBlockProps } from '@/payload-types'

import { Section, SectionHeading } from '@/components/Section'
import { cn } from '@/utilities/ui'

export const StatsBlock: React.FC<StatsBlockProps> = ({ eyebrow, heading, intro, items, tone }) => {
  const dark = tone === 'navy'
  const count = items?.length ?? 0
  return (
    <Section tone={tone}>
      <SectionHeading eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <dl
        className={cn(
          'grid gap-4 sm:grid-cols-2',
          count >= 4 ? 'lg:grid-cols-4' : count === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2',
        )}
      >
        {items?.map((item, i) => (
          <div
            className={cn(
              'relative overflow-hidden rounded-2xl p-7 md:p-8',
              dark ? 'border border-white/10 bg-white/[0.04]' : 'border border-line bg-white shadow-card',
            )}
            key={item.id ?? i}
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gold-500" />
            <dt className="sr-only">{item.label}</dt>
            <dd>
              <span
                className={cn(
                  'block font-display text-5xl font-extrabold tracking-tight md:text-6xl',
                  dark ? 'text-white' : 'text-navy-900',
                )}
              >
                {item.value}
              </span>
              <span
                className={cn(
                  'mt-3 block font-display text-lg font-semibold',
                  dark ? 'text-gold-400' : 'text-navy-700',
                )}
              >
                {item.label}
              </span>
              {item.description && (
                <span className={cn('mt-2 block leading-relaxed', dark ? 'text-white/70' : 'text-slate')}>
                  {item.description}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
