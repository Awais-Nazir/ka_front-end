import { redirect } from 'next/navigation'
import { RecoveryForm } from '@/components/auth/recovery-form'
import { clerkEnabled } from '@/lib/auth-mode'

export default function Page() {
  if (process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned') redirect('/auth/forgot-password')
  if (clerkEnabled) redirect('/auth/login')
  return <RecoveryForm reset />
}
