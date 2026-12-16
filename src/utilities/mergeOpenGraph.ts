import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'IATR brings together the regulators of taxis, ride-hail, paratransit, micromobility, autonomous vehicles and emerging mobility.',
  images: [
    {
      url: `${getServerSideURL()}/brand/og-default.jpg`,
      width: 1200,
      height: 630,
    },
  ],
  siteName: 'International Association of Transportation Regulators',
  title: 'International Association of Transportation Regulators',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
