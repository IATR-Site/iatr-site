import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { FeatureGridBlock as FeatureGridBlockProps } from '@/payload-types'

import { IconByName } from '@/components/IconByName'
import { Section, SectionHeading } from '@/components/Section'
import { cn } from '@/utilities/ui'

const columnClasses = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
} as const

export const FeatureGridBlock: React.FC<FeatureGridBlockProps> = ({
  eyebrow,
  heading,
  intro,
  items,
  style,
  columns,
  tone,
  cta,
}) => {
  const dark = tone === 'navy'
  const tiles = style === 'tiles'

  return (
    <Section tone={tone}>
      <SectionHeading eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <ul className={cn('grid gap-4 md:gap-5', columnClasses[columns ?? '3'], tiles && 'grid-cols-2')}>
        {items?.map((item, i) => {
          const href = item.link?.url
          const card = (
            <div
              className={cn(
                'group flex h-full rounded-2xl transition-all duration-200',
                tiles ? 'items-center gap-4 p-5' : 'flex-col p-7 md:p-8',
                dark
                  ? 'border border-white/10 bg-white/[0.04] hover:border-gold-500/50 hover:bg-white/[0.07]'
                  : 'border border-line bg-white shadow-card hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-lift',
              )}
            >
              {item.icon && (
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-xl',
                    tiles ? 'size-11' : 'mb-6 size-12',
                    dark ? 'bg-gold-500/15 text-gold-400' : 'bg-navy-50 text-navy-700 group-hover:bg-gold-500 group-hover:text-navy-950',
                  )}
                >
                  <IconByName className={tiles ? 'size-5' : 'size-6'} name={item.icon} />
                </span>
              )}
              <div className="flex flex-1 flex-col">
                <h3
                  className={cn(
                    'font-display font-bold leading-snug',
                    tiles ? 'text-[0.95rem]' : 'text-xl',
                    dark ? 'text-white' : 'text-navy-900',
                  )}
                >
                  {item.title}
                </h3>
                {item.text && !tiles && (
                  <p className={cn('mt-3 leading-relaxed', dark ? 'text-white/70' : 'text-slate')}>{item.text}</p>
                )}
                {href && !tiles && (
                  <span
                    className={cn(
                      'mt-auto inline-flex items-center gap-1.5 pt-6 font-display text-sm font-bold',
                      dark ? 'text-gold-400' : 'text-navy-700',
                    )}
                  >
                    {item.link?.label || 'Learn more'}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </div>
            </div>
          )
          return (
            <li key={item.id ?? i}>
              {href ? (
                <Link className="block h-full rounded-2xl" href={href}>
                  {card}
                </Link>
              ) : (
                card
              )}
            </li>
          )
        })}
      </ul>
      {cta?.label && cta.url && (
        <div className="mt-10">
          <Link
            className={cn(
              'inline-flex h-12 items-center gap-2 rounded-lg px-6 font-display font-bold transition-colors',
              dark ? 'bg-gold-500 text-navy-950 hover:bg-gold-400' : 'bg-navy-900 text-white hover:bg-navy-800',
            )}
            href={cta.url}
          >
            {cta.label}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </Section>
  )
}
