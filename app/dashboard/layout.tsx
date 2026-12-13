import { DashboardNav } from '@/components/dashboard/nav'
import { ProtectedRoute } from '@/lib/protected-route'
import { privatePageRobots } from '@/lib/folio-seo'
import { ActivationBanner, ActivationProvider } from '@/lib/activation-context'

export const metadata = { title: 'Workspace · Folio', robots: privatePageRobots }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <ActivationProvider>
      <div className="flex h-dvh flex-col bg-background lg:flex-row" data-theme="paper">
        <DashboardNav />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ActivationBanner />
          <main id="workspace-main" className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain">{children}</main>
        </div>
      </div>
      </ActivationProvider>
    </ProtectedRoute>
  )
}
