'use client'

import { SignIn, SignUp } from '@clerk/react'

const appearance = {
  variables: { colorPrimary: 'var(--primary)', borderRadius: 'var(--radius)' },
  elements: { rootBox: 'w-full', cardBox: 'w-full max-w-md' },
}

export function ClerkForm({ register }: { register?: boolean }) {
  if (register) {
    return <SignUp path="/auth/register" routing="path" signInUrl="/auth/login" fallbackRedirectUrl="/dashboard/documents" appearance={appearance} />
  }

  return <SignIn path="/auth/login" routing="path" signUpUrl="/auth/register" fallbackRedirectUrl="/dashboard/documents" appearance={appearance} />
}
