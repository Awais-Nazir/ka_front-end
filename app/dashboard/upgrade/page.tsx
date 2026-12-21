import Link from 'next/link'
import { SubscriptionPlans } from '@/components/dashboard/subscription-plans'
import { DemoPaymentDetails } from '@/components/dashboard/demo-payment-details'
import { BackLink, dashboardCard, dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { PUBLIC_API_BASE_URL as API_BASE_URL } from '@/lib/api'
import { paidPlanNames, parsePaidPlan, planPaymentHref, readPlanQuote, type PaidPlanQuote } from '@/lib/paid-plan-flow'

export default async function UpgradePage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const plan = parsePaidPlan((await searchParams).plan)
  let quote: PaidPlanQuote | null = null
  if (plan) {
    try {
      const response = await fetch(`${API_BASE_URL}/product-info`, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
      if (!response.ok) throw new Error('Plan catalogue unavailable')
      const catalogue = await response.json()
      quote = readPlanQuote(catalogue, plan)
    } catch {
      // Never substitute a stale price or treat an unverified plan as paid access.
    }
  }
  const name = plan ? paidPlanNames[plan] : null
  return <section className={dashboardPage}>
    <BackLink href="/dashboard/usage">Back to usage</BackLink>
    <PageHeader headingLevel="h2" title={name ? `Payment details for ${name}` : "Request an upgrade"} description={name ? 'Your plan selection is saved. Preview the demo payment details and continue setting up while activation is pending.' : 'Tell us what your business needs. We’ll confirm the plan, price, and payment options with you.'}/>
    {plan && <section className={dashboardCard + ' space-y-3'} aria-labelledby="selected-plan-title">
      <h2 id="selected-plan-title" className="text-lg font-semibold">{name} plan</h2>
      {quote ? <>
        <p className="text-3xl font-semibold">Rs. {quote.price_pkr.toLocaleString('en-PK')}<span className="text-sm font-normal text-muted-foreground"> / 30 days</span></p>
        <p className="text-sm text-muted-foreground">{quote.questions.toLocaleString('en-PK')} AI questions shared across private chats, test chats and visitor chats.</p>
        <p className="text-sm text-muted-foreground">This is a demo payment and activation flow. No payment is collected and no paid allowance is granted.</p>
      </> : <div className="space-y-2" role="alert">
        <p>We couldn’t load the current price for {name}. Your selection is still saved.</p>
        <a href={planPaymentHref(plan)} className="text-sm text-primary underline underline-offset-4">Try loading the price again</a>
      </div>}
      <Link href="https://saswares.com/products/folio/#pricing" className="inline-block text-sm text-primary underline underline-offset-4">Compare or choose a different plan</Link>
    </section>}
    {plan ? <DemoPaymentDetails plan={plan} /> : <SubscriptionPlans/>}
  </section>
}
