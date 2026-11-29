import type { ReactNode } from 'react'
import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'

export const folioContactEmail = 'hello@awaisnazir.tech'

export function PublicInfoPage({ title, children }: { title: string; children: ReactNode }) {
  return <div className="site">
    <header className="site-header"><div className="site-wrap header-inner"><Brand /></div></header>
    <main className="site-wrap max-w-3xl space-y-8 py-10 sm:py-16">
      <BackLink href="/">Back to home</BackLink>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <article className="space-y-7 text-base leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground">
        {children}
      </article>
    </main>
  </div>
}
