'use client'

import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useId, useRef, useState } from 'react'

import type { Header, SiteSetting } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { SocialLinks } from '@/components/SocialLinks'
import { isExternal, linkHref, type LinkData } from '@/utilities/linkHref'
import { cn } from '@/utilities/ui'

type NavItem = NonNullable<Header['navItems']>[number]

const SmartLink: React.FC<{
  link?: LinkData | null
  className?: string
  children?: React.ReactNode
  onClick?: () => void
}> = ({ link, className, children, onClick }) => {
  const href = linkHref(link)
  if (!href) return null
  const external = isExternal(href) || link?.newTab
  return (
    <Link
      className={className}
      href={href}
      onClick={onClick}
      {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      {children ?? link?.label}
    </Link>
  )
}

/** Is `href` the current page or a parent of it? */
const isActive = (pathname: string, href: string | null) =>
  Boolean(href && href !== '/' && (pathname === href || pathname.startsWith(`${href}/`)))

const DesktopItem: React.FC<{ item: NavItem; pathname: string }> = ({ item, pathname }) => {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const children = item.children?.filter((child) => linkHref(child.link)) ?? []
  const href = linkHref(item.link)
  const active = isActive(pathname, href) || children.some((c) => isActive(pathname, linkHref(c.link)))

  const triggerClass = cn(
    'relative inline-flex h-20 items-center gap-1 px-3 font-display text-[0.95rem] font-semibold text-navy-900 transition-colors hover:text-navy-600',
    "after:absolute after:inset-x-3 after:bottom-5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold-500 after:transition-transform after:content-['']",
    (active || open) && 'after:scale-x-100',
  )

  if (!children.length) {
    return (
      <SmartLink className={triggerClass} link={item.link}>
        {item.link.label}
      </SmartLink>
    )
  }

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      <button
        aria-controls={panelId}
        aria-expanded={open}
        className={triggerClass}
        // Hover already opened it for mouse users, so a click shouldn't close it again.
        // Keyboard activation (detail === 0) toggles; leaving or clicking elsewhere closes.
        onClick={(e) => (e.detail === 0 ? setOpen((v) => !v) : show())}
        type="button"
      >
        {item.link.label}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>
      <div
        className={cn(
          'absolute left-1/2 top-full z-40 w-[22rem] -translate-x-1/2 pt-1 transition duration-150',
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0',
        )}
        id={panelId}
      >
        <div className="overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-lift">
          <ul>
            {children.map((child, i) => (
              <li key={child.id ?? i}>
                <SmartLink
                  className="group flex items-start gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-navy-50"
                  link={child.link}
                  onClick={() => setOpen(false)}
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                  <span>
                    <span className="block font-display font-semibold text-navy-900 group-hover:text-navy-700">
                      {child.link.label}
                    </span>
                    {child.description && (
                      <span className="mt-0.5 block text-sm leading-snug text-slate">
                        {child.description}
                      </span>
                    )}
                  </span>
                </SmartLink>
              </li>
            ))}
          </ul>
          {href && (
            <SmartLink
              className="mt-1 flex items-center justify-between rounded-xl bg-mist px-4 py-3 text-sm font-semibold text-navy-800 hover:bg-navy-100"
              link={item.link}
              onClick={() => setOpen(false)}
            >
              <span>Overview: {item.link.label}</span>
              <ArrowRight className="size-4" />
            </SmartLink>
          )}
        </div>
      </div>
    </div>
  )
}

const MobileItem: React.FC<{ item: NavItem; onNavigate: () => void }> = ({ item, onNavigate }) => {
  const [open, setOpen] = useState(false)
  const children = item.children?.filter((child) => linkHref(child.link)) ?? []

  if (!children.length) {
    return (
      <SmartLink
        className="flex items-center justify-between border-b border-line py-4 font-display text-lg font-semibold text-navy-900"
        link={item.link}
        onClick={onNavigate}
      />
    )
  }

  return (
    <div className="border-b border-line">
      <button
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 font-display text-lg font-semibold text-navy-900"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        {item.link.label}
        <ChevronDown className={cn('size-5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="pb-3">
          {linkHref(item.link) && (
            <li>
              <SmartLink
                className="block rounded-lg px-3 py-2.5 font-semibold text-navy-700"
                link={item.link}
                onClick={onNavigate}
              >
                Overview
              </SmartLink>
            </li>
          )}
          {children.map((child, i) => (
            <li key={child.id ?? i}>
              <SmartLink
                className="block rounded-lg px-3 py-2.5 text-slate hover:bg-navy-50 hover:text-navy-900"
                link={child.link}
                onClick={onNavigate}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export const HeaderClient: React.FC<{ header: Header; settings: SiteSetting }> = ({ header, settings }) => {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navItems = header?.navItems ?? []
  const cta = header?.cta?.label && header?.cta?.url ? header.cta : null
  const announcement = settings?.announcement?.enabled && settings.announcement.text ? settings.announcement : null

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu after navigating.
  useEffect(() => setMobileOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <>
      <a
        className="sr-only z-[60] rounded-md bg-gold-500 px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main"
      >
        Skip to content
      </a>

      {announcement && (
        <div className="bg-gold-500 text-navy-950">
          <div className="container flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-sm font-medium">
            <span>{announcement.text}</span>
            {announcement.linkUrl && (
              <Link className="inline-flex items-center gap-1 font-semibold underline underline-offset-2" href={announcement.linkUrl}>
                {announcement.linkLabel || 'Learn more'}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Utility strip */}
      <div className="hidden bg-navy-950 text-white/80 md:block">
        <div className="container flex h-10 items-center justify-between text-[0.8rem]">
          <p className="font-medium tracking-wide">Multimodal mobility innovation for all</p>
          <div className="flex items-center gap-5">
            {header?.utilityLinks?.map(({ link, id }) => (
              <SmartLink className="font-medium hover:text-gold-400" key={id} link={link} />
            ))}
            <SocialLinks className="-mr-2 border-l border-white/15 pl-3" social={settings?.social} />
          </div>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 transition-shadow',
          scrolled ? 'border-line shadow-[0_8px_30px_-18px_rgb(10_37_80_/_0.45)]' : 'border-transparent',
        )}
      >
        <div className="container flex h-20 items-center justify-between gap-6">
          <Link aria-label="IATR home" className="shrink-0" href="/">
            <Logo className="h-12 md:h-[3.4rem]" priority />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-center lg:flex">
            {navItems.map((item, i) => (
              <DesktopItem item={item} key={item.id ?? i} pathname={pathname} />
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              aria-label="Search the site"
              className="inline-flex size-11 items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-navy-50"
              href="/search"
            >
              <Search className="size-5" />
            </Link>
            {cta && (
              <Link
                className="hidden h-11 items-center gap-2 rounded-lg bg-gold-500 px-5 font-display text-sm font-bold text-navy-950 shadow-sm transition-colors hover:bg-gold-400 sm:inline-flex"
                href={cta.url!}
              >
                {cta.label}
                <ArrowRight className="size-4" />
              </Link>
            )}
            <button
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex size-11 items-center justify-center rounded-full text-navy-900 hover:bg-navy-50 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              type="button"
            >
              {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu. Positioned under the header (not `fixed`): the header's backdrop blur
            makes it the containing block for fixed children, which would collapse the panel. */}
        {mobileOpen && (
          <div className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-white lg:hidden">
            <nav aria-label="Main" className="container pb-10 pt-2">
              {navItems.map((item, i) => (
                <MobileItem item={item} key={item.id ?? i} onNavigate={() => setMobileOpen(false)} />
              ))}
              {cta && (
                <Link
                  className="mt-6 flex h-12 items-center justify-center gap-2 rounded-lg bg-gold-500 font-display font-bold text-navy-950"
                  href={cta.url!}
                  onClick={() => setMobileOpen(false)}
                >
                  {cta.label}
                  <ArrowRight className="size-4" />
                </Link>
              )}
              {!!header?.utilityLinks?.length && (
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-navy-700">
                  {header.utilityLinks.map(({ link, id }) => (
                    <SmartLink key={id} link={link} onClick={() => setMobileOpen(false)} />
                  ))}
                </div>
              )}
              <SocialLinks className="mt-6 text-navy-900 [&_a:hover]:bg-navy-50" social={settings?.social} />
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
