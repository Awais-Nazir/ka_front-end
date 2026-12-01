import { DashboardNav } from '@/components/dashboard/nav'
import { ProtectedRoute } from '@/lib/protected-route'

export const metadata = { title: 'Workspace · Folio' }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="flex h-dvh flex-col bg-background lg:flex-row" data-theme="paper">
        <DashboardNav />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <main id="workspace-main" className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
