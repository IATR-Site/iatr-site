import React from 'react'

import type { Page } from '@/payload-types'

import RichText from '@/components/RichText'

import { HeroLinks } from '../HeroLinks'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      richText?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

/** Simple page header on light grey, with the gold rule under the title. */
export const LowImpactHero: React.FC<LowImpactHeroType> = (props) => {
  const { children, richText } = props
  const eyebrow = 'eyebrow' in props ? props.eyebrow : null
  const links = 'links' in props ? props.links : null
  return (
    <section className="border-b border-line bg-mist">
      <div className="container py-12 md:py-16">
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow text-navy-600">{eyebrow}</p>}
          {children ||
            (richText && (
              <RichText
                className="mt-3 [&_h1]:text-balance [&_h1]:font-display [&_h1]:text-4xl [&_h1]:font-extrabold [&_h1]:leading-[1.1] [&_h1]:tracking-tight [&_h1]:text-navy-900 md:[&_h1]:text-5xl [&_p]:mt-4 [&_p]:text-lg [&_p]:leading-relaxed [&_p]:text-slate"
                data={richText}
                enableGutter={false}
                enableProse={false}
              />
            ))}
          <span className="gold-rule mt-6" />
          <HeroLinks className="mt-8" links={links} onDark={false} />
        </div>
      </div>
    </section>
  )
}
