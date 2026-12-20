import { ClerkForm } from '@/components/auth/clerk-form'
import { LoginForm } from '@/components/auth/login-form'
import { OwnedForm } from '@/components/auth/owned-form'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Sign in · Folio' }
export default function LoginPage() {
  return ownedEnabled ? <OwnedForm mode="login" /> : clerkEnabled ? <ClerkForm /> : <LoginForm />
}
