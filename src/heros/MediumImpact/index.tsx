import React from 'react'

import type { Page } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import { HeroLinks, RoadLine } from '../HeroLinks'

/** Inner page header: navy band with title/intro on the left and a photo on the right. */
export const MediumImpactHero: React.FC<Page['hero']> = ({ eyebrow, links, media, richText }) => {
  return (
    <section className="bg-navy-gradient relative isolate overflow-hidden text-white">
      <RoadLine className="absolute -right-32 -top-24 -z-10 h-[150%] w-auto text-gold-500/15" />
      <div className="container grid items-center gap-10 py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {eyebrow && <p className="eyebrow text-gold-400">{eyebrow}</p>}
          {richText && (
            <RichText
              className="mt-4 [&_h1]:text-balance [&_h1]:font-display [&_h1]:text-4xl [&_h1]:font-extrabold [&_h1]:leading-[1.1] [&_h1]:tracking-tight [&_h1]:text-white md:[&_h1]:text-5xl [&_p]:mt-5 [&_p]:max-w-2xl [&_p]:text-lg [&_p]:leading-relaxed [&_p]:text-white/80"
              data={richText}
              enableGutter={false}
              enableProse={false}
            />
          )}
          <HeroLinks className="mt-8" links={links} />
        </div>
        {media && typeof media === 'object' && (
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lift ring-1 ring-white/15">
              <Media fill imgClassName="object-cover" priority resource={media} size="(min-width: 1024px) 480px, 100vw" />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
