import { cn } from '@/utilities/ui'
import React from 'react'

export type SectionTone = 'white' | 'mist' | 'navy'

const toneClasses: Record<SectionTone, string> = {
  white: 'bg-white',
  mist: 'bg-mist',
  navy: 'bg-navy-gradient text-white',
}

/** A full-width page section with consistent vertical rhythm. */
export const Section: React.FC<{
  tone?: SectionTone | null
  className?: string
  containerClassName?: string
  children: React.ReactNode
  id?: string
}> = ({ tone = 'white', className, containerClassName, children, id }) => (
  <section className={cn('py-16 md:py-24', toneClasses[tone ?? 'white'], className)} id={id}>
    <div className={cn('container', containerClassName)}>{children}</div>
  </section>
)

/** Eyebrow + heading + intro, used at the top of most sections. */
export const SectionHeading: React.FC<{
  eyebrow?: string | null
  title?: string | null
  intro?: string | null
  align?: 'left' | 'center'
  tone?: SectionTone | null
  className?: string
  action?: React.ReactNode
}> = ({ eyebrow, title, intro, align = 'left', tone = 'white', className, action }) => {
  if (!eyebrow && !title && !intro) return null
  const dark = tone === 'navy'
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-6 md:mb-14',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className={cn('eyebrow', dark ? 'text-gold-400' : 'text-navy-600')}>{eyebrow}</p>}
        {title && (
          <h2
            className={cn(
              'mt-3 text-balance font-display text-3xl font-bold leading-[1.15] md:text-[2.6rem]',
              dark ? 'text-white' : 'text-navy-900',
            )}
          >
            {title}
          </h2>
        )}
        {intro && (
          <p className={cn('mt-4 text-lg leading-relaxed', dark ? 'text-white/75' : 'text-slate')}>{intro}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
