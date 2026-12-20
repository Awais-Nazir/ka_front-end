import { InstallApp } from '@/components/dashboard/pwa-lifecycle'
import { ArrowUpRight } from 'lucide-react'
import { AccountSecurity } from '@/components/dashboard/account-security'
import Link from 'next/link'
import { SettingsForm } from '@/components/dashboard/settings-form'
import { dashboardPage, PageHeader } from '@/components/dashboard/page-header'

export const metadata = { title: 'Settings · Folio' }

export default function SettingsPage() {
  return <div className="workspace-page">
    <PageHeader title="Settings" />
    <nav className="workspace-settings-links" aria-label="Business settings"><Link href="/dashboard/settings/business">Business profile<ArrowUpRight size={17}/></Link>
    <Link href="/dashboard/leads/settings">Capture form & follow-up<ArrowUpRight size={17}/></Link></nav>
    <AccountSecurity /><InstallApp/><SettingsForm />
  </div>
}
