import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function PdfDropzone({ dragging = false, className, ...props }: ComponentProps<'div'> & { dragging?: boolean }) {
  return <div className={cn(
    'rounded-2xl border border-dashed px-4 py-6 text-center transition-colors motion-reduce:transition-none sm:px-8 sm:py-8',
    dragging ? 'border-primary bg-secondary' : 'border-border bg-card hover:bg-secondary focus-within:border-primary',
    className,
  )} {...props} />
}
