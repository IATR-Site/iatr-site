'use client'

import { ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'
import React, { useId, useState } from 'react'

import { cn } from '@/utilities/ui'

export type UpdatesTab = {
  key: string
  label: string
  href: string
  more: string
  cards: React.ReactNode[]
}

export const UpdatesTabs: React.FC<{ tabs: UpdatesTab[]; dark?: boolean }> = ({ tabs, dark }) => {
  const [active, setActive] = useState(tabs[0]?.key)
  const baseId = useId()
  const current = tabs.find((t) => t.key === active) ?? tabs[0]

  return (
    <div>
      {tabs.length > 1 && (
        <div aria-label="Content type" className="mb-8 flex flex-wrap gap-2" role="tablist">
          {tabs.map((tab) => {
            const selected = tab.key === current?.key
            return (
              <button
                aria-controls={`${baseId}-${tab.key}`}
                aria-selected={selected}
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-lg px-5 font-display text-sm font-bold uppercase tracking-[0.08em] transition-colors',
                  selected
                    ? 'bg-navy-900 text-white'
                    : dark
                      ? 'bg-white/10 text-white hover:bg-white/15'
                      : 'bg-navy-50 text-navy-800 hover:bg-navy-100',
                )}
                id={`${baseId}-tab-${tab.key}`}
                key={tab.key}
                onClick={() => setActive(tab.key)}
                role="tab"
                type="button"
              >
                {selected && <Check className="size-4" />}
                {tab.label}
              </button>
            )
          })}
        </div>
      )}
      {current && (
        <div aria-labelledby={`${baseId}-tab-${current.key}`} id={`${baseId}-${current.key}`} role="tabpanel">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{current.cards}</div>
          <Link
            className={cn(
              'mt-8 inline-flex items-center gap-2 font-display font-bold',
              dark ? 'text-gold-400' : 'text-navy-700 hover:text-navy-900',
            )}
            href={current.href}
          >
            {current.more}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
