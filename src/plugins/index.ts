import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { importExportPlugin } from '@payloadcms/plugin-import-export'
import type { CollectionConfig, Field } from 'payload'

import { isAdmin } from '@/access/roles'
import { resolveTierNamesOnImport } from '@/collections/Members'
import { Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

/** Export straight to a download; don't keep a saved copy of the file. */
const inMemoryExport = { disableJobsQueue: true, disableSave: true } as const

/** Keep export/import files out of the local disk (read-only on Vercel anyway). */
const withoutFileStorage = (collection: CollectionConfig): CollectionConfig => ({
  ...collection,
  upload: {
    ...(typeof collection.upload === 'object' ? collection.upload : {}),
    disableLocalStorage: true,
  },
})

/**
 * The Export panel's Limit normally copies the list's page size (e.g. 10), so
 * staff could download only the first page without noticing. Drop that pre-fill
 * so Limit starts empty, which means "every record".
 */
const exportEverythingByDefault = (fields: Field[]): Field[] =>
  fields.map((field) => {
    if ('fields' in field && Array.isArray(field.fields)) {
      return { ...field, fields: exportEverythingByDefault(field.fields) } as Field
    }
    if ('name' in field && field.name === 'limit') {
      const { components: _prefillFromList, ...admin } = field.admin ?? {}
      return {
        ...field,
        admin: { ...admin, description: 'Leave blank to export every record.' },
      } as Field
    }
    return field
  })

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title
    ? `${doc.title} | International Association of Transportation Regulators`
    : 'International Association of Transportation Regulators'
}

const generateURL: GenerateURL<Post | Page> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      admin: { group: 'Settings' },
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      admin: {
        group: 'Submissions',
        description:
          'Simple forms you can build yourself (Contact, Hackathon sign-up, etc.) and place on any page with the Form block.',
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      admin: {
        group: 'Submissions',
        description: 'Entries from forms built under "Forms". Use the export option to download a spreadsheet.',
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      admin: { group: 'Settings' },
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
  // Adds Export (CSV/JSON download) and Import to the ⋯ menu of these admin lists.
  // Runs immediately instead of on a background job queue (this site has no job
  // runner), and files are processed in memory, never written to disk or to the
  // public uploads bucket, because member lists contain personal data.
  importExportPlugin({
    collections: [
      {
        slug: 'members',
        export: inMemoryExport,
        import: { disableJobsQueue: true, hooks: { before: resolveTierNamesOnImport } },
      },
      { slug: 'form-submissions', export: inMemoryExport, import: false },
      { slug: 'scholarship-applications', export: inMemoryExport, import: false },
    ],
    overrideExportCollection: ({ collection }) => ({
      ...withoutFileStorage(collection),
      fields: exportEverythingByDefault(collection.fields),
    }),
    overrideImportCollection: ({ collection }) => ({
      ...withoutFileStorage(collection),
      // Bulk imports can overwrite many records at once, so only Admins can run them.
      access: { ...collection.access, create: isAdmin },
    }),
  }),
]
