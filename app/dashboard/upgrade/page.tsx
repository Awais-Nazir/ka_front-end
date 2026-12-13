import Link from 'next/link'
import { DemoPaymentDetails } from '@/components/dashboard/demo-payment-details'
import { BackLink, dashboardCard, dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'
import { API_BASE_URL } from '@/lib/api'
import { upgradeRequestLink } from '@/lib/folio-contact'
import { paidPlanNames, parsePaidPlan, planPaymentEmail, planPaymentHref, readPlanQuote, type PaidPlanQuote } from '@/lib/paid-plan-flow'

export default async function UpgradePage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const plan = parsePaidPlan((await searchParams).plan)
  let quote: PaidPlanQuote | null = null
  let email = 'support@saswares.com'
  if (plan) {
    try {
      const response = await fetch(`${API_BASE_URL}/product-info`, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
      if (!response.ok) throw new Error('Plan catalogue unavailable')
      const catalogue = await response.json()
      quote = readPlanQuote(catalogue, plan)
      if (typeof catalogue.support_email === 'string' && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(catalogue.support_email)) email = catalogue.support_email
    } catch {
      // Never substitute a stale price or treat an unverified plan as paid access.
    }
  }
  const name = plan ? paidPlanNames[plan] : null
  const message = name ? `Hello, please send bank or Raast payment instructions for the Folio ${name} plan. My Folio account email is: [your account email].` : 'Hi, I would like to ask about upgrading my Folio workspace.'
  const emailHref = plan && quote ? planPaymentEmail(plan, quote, email)
    : plan ? `mailto:${email}?subject=${encodeURIComponent(`Folio ${name} payment details`)}&body=${encodeURIComponent(message)}` : upgradeRequestLink()
  const number = process.env.NEXT_PUBLIC_FOLIO_BILLING_WHATSAPP?.trim().replace(/^\+/, '')
  const whatsapp = number && /^[1-9]\d{7,14}$/.test(number)
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null

  return <section className={dashboardPage}>
    <BackLink href="/dashboard/usage">Back to usage</BackLink>
    <PageHeader title={name ? `Payment details for ${name}` : 'Request an upgrade'} description={name ? 'Your plan selection is saved. Preview the demo payment details and continue setting up while activation is pending.' : 'Tell us what your business needs. We’ll confirm the plan, price, and payment options with you.'} />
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
    {plan ? <DemoPaymentDetails plan={plan} /> : <div className="grid gap-5 md:grid-cols-2">
      <section className={dashboardCard + ' space-y-3'}>
        <h2 className="text-lg font-semibold">{name ? 'Get payment instructions' : 'Contact Folio'}</h2>
        <p className="text-sm text-muted-foreground">{name ? `Request bank or Raast recipient details for ${name}. Include the email you use on Folio so we can match your payment to your account.` : 'Include the email you use on Folio and roughly how many customer questions you expect.'}</p>
        <div className="flex flex-wrap gap-2">
          {whatsapp && <Button asChild><a href={whatsapp} target="_blank" rel="noreferrer">Ask on WhatsApp</a></Button>}
          <Button asChild variant={whatsapp ? 'outline' : 'default'}><a href={emailHref}>{name ? 'Request bank / Raast details' : 'Email Awais'}</a></Button>
        </div>
      </section>
      <section className={dashboardCard + ' space-y-3'}>
        <h2 className="text-lg font-semibold">Complete your payment</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Request the recipient details for your selected plan.</li>
          <li>Pay using a bank transfer or Raast, checking the recipient name before sending.</li>
          <li>Send the payment reference and your Folio account email. Your paid access starts after verification.</li>
        </ol>
        <p className="text-sm text-muted-foreground">No automatic charges or renewals. Unused questions expire at the end of the paid access period.</p>
      </section>
    </div>}
  </section>
}
