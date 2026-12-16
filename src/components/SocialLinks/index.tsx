import { cn } from '@/utilities/ui'
import React from 'react'

import type { SiteSetting } from '@/payload-types'

// Brand marks drawn inline (lucide-react 1.x no longer ships brand icons).
const icons = {
  linkedin: (
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  ),
  youtube: (
    <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8zM9.6 15.57V8.43L15.82 12 9.6 15.57z" />
  ),
  facebook: (
    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
  ),
  x: (
    <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z" />
  ),
} as const

const labels: Record<keyof typeof icons, string> = {
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  facebook: 'Facebook',
  x: 'X (Twitter)',
}

export const SocialLinks: React.FC<{
  social?: SiteSetting['social'] | null
  className?: string
  iconClassName?: string
}> = ({ social, className, iconClassName }) => {
  const entries = (Object.keys(icons) as (keyof typeof icons)[])
    .map((key) => ({ key, href: social?.[key] }))
    .filter((entry): entry is { key: keyof typeof icons; href: string } => Boolean(entry.href))

  if (!entries.length) return null

  return (
    <ul className={cn('flex items-center gap-1', className)}>
      {entries.map(({ key, href }) => (
        <li key={key}>
          <a
            aria-label={`IATR on ${labels[key]}`}
            className="inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg aria-hidden className={cn('size-[15px] fill-current', iconClassName)} viewBox="0 0 24 24">
              {icons[key]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
