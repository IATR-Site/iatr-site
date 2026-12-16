import type { Metadata, Viewport } from 'next'

import { cn } from '@/utilities/ui'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['500', '600', '700', '800'],
  display: 'swap',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(inter.variable, jakarta.variable)} data-theme="light" lang="en">
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <Header />
          <main className="flex flex-1 flex-col" id="main">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: {
    default: 'International Association of Transportation Regulators (IATR)',
    template: '%s | IATR',
  },
  description:
    'IATR brings together the regulators of taxis, ride-hail, paratransit, micromobility, autonomous vehicles and emerging mobility to share knowledge and shape fair, safe transportation.',
  icons: {
    icon: [{ url: '/brand/favicon-48.png', sizes: '48x48', type: 'image/png' }],
    apple: '/brand/apple-touch-icon.png',
  },
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
  // Keep the pre-launch preview out of search results (see next-sitemap.config.cjs).
  ...(process.env.ALLOW_INDEXING === 'true' ? {} : { robots: { index: false, follow: false } }),
}

export const viewport: Viewport = {
  themeColor: '#0a2550',
}
