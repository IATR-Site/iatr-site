import type { GlobalConfig } from 'payload'

import { revalidatePath } from 'next/cache'

/** Organization-wide info that appears in the header/footer and contact page. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Settings',
    description: 'Contact details, social links and the site-wide announcement bar.',
  },
  fields: [
    {
      name: 'announcement',
      label: 'Announcement bar',
      type: 'group',
      admin: { description: 'Optional banner across the top of every page, e.g. conference registration.' },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        {
          type: 'row',
          fields: [
            { name: 'text', type: 'text', admin: { condition: (_, s) => s?.enabled } },
            { name: 'linkLabel', type: 'text', admin: { condition: (_, s) => s?.enabled } },
            { name: 'linkUrl', type: 'text', admin: { condition: (_, s) => s?.enabled } },
          ],
        },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        {
          name: 'mailingAddress',
          type: 'textarea',
          defaultValue: '348 West 57th Street, Suite 148\nNew York, NY 10019-3702',
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'linkedin', type: 'text', defaultValue: 'https://www.linkedin.com/company/iatr/' },
        { name: 'youtube', type: 'text', defaultValue: 'https://www.youtube.com/@theiatr273/videos' },
        { name: 'facebook', type: 'text', defaultValue: 'https://www.facebook.com/TheIATR' },
        { name: 'x', label: 'X / Twitter', type: 'text', defaultValue: 'https://twitter.com/iatrglobal' },
      ],
    },
    {
      name: 'newsletterSignupUrl',
      label: 'Newsletter signup link (Constant Contact)',
      type: 'text',
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) revalidatePath('/', 'layout')
        return doc
      },
    ],
  },
}
