const SITE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://example.com')

// Until launch, ask search engines not to index the preview site (it would compete with
// iatr.global). Set ALLOW_INDEXING=true in Vercel when the real domain points here.
const allowIndexing = process.env.ALLOW_INDEXING === 'true'

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: ['/posts-sitemap.xml', '/pages-sitemap.xml', '/*', '/posts/*'],
  robotsTxtOptions: {
    policies: allowIndexing
      ? [{ userAgent: '*', disallow: '/admin/*' }]
      : [{ userAgent: '*', disallow: '/' }],
    additionalSitemaps: allowIndexing
      ? [`${SITE_URL}/pages-sitemap.xml`, `${SITE_URL}/posts-sitemap.xml`]
      : [],
  },
}
