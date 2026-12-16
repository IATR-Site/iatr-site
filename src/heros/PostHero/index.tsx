import React from 'react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { formatAuthors } from '@/utilities/formatAuthors'
import { formatDateRange } from '@/utilities/formatDates'

export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { categories, heroImage, populatedAuthors, publishedAt, title } = post

  const category = categories?.find((c) => typeof c === 'object' && c !== null)
  const authors = populatedAuthors?.length ? formatAuthors(populatedAuthors) : ''

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Press & News', href: '/posts' }]}
        eyebrow={typeof category === 'object' && category ? category.title : 'News'}
        title={title}
      >
        {(publishedAt || authors) && (
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-white/75">
            {publishedAt && <time dateTime={publishedAt}>{formatDateRange(publishedAt)}</time>}
            {authors && <span>By {authors}</span>}
          </p>
        )}
      </PageHeader>
      {heroImage && typeof heroImage === 'object' && (
        <div className="container mt-10">
          <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-3xl shadow-lift">
            <Media fill imgClassName="object-cover" priority resource={heroImage} size="(min-width: 1024px) 1024px, 100vw" />
          </div>
        </div>
      )}
    </>
  )
}
