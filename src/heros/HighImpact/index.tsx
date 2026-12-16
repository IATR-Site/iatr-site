import React from 'react'

import type { Page } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import { HeroLinks, RoadLine } from '../HeroLinks'

/** Home page banner: navy gradient, big headline, photo card, gold road motif. */
export const HighImpactHero: React.FC<Page['hero']> = ({ eyebrow, links, media, richText }) => {
  return (
    <section className="bg-navy-gradient relative isolate overflow-hidden text-white">
      <div aria-hidden className="bg-grid-faint absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <RoadLine className="absolute -right-24 top-10 -z-10 hidden h-[115%] w-auto text-gold-500/20 lg:block" />

      <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="lg:col-span-6 xl:col-span-6">
          {eyebrow && (
            <p className="eyebrow inline-flex items-center gap-3 text-gold-400">
              <span aria-hidden className="h-0.5 w-8 rounded-full bg-gold-500" />
              {eyebrow}
            </p>
          )}
          {richText && (
            <RichText
              className="mt-6 [&_h1]:text-balance [&_h1]:font-display [&_h1]:text-[2.6rem] [&_h1]:font-extrabold [&_h1]:leading-[1.05] [&_h1]:tracking-tight [&_h1]:text-white md:[&_h1]:text-6xl xl:[&_h1]:text-[4.25rem] [&_p]:mt-6 [&_p]:max-w-xl [&_p]:text-lg [&_p]:leading-relaxed [&_p]:text-white/80 md:[&_p]:text-xl"
              data={richText}
              enableGutter={false}
              enableProse={false}
            />
          )}
          <HeroLinks className="mt-10" links={links} />
        </div>

        {media && typeof media === 'object' && (
          <div className="relative lg:col-span-6 xl:col-span-6">
            <div aria-hidden className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-br from-gold-500/40 via-transparent to-navy-600/40 blur-2xl" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-lift ring-1 ring-white/15">
              <Media
                fill
                imgClassName="object-cover"
                priority
                resource={media}
                size="(min-width: 1024px) 640px, 100vw"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/40 via-transparent" />
            </div>
          </div>
        )}
      </div>
      <div aria-hidden className="h-1.5 w-full bg-gradient-to-r from-gold-500 via-gold-400 to-ember-500" />
    </section>
  )
}
