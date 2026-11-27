import { DashboardNav } from '@/components/dashboard/nav'
import { UsageMeter } from '@/components/dashboard/usage-meter'
import { ProtectedRoute } from '@/lib/protected-route'

export const metadata = { title: 'Workspace · Folio' }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="flex h-dvh flex-col md:flex-row">
        <DashboardNav />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <UsageMeter />
          <main className="min-h-0 min-w-0 flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
