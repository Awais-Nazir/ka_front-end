import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const dashboardPage = 'mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8 xl:px-10 xl:py-10'
export const dashboardCard = 'min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6'
export const dashboardInput = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring'

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Button asChild variant="ghost" size="sm">
    <Link href={href}><ArrowLeft size={16} aria-hidden="true" />{children}</Link>
  </Button>
}

export function PageHeader({ title, description }: { title: string; description: string }) {
  return <header className="space-y-2">
    <h1 className="library-title">{title}</h1>
    <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>
  </header>
}
