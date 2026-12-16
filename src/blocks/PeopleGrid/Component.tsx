import React from 'react'

import type { CommitteesListBlock, Person, PeopleGridBlock } from '@/payload-types'

import { Media } from '@/components/Media'
import { Section, SectionHeading } from '@/components/Section'
import { getPayloadClient } from '@/utilities/queries'
import { cn } from '@/utilities/ui'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

export const PersonCard: React.FC<{ person: Person; dark?: boolean }> = ({ person, dark }) => (
  <article
    className={cn(
      'group flex h-full flex-col overflow-hidden rounded-2xl',
      dark ? 'border border-white/10 bg-white/[0.04]' : 'border border-line bg-white shadow-card',
    )}
  >
    <div className="relative aspect-[4/5] overflow-hidden bg-navy-100">
      {person.photo && typeof person.photo === 'object' ? (
        <Media
          fill
          imgClassName="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          resource={person.photo}
          size="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
        />
      ) : (
        <div className="bg-navy-gradient flex h-full items-center justify-center">
          <span className="font-display text-5xl font-bold text-white/85">{initials(person.name)}</span>
        </div>
      )}
    </div>
    <div className="flex flex-1 flex-col p-5">
      <h3 className={cn('font-display text-lg font-bold leading-snug', dark ? 'text-white' : 'text-navy-900')}>
        {person.name}
      </h3>
      {person.position && (
        <p className={cn('mt-1 text-sm font-semibold', dark ? 'text-gold-400' : 'text-navy-600')}>{person.position}</p>
      )}
      {person.organization && (
        <p className={cn('mt-1 text-sm leading-snug', dark ? 'text-white/65' : 'text-slate')}>{person.organization}</p>
      )}
      {person.linkedin && (
        <a
          className={cn(
            'mt-auto inline-flex pt-4 text-sm font-semibold underline decoration-gold-500 decoration-2 underline-offset-4',
            dark ? 'text-white' : 'text-navy-700',
          )}
          href={person.linkedin}
          rel="noopener noreferrer"
          target="_blank"
        >
          LinkedIn
        </a>
      )}
    </div>
  </article>
)

export const PeopleGridComponent = async ({ eyebrow, heading, intro, group, tone }: PeopleGridBlock) => {
  const payload = await getPayloadClient()
  const { docs: people } = await payload.find({
    collection: 'people',
    where: { groups: { contains: group } },
    sort: 'sortOrder',
    limit: 100,
    depth: 1,
    overrideAccess: false,
  })
  if (!people.length) return null
  return (
    <Section tone={tone}>
      <SectionHeading eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {people.map((person) => (
          <li key={person.id}>
            <PersonCard dark={tone === 'navy'} person={person} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

export const CommitteesListComponent = async ({ eyebrow, heading, intro, tone }: CommitteesListBlock) => {
  const payload = await getPayloadClient()
  const { docs: committees } = await payload.find({
    collection: 'committees',
    sort: 'name',
    limit: 50,
    depth: 1,
    overrideAccess: false,
  })
  if (!committees.length) return null
  const dark = tone === 'navy'
  return (
    <Section tone={tone}>
      <SectionHeading eyebrow={eyebrow} intro={intro} title={heading} tone={tone} />
      <ul className="grid gap-5 md:grid-cols-2">
        {committees.map((committee) => {
          const chairs = (committee.chairs ?? []).filter((c): c is Person => typeof c === 'object')
          return (
            <li
              className={cn(
                'flex flex-col rounded-2xl p-7',
                dark ? 'border border-white/10 bg-white/[0.04]' : 'border border-line bg-white shadow-card',
              )}
              key={committee.id}
            >
              <h3 className={cn('font-display text-xl font-bold', dark ? 'text-white' : 'text-navy-900')}>
                {committee.name}
              </h3>
              {committee.description && (
                <p className={cn('mt-3 leading-relaxed', dark ? 'text-white/70' : 'text-slate')}>
                  {committee.description}
                </p>
              )}
              {chairs.length > 0 && (
                <p className={cn('mt-auto pt-5 text-sm', dark ? 'text-white/70' : 'text-slate')}>
                  <span className={cn('eyebrow mr-2', dark ? 'text-gold-400' : 'text-navy-600')}>
                    {chairs.length > 1 ? 'Chairs' : 'Chair'}
                  </span>
                  {chairs.map((c) => [c.name, c.organization].filter(Boolean).join(', ')).join('; ')}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
