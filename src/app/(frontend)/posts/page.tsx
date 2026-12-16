import type { Metadata } from 'next/types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import PageClient from './page.client'
import { POSTS_PER_PAGE, PostsListing } from './PostsListing'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function Page() {
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: POSTS_PER_PAGE,
    overrideAccess: false,
    sort: '-publishedAt',
  })

  return (
    <>
      <PageClient />
      <PostsListing page={posts.page ?? 1} posts={posts.docs} totalPages={posts.totalPages} />
    </>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Press & News',
    description: 'Press releases, statements and news from IATR.',
  }
}
