import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { RoadLine } from '@/heros/HeroLinks'

/** Navy header band for listing and detail pages generated from collections. */
export const PageHeader: React.FC<{
  eyebrow?: string
  title: string
  intro?: string | null
  breadcrumbs?: { label: string; href: string }[]
  children?: React.ReactNode
}> = ({ eyebrow, title, intro, breadcrumbs, children }) => (
  <section className="bg-navy-gradient relative isolate overflow-hidden text-white">
    <RoadLine className="absolute -right-32 -top-24 -z-10 h-[150%] w-auto text-gold-500/15" />
    <div className="container py-12 md:py-16">
      {breadcrumbs?.length ? (
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            <li>
              <Link className="hover:text-white" href="/">
                Home
              </Link>
            </li>
            {breadcrumbs.map((crumb) => (
              <li className="flex items-center gap-1.5" key={crumb.href}>
                <ChevronRight aria-hidden className="size-3.5" />
                <Link className="hover:text-white" href={crumb.href}>
                  {crumb.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {eyebrow && <p className="eyebrow text-gold-400">{eyebrow}</p>}
      <h1 className="mt-3 max-w-4xl text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
        {title}
      </h1>
      {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p>}
      {children}
    </div>
    <div aria-hidden className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-400 to-ember-500" />
  </section>
)

/** Friendly empty state for lists with nothing in them yet. */
export const EmptyState: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-2xl border border-dashed border-navy-200 bg-mist px-8 py-14 text-center">
    <p className="font-display text-xl font-bold text-navy-900">{title}</p>
    {children && <div className="mx-auto mt-2 max-w-md text-slate">{children}</div>}
  </div>
)
