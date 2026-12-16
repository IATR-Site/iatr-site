import { cn } from '@/utilities/ui'
import Image from 'next/image'
import React from 'react'

import logoOnDark from '../../../public/brand/iatr-logo-on-dark.png'
import logo from '../../../public/brand/iatr-logo.png'

interface Props {
  className?: string
  /** `onDark` swaps the black lettering for white, keeping the gold road. */
  variant?: 'default' | 'onDark'
  priority?: boolean
}

export const Logo: React.FC<Props> = ({ className, variant = 'default', priority = false }) => (
  <Image
    alt="International Association of Transportation Regulators"
    className={cn('h-12 w-auto', className)}
    priority={priority}
    sizes="200px"
    src={variant === 'onDark' ? logoOnDark : logo}
    unoptimized
  />
)
