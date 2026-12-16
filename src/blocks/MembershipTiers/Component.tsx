import { ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { MembershipTiersBlock as MembershipTiersBlockProps } from '@/payload-types'

import { Section, SectionHeading } from '@/components/Section'
import { getPayloadClient } from '@/utilities/queries'
import { cn } from '@/utilities/ui'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const MembershipTiersComponent = async ({
  eyebrow,
  heading,
  intro,
  benefits,
  cta,
  note,
  tone,
}: MembershipTiersBlockProps) => {
  const payload = await getPayloadClient()
  const { docs: tiers } = await payload.find({
    collection: 'membership-tiers',
    where: { isActive: { equals: true } },
    sort: 'sortOrder',
    limit: 6,
    overrideAccess: false,
  })
  if (!tiers.length) return null

  const dark = tone === 'navy'
  const ctaHref = cta?.url || '/membership'
  const ctaLabel = cta?.label || 'Become a member'

  return (
    <Section tone={tone}>
      <SectionHeading align="center" eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <div
        className={cn(
          'mx-auto grid gap-5',
          tiers.length === 1 ? 'max-w-xl' : tiers.length === 2 ? 'max-w-5xl md:grid-cols-2' : 'lg:grid-cols-3',
        )}
      >
        {tiers.map((tier, i) => {
          const featured = i === 0
          return (
            <article
              className={cn(
                'relative flex flex-col rounded-3xl p-8 md:p-10',
                featured
                  ? 'bg-white text-ink shadow-lift ring-2 ring-gold-500'
                  : dark
                    ? 'border border-white/15 bg-white/[0.05] text-white'
                    : 'border border-line bg-white text-ink shadow-card',
              )}
              key={tier.id}
            >
              <h3 className={cn('font-display text-2xl font-bold', featured || !dark ? 'text-navy-900' : 'text-white')}>
                {tier.name}
              </h3>
              {tier.description && (
                <p className={cn('mt-2 leading-relaxed', featured || !dark ? 'text-slate' : 'text-white/70')}>
                  {tier.description}
                </p>
              )}
              <p className="mt-8 flex items-baseline gap-2">
                <span
                  className={cn(
                    'font-display text-5xl font-extrabold tracking-tight',
                    featured || !dark ? 'text-navy-900' : 'text-white',
                  )}
                >
                  {usd.format(tier.annualDues)}
                </span>
                <span className={cn('font-semibold', featured || !dark ? 'text-slate' : 'text-white/60')}>/ year</span>
              </p>

              {!!benefits?.length && (
                <ul className="mt-8 space-y-3">
                  {benefits.map((b, j) => (
                    <li className="flex gap-3" key={b.id ?? j}>
                      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      <span className={featured || !dark ? 'text-ink' : 'text-white/85'}>{b.text}</span>
                    </li>
                  ))}
                </ul>
              )}

              <Link
                className={cn(
                  'mt-10 inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 font-display font-bold transition-colors',
                  featured ? 'bg-gold-500 text-navy-950 hover:bg-gold-400' : dark ? 'bg-white text-navy-900 hover:bg-navy-50' : 'bg-navy-900 text-white hover:bg-navy-800',
                )}
                href={ctaHref}
              >
                {ctaLabel}
                <ArrowRight className="size-4" />
              </Link>
            </article>
          )
        })}
      </div>
      {note && (
        <p className={cn('mx-auto mt-8 max-w-2xl text-center text-sm', dark ? 'text-white/65' : 'text-slate')}>
          {note}
        </p>
      )}
    </Section>
  )
}
