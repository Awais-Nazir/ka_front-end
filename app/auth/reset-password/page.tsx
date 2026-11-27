import { redirect } from 'next/navigation'
import { RecoveryForm } from '@/components/auth/recovery-form'
import { clerkEnabled } from '@/lib/auth-mode'

export default function Page() {
  if (clerkEnabled) redirect('/auth/login')
  return <RecoveryForm reset />
}
