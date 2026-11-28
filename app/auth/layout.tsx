import { Brand } from '@/components/brand'
import { BackLink } from '@/components/dashboard/page-header'
import { ThemeSwitch } from '@/components/theme-switch'

export default function AuthLayout({children}: {children: React.ReactNode}) {
  return <>
    <header className="site-header auth-header"><div className="site-wrap header-inner justify-between">
      <Brand/>
      <div className="flex items-center gap-1"><BackLink href="/">Back to home</BackLink><ThemeSwitch /></div>
    </div></header>
    <main className="auth-shell site-wrap"><div className="auth-form">{children}</div></main>
  </>
}
