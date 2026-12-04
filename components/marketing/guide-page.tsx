import Link from 'next/link'
import type { ReactNode } from 'react'
import { CompactFooter } from '@/components/folio-footer'
import { PublicInfoPage } from '@/components/public-info-page'
import { Button } from '@/components/ui/button'
import { JsonLd } from '@/components/marketing/json-ld'
import { folioUrl, publicPaths, type FolioPublicPath } from '@/lib/folio-seo'

type Guide = {
  path: FolioPublicPath
  title: string
  description: string
}

export function GuidePage({ guide, children }: { guide: Guide; children: ReactNode }) {
  return <>
    <JsonLd data={{
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      mainEntityOfPage: folioUrl(guide.path),
      author: { '@type': 'Organization', name: 'Folio', url: folioUrl(publicPaths.home) },
    }} />
    <GuideShell title={guide.title} backToGuides>
      <p className="text-sm font-semibold text-muted-foreground">By Folio</p>
      {children}
    </GuideShell>
  </>
}

export function GuideShell({ title, backToGuides = false, children }: {
  title: string
  backToGuides?: boolean
  children: ReactNode
}) {
  return <div className="flex min-h-dvh flex-col">
    <PublicInfoPage title={title} backHref={backToGuides ? publicPaths.guides : publicPaths.home}
      backLabel={backToGuides ? 'All guides' : 'Back to home'}>
      {children}
    </PublicInfoPage>
    <div className="grow" />
    <CompactFooter />
  </div>
}

export function GuideActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
    <Button asChild>
      <Link href="/auth/register" prefetch={false}>Create a free chatbot</Link>
    </Button>
    {children}
  </div>
}
