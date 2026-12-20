export const paidPlanNames = { starter: 'Starter', pro: 'Pro', business: 'Business' } as const
// Navigation intent only; never auth credentials or paid entitlement.
export function rememberPaidPlan(plan: PaidPlan | null) {
  try { if(plan)sessionStorage.setItem('folio-plan-intent',plan);else sessionStorage.removeItem('folio-plan-intent') } catch {}
}
export function selectedPaidPlan(): PaidPlan | null {
  const parameters=new URLSearchParams(window.location.search)
  const query=parameters.getAll('plan').length===1?parsePaidPlan(parameters.get('plan')):null
  if(query){rememberPaidPlan(query);return query}
  try{return parsePaidPlan(sessionStorage.getItem('folio-plan-intent'))}catch{return null}
}
export function signedInDestination() {
  const plan=selectedPaidPlan();return plan?planPaymentHref(plan):'/dashboard'
}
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
