import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { Logo } from '@/components/Logo/Logo'
import { SocialLinks } from '@/components/SocialLinks'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { isExternal, linkHref } from '@/utilities/linkHref'

export async function Footer() {
  const [footer, settings] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getCachedGlobal('site-settings', 0)(),
  ])

  const columns = footer?.columns ?? []
  const contact = settings?.contact
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto overflow-hidden bg-navy-950 text-white/75">
      {/* Gold road line echoing the logo */}
      <div aria-hidden className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-400 to-ember-500" />

      {settings?.newsletterSignupUrl && (
        <div className="border-b border-white/10">
          <div className="container flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
            <div>
              <p className="eyebrow text-gold-400">Stay informed</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
                Get IATR news, reports and event updates.
              </h2>
            </div>
            <a
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-gold-500 px-6 font-display font-bold text-navy-950 transition-colors hover:bg-gold-400"
              href={settings.newsletterSignupUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Subscribe to the newsletter
              <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
      )}

      <div className="container grid gap-12 py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link aria-label="IATR home" className="inline-block" href="/">
            <Logo className="h-16" variant="onDark" />
          </Link>
          {footer?.blurb && <p className="mt-5 max-w-sm leading-relaxed">{footer.blurb}</p>}
          <SocialLinks className="-ml-2 mt-6 text-white" iconClassName="size-[17px]" social={settings?.social} />
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
          {columns.map((column, i) => (
            <div key={column.id ?? i}>
              <h3 className="eyebrow text-gold-400">{column.heading}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links?.map(({ link, id }) => {
                  const href = linkHref(link)
                  if (!href) return null
                  const external = isExternal(href) || link.newTab
                  return (
                    <li key={id}>
                      <Link
                        className="transition-colors hover:text-white"
                        href={href}
                        {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}

          {(contact?.mailingAddress || contact?.email || contact?.phone) && (
            <div>
              <h3 className="eyebrow text-gold-400">Contact</h3>
              <ul className="mt-4 space-y-3 text-[0.95rem]">
                {contact?.mailingAddress && (
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" />
                    <span className="whitespace-pre-line">{contact.mailingAddress}</span>
                  </li>
                )}
                {contact?.email && (
                  <li className="flex gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" />
                    <a className="break-all hover:text-white" href={`mailto:${contact.email}`}>
                      {contact.email}
                    </a>
                  </li>
                )}
                {contact?.phone && (
                  <li className="flex gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" />
                    <a className="hover:text-white" href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>
                      {contact.phone}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-2 py-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© {year} International Association of Transportation Regulators. All rights reserved.</p>
          <Link className="hover:text-white" href="/contact">
            Contact IATR
          </Link>
        </div>
      </div>
    </footer>
  )
}
