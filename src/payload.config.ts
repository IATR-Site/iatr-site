import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Committees } from './collections/Committees'
import { Documents } from './collections/Documents'
import { Events } from './collections/Events'
import { Members } from './collections/Members'
import { MembershipTiers } from './collections/MembershipTiers'
import { People } from './collections/People'
import { Reports } from './collections/Reports'
import { ScholarshipApplications } from './collections/ScholarshipApplications'
import { Videos } from './collections/Videos'
import { SiteSettings } from './globals/SiteSettings'
import { s3Storage } from '@payloadcms/storage-s3'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    meta: {
      titleSuffix: ' | IATR Admin',
    },
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Schema changes sync automatically in dev ONLY when the database is on this
    // machine (Docker). A shared database such as Supabase changes only through
    // migrations in src/migrations (see README "Changing the content model");
    // pushing to it would make `payload migrate` on deploy stop at a prompt.
    push: /@(localhost|127\.0\.0\.1)(:|\/)/.test(process.env.DATABASE_URL || ''),
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  // Order here = order in the admin sidebar within each group
  collections: [
    // Content
    Pages,
    Reports,
    Events,
    Posts,
    Videos,
    // Organization
    People,
    Committees,
    // Membership
    Members,
    MembershipTiers,
    // Submissions
    ScholarshipApplications,
    // Files
    Media,
    Documents,
    // Settings
    Categories,
    Users,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [SiteSettings, Header, Footer],
  plugins: [
    ...plugins,
    // Uploads go to Supabase Storage (S3-compatible) when configured, because
    // Vercel's filesystem is temporary. Without these env vars, files are saved
    // locally under /public, which is fine for local development.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Keep the storage fields (e.g. `prefix`) in the schema even when storage is off locally,
      // so migrations generated on a laptop match the production database.
      alwaysInsertFields: true,
      collections: {
        media: { prefix: 'media' },
        documents: { prefix: 'documents' },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
