'use client'

import { SignIn, SignUp } from '@clerk/react'
import { paidPlanNames, planAuthHref, planPaymentHref, type PaidPlan } from '@/lib/paid-plan-flow'

const appearance = {
  variables: {
    colorPrimary: 'var(--primary)', colorPrimaryForeground: 'var(--primary-foreground)',
    colorBackground: 'var(--card)', colorForeground: 'var(--foreground)',
    colorMutedForeground: 'var(--muted-foreground)', colorInput: 'var(--surface-3)',
    colorInputForeground: 'var(--foreground)', colorBorder: 'var(--border)',
    borderRadius: 'var(--radius)', fontFamily: 'var(--font-sans)',
  },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full max-w-md',
    formFieldInput: 'border-input!',
    socialButtonsBlockButton: 'border-input!',
  },
}

export function ClerkForm({ register, selectedPlan = null }: { register?: boolean; selectedPlan?: PaidPlan | null }) {
  const destination = selectedPlan ? planPaymentHref(selectedPlan) : undefined
  const form = register
    ? <SignUp path="/auth/register" routing="path" signInUrl={planAuthHref('login', selectedPlan)} forceRedirectUrl={destination} signInForceRedirectUrl={destination} fallbackRedirectUrl="/dashboard/chatbot" appearance={appearance} />
    : <SignIn path="/auth/login" routing="path" signUpUrl={planAuthHref('register', selectedPlan)} forceRedirectUrl={destination} signUpForceRedirectUrl={destination} fallbackRedirectUrl="/dashboard/chatbot" appearance={appearance} />
  return <div className="space-y-4">
    {selectedPlan && <p className="text-sm text-muted-foreground">Continue with <strong className="text-foreground">{paidPlanNames[selectedPlan]}</strong>. Your plan and payment instructions will be shown after {register ? 'signup' : 'sign-in'}.</p>}
    {form}
  </div>
}
