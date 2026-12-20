import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "folio-button inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-[var(--folio-button-radius)] text-center text-sm font-medium leading-tight [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'folio-button--primary',
        destructive: 'folio-button--destructive',
        'danger-outline': 'folio-button--danger-outline',
        outline: 'folio-button--outline',
        secondary: 'folio-button--secondary',
        ghost: 'folio-button--ghost',
        link: 'folio-button--link px-1 font-medium underline underline-offset-4',
      },
      size: {
        default: 'min-h-11 px-4 py-2 has-[>svg]:px-3',
        sm: 'min-h-11 gap-1.5 px-3 py-1.5 has-[>svg]:px-2.5',
        lg: 'min-h-11 px-6 py-2 has-[>svg]:px-4',
        icon: 'size-11',
        'icon-sm': 'size-9',
        'icon-lg': 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? 'default'}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
