import { ClerkForm } from '@/components/auth/clerk-form'
import { RegisterForm } from '@/components/auth/register-form'
import { clerkEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Create workspace · Folio' }
export default function RegisterPage() {
  return clerkEnabled ? <ClerkForm register /> : <RegisterForm />
}
