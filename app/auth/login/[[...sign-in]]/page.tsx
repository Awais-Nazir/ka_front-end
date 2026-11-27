import { ClerkForm } from '@/components/auth/clerk-form'
import { LoginForm } from '@/components/auth/login-form'
import { clerkEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Sign in · Folio' }
export default function LoginPage() {
  return clerkEnabled ? <ClerkForm /> : <LoginForm />
}
