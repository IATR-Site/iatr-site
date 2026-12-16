'use client'

import { cn } from '@/utilities/ui'
import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'
import * as React from 'react'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-display text-sm font-semibold tracking-[0.01em] transition-[color,background-color,border-color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 active:translate-y-px",
  {
    variants: {
      variant: {
        default: 'bg-navy-900 text-white shadow-sm hover:bg-navy-800',
        gold: 'bg-gold-500 text-navy-950 shadow-sm hover:bg-gold-400',
        destructive: 'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
        outline: 'border border-navy-200 bg-white text-navy-900 hover:border-navy-700 hover:bg-navy-50',
        outlineLight: 'border border-white/35 text-white hover:border-white hover:bg-white/10',
        light: 'bg-white text-navy-900 shadow-sm hover:bg-navy-50',
        secondary: 'bg-secondary text-secondary-foreground shadow-xs hover:bg-gold-400',
        ghost: 'text-navy-900 hover:bg-navy-50',
        link: 'text-navy-700 underline-offset-4 hover:underline',
      },
      size: {
        clear: '',
        default: 'h-11 px-5 has-[>svg]:px-4',
        sm: 'h-9 px-3.5 has-[>svg]:px-3',
        lg: 'h-12 px-7 text-[0.95rem] has-[>svg]:px-6',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button: React.FC<ButtonProps> = ({ asChild = false, className, size, variant, ...props }) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
