import { ClerkForm } from '@/components/auth/clerk-form'
import { RegisterForm } from '@/components/auth/register-form'
import { clerkEnabled } from '@/lib/auth-mode'
import { parsePaidPlan } from '@/lib/paid-plan-flow'

export const metadata = { title: 'Create workspace · Folio' }
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const selectedPlan = parsePaidPlan((await searchParams).plan)
  return clerkEnabled ? <ClerkForm register selectedPlan={selectedPlan} /> : <RegisterForm selectedPlan={selectedPlan} />
}
