import { folioMarketingUrl } from '@/lib/folio-seo'
import type { ReactNode } from 'react'
import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'

export function PublicInfoPage({ title, backHref = folioMarketingUrl, backLabel = 'Back to home', children }: {
  title: string
  backHref?: string
  backLabel?: string
  children: ReactNode
}) {
  return <div className="site studio-info">
    <header className="site-header"><div className="site-wrap header-inner"><Brand /></div></header>
    <main className="site-wrap max-w-3xl space-y-8 py-10 sm:py-16">
      <BackLink href={backHref}>{backLabel}</BackLink>
      <h1 className="library-title">{title}</h1>
      <article className="space-y-7 text-base leading-7 text-muted-foreground [&_a:not(.folio-button)]:text-primary [&_a:not(.folio-button)]:underline [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground">
        {children}
      </article>
    </main>
  </div>
}
