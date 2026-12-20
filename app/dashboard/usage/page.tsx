import { dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { UsageMeter } from '@/components/dashboard/usage-meter'

export const metadata = { title: 'Usage · Folio' }

export default function UsagePage() {
  return <div className="workspace-page">
    <PageHeader title="Usage" />
    <UsageMeter />
  </div>
}
