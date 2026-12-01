import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'
import { CompactFooter } from '@/components/folio-footer'
import { ThemeSwitch } from '@/components/theme-switch'
import { privatePageRobots } from '@/lib/folio-seo'

export const metadata = { robots: privatePageRobots }

export default function AuthLayout({children}: {children: React.ReactNode}) {
  return <div className="flex min-h-dvh flex-col">
    <header className="site-header auth-header"><div className="site-wrap header-inner justify-between">
      <Brand/>
      <div className="flex items-center gap-1"><BackLink href="/">Back to home</BackLink><ThemeSwitch /></div>
    </div></header>
    <main className="auth-shell site-wrap grow"><div className="auth-form">{children}</div></main>
    <CompactFooter />
  </div>
}
