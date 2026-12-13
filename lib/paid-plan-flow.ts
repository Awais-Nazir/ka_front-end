export const paidPlanNames = { starter: 'Starter', pro: 'Pro', business: 'Business' } as const
export type PaidPlan = keyof typeof paidPlanNames

// A plan is an intent to purchase, never an entitlement or an arbitrary redirect.
export function parsePaidPlan(value: unknown): PaidPlan | null {
  return typeof value === 'string' && Object.hasOwn(paidPlanNames, value) ? value as PaidPlan : null
}

export function planAuthHref(mode: 'register' | 'login', plan: PaidPlan | null) {
  return `/auth/${mode}${plan ? `?plan=${plan}` : ''}`
}

export function planPaymentHref(plan: PaidPlan) {
  return `/dashboard/upgrade?plan=${plan}`
}

export type PaidPlanQuote = { price_pkr: number; questions: number }

export function readPlanQuote(catalogue: unknown, plan: PaidPlan): PaidPlanQuote | null {
  const value = (catalogue as { plans?: Partial<Record<PaidPlan, PaidPlanQuote>> } | null)?.plans?.[plan]
  if (!value || !Number.isSafeInteger(value.price_pkr) || value.price_pkr <= 0 ||
      !Number.isSafeInteger(value.questions) || value.questions <= 0) return null
  return { price_pkr: value.price_pkr, questions: value.questions }
}

export function planPaymentEmail(plan: PaidPlan, quote: PaidPlanQuote, email: string) {
  const name = paidPlanNames[plan]
  const body = `Hello, I selected Folio ${name} (${quote.price_pkr.toLocaleString('en-PK')} PKR for 30 days, ${quote.questions.toLocaleString('en-PK')} AI questions). Please send the bank or Raast payment instructions.\n\nMy Folio account email is: [your account email]`
  return `mailto:${email}?subject=${encodeURIComponent(`Folio ${name} payment details`)}&body=${encodeURIComponent(body)}`
}
