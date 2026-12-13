import { ClerkForm } from '@/components/auth/clerk-form'
import { LoginForm } from '@/components/auth/login-form'
import { clerkEnabled } from '@/lib/auth-mode'
import { parsePaidPlan } from '@/lib/paid-plan-flow'

export const metadata = { title: 'Sign in · Folio' }
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const selectedPlan = parsePaidPlan((await searchParams).plan)
  return clerkEnabled ? <ClerkForm selectedPlan={selectedPlan} /> : <LoginForm selectedPlan={selectedPlan} />
}
