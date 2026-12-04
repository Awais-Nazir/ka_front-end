import { headers } from 'next/headers'
import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'
import { CompactFooter } from '@/components/folio-footer'
import { folioOrigin, privatePageRobots } from '@/lib/folio-seo'

export const metadata = { robots: privatePageRobots }

export default async function AuthLayout({children}: {children: React.ReactNode}) {
  const host = (await headers()).get('host')
  const home = host === 'app.folio.awaisnazir.tech' ? folioOrigin : '/'
  return <div className="flex min-h-dvh flex-col">
    <header className="site-header auth-header"><div className="site-wrap header-inner justify-between">
      <Brand href={home} />
      <div className="flex items-center gap-1"><BackLink href={home}>Back to home</BackLink></div>
    </div></header>
    <main className="auth-shell site-wrap grow"><div className="auth-form">{children}</div></main>
    <CompactFooter />
  </div>
}
