import { RegisterForm } from '@/components/auth/register-form'
import { OwnedForm } from '@/components/auth/owned-form'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Create workspace · Folio' }
export default async function RegisterPage() {
  if (ownedEnabled) return <OwnedForm mode="register" />
  if (!clerkEnabled) return <RegisterForm />
  const { ClerkForm } = await import('@/components/auth/clerk-form')
  return <ClerkForm register />
}
