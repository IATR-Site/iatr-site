import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  // The root layout's title template already appends " | IATR".
  const siteName = 'International Association of Transportation Regulators (IATR)'
  const isHome = doc?.slug === 'home'
  const pageTitle = doc?.meta?.title || doc?.title
  const ogTitle = isHome || !pageTitle ? siteName : `${pageTitle} | IATR`
  const isPost = Boolean(doc && 'content' in doc)
  const path = !doc?.slug || isHome ? '/' : `${isPost ? '/posts' : ''}/${doc.slug}`

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title: ogTitle,
      url: path,
    }),
    title: isHome || !pageTitle ? { absolute: siteName } : pageTitle,
  }
}
