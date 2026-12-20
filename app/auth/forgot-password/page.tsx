import { redirect } from 'next/navigation'
import { RecoveryForm } from '@/components/auth/recovery-form'
import { OwnedForm } from '@/components/auth/owned-form'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

export default function Page() {
  if (ownedEnabled) return <OwnedForm mode="reset" />
  if (clerkEnabled) redirect('/auth/login')
  return <RecoveryForm />
}
