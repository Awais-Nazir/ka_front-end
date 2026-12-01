'use client'

import { SignIn, SignUp } from '@clerk/react'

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

export function ClerkForm({ register }: { register?: boolean }) {
  if (register) {
    return <SignUp path="/auth/register" routing="path" signInUrl="/auth/login" fallbackRedirectUrl="/dashboard/chatbot" appearance={appearance} />
  }

  return <SignIn path="/auth/login" routing="path" signUpUrl="/auth/register" fallbackRedirectUrl="/dashboard/chatbot" appearance={appearance} />
}
