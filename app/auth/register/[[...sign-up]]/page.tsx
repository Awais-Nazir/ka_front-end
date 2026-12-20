import { ClerkForm } from '@/components/auth/clerk-form'
import { RegisterForm } from '@/components/auth/register-form'
import { OwnedForm } from '@/components/auth/owned-form'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

export const metadata = { title: 'Create workspace · Folio' }
export default function RegisterPage() {
  return ownedEnabled ? <OwnedForm mode="register" /> : clerkEnabled ? <ClerkForm register /> : <RegisterForm />
}
