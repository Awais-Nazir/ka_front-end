import { dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { UsageMeter } from '@/components/dashboard/usage-meter'

export const metadata = { title: 'Usage · Folio' }

export default function UsagePage() {
  return <div className={dashboardPage}>
    <PageHeader title="Usage" description="See what you’ve used, what’s left, and when your daily allowance resets." />
    <UsageMeter />
  </div>
}
