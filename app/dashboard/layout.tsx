import { ActivationProvider, ActivationBanner } from '@/lib/activation-context'
import { PwaLifecycle } from '@/components/dashboard/pwa-lifecycle'
import { DashboardShell } from '@/components/dashboard/shell'
import { ProtectedRoute } from '@/lib/protected-route'
import { privatePageRobots } from '@/lib/folio-seo'

export const metadata = { title: 'Workspace \u00b7 Folio', robots: privatePageRobots }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><ActivationProvider><DashboardShell banners={<><ActivationBanner/><PwaLifecycle/></>}><div className="folio-workspace app-legacy-content" data-theme="paper">{children}</div></DashboardShell></ActivationProvider></ProtectedRoute>
}
