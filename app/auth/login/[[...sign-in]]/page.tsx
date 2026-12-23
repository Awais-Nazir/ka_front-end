import { LoginForm } from '@/components/auth/login-form'
import { OwnedForm } from '@/components/auth/owned-form'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Sign in · Folio' }
export default async function LoginPage() {
  if (ownedEnabled) return <OwnedForm mode="login" />
  if (!clerkEnabled) return <LoginForm />
  const { ClerkForm } = await import('@/components/auth/clerk-form')
  return <ClerkForm />
}
