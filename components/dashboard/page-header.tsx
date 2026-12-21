import { PageHeader as SharedHeader } from '@/components/ui/system'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const dashboardPage = 'workspace-page'
export const dashboardCard = 'min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6'
export const dashboardInput = 'folio-field min-h-11 w-full rounded-md border px-3 py-2 text-base font-normal'

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Button className="workspace-back" asChild variant="link" size="sm">
    <Link href={href}><ArrowLeft size={16} aria-hidden="true" />{children}</Link>
  </Button>
}

export function PageHeader({ title, description, actions, headingLevel }: { headingLevel?: 'h1'|'h2'; title: string; description?: string; actions?: React.ReactNode }) {
  return <SharedHeader headingLevel={headingLevel} title={title} description={description} action={actions}/>
}
