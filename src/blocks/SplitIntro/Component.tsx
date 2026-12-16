import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { SplitIntroBlock as SplitIntroBlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { Section } from '@/components/Section'
import { cn } from '@/utilities/ui'

export const SplitIntroBlock: React.FC<SplitIntroBlockProps> = ({ eyebrow, heading, body, cta, tone }) => {
  const dark = tone === 'navy'
  return (
    <Section tone={tone}>
      <div
        className={cn(
          'rounded-3xl p-8 md:p-12 lg:p-14',
          dark ? 'border border-white/10 bg-white/[0.03]' : 'border border-line bg-white shadow-card',
        )}
      >
        {eyebrow && (
          <div className={cn('mb-8 border-b pb-5', dark ? 'border-white/10' : 'border-line')}>
            <p className={cn('eyebrow', dark ? 'text-gold-400' : 'text-navy-600')}>{eyebrow}</p>
          </div>
        )}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <h2
            className={cn(
              'text-balance font-display text-3xl font-bold leading-[1.15] md:text-[2.4rem] lg:col-span-6',
              dark ? 'text-white' : 'text-navy-900',
            )}
          >
            {heading}
          </h2>
          <div className={cn('lg:col-span-6 lg:border-l lg:pl-12', dark ? 'lg:border-white/10' : 'lg:border-line')}>
            {body && (
              <RichText
                className={cn('prose-lg', dark && 'prose-invert')}
                data={body}
                enableGutter={false}
              />
            )}
            {cta?.label && cta.url && (
              <Link
                className={cn(
                  'mt-8 inline-flex items-center gap-2 font-display font-bold',
                  dark ? 'text-gold-400' : 'text-navy-700 hover:text-navy-900',
                )}
                href={cta.url}
              >
                {cta.label}
                <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </Section>
  )
}
