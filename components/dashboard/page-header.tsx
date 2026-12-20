import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const dashboardPage = 'mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8 xl:px-10 xl:py-10'
export const dashboardCard = 'min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6'
export const dashboardInput = 'folio-field min-h-11 w-full rounded-md border px-3 py-2 text-base font-normal'

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Button asChild variant="link" size="sm">
    <Link href={href}><ArrowLeft size={16} aria-hidden="true" />{children}</Link>
  </Button>
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return <header className="workspace-page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions}</header>
}
