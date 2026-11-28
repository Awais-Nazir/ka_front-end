import { SettingsForm } from '@/components/dashboard/settings-form'
import { dashboardPage, PageHeader } from '@/components/dashboard/page-header'

export const metadata = { title: 'Settings · Folio' }

export default function SettingsPage() {
  return <div className={dashboardPage}>
    <PageHeader title="Settings" description="Manage your account, daily reset time, and visitor chat appearance." />
    <SettingsForm />
  </div>
}
