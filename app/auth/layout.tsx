import { PaperWave } from '@/components/paper-wave'
import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'
import { CompactFooter } from '@/components/folio-footer'
import { folioMarketingUrl, privatePageRobots } from '@/lib/folio-seo'

export const metadata = { robots: privatePageRobots }

export default async function AuthLayout({children}: {children: React.ReactNode}) {
  const home = folioMarketingUrl
  return <div className="studio-auth flex min-h-dvh flex-col">
    <header className="site-header auth-header"><div className="site-wrap header-inner justify-between">
      <Brand href={home} />
      <div className="flex items-center gap-1"><BackLink href={home}>Back to home</BackLink></div>
    </div></header>
    <main className="auth-shell site-wrap grow">
      <div className="auth-art" aria-hidden="true"><PaperWave/>
        <p>Your business,<br/><em>in one place.</em></p>
      </div>
      <div className="auth-form">{children}</div></main>
    <CompactFooter />
  </div>
}
