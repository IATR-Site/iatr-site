import React from 'react'

import type { Post } from '@/payload-types'

import { PostCard } from '@/components/Cards'
import { EmptyState, PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'

export const POSTS_PER_PAGE = 12

export const PostsListing: React.FC<{ posts: Post[]; page: number; totalPages: number }> = ({
  posts,
  page,
  totalPages,
}) => (
  <>
    <PageHeader
      eyebrow="Newsroom"
      intro="Press releases, statements and news from the International Association of Transportation Regulators."
      title="Press & News"
    />
    <section className="container py-14 md:py-20">
      {posts.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No news yet">Press releases and announcements will appear here.</EmptyState>
      )}
      {totalPages > 1 && (
        <div className="mt-12">
          <Pagination page={page} totalPages={totalPages} />
        </div>
      )}
    </section>
  </>
)
