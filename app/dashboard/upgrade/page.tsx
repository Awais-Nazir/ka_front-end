'use client'

import { BackLink, dashboardCard, dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'
import { upgradeRequestLink, useProductInfo } from '@/lib/product-info'

export default function UpgradePage() {
  const product = useProductInfo()
  const number = process.env.NEXT_PUBLIC_FOLIO_BILLING_WHATSAPP?.trim().replace(/^\+/, '')
  const whatsapp = number && /^[1-9]\d{7,14}$/.test(number)
    ? `https://wa.me/${number}?text=${encodeURIComponent('Hi, I’d like to ask about upgrading my Folio workspace.')}`
    : null

  return <section className={dashboardPage}>
    <BackLink href="/dashboard/usage">Back to usage</BackLink>
    <PageHeader title="Request an upgrade" description="Tell us what your business needs. We’ll confirm the plan, price, and payment options with you." />
    <div className="grid gap-5 md:grid-cols-2">
      <section className={dashboardCard + ' space-y-3'}>
        <h2 className="text-lg font-semibold">Contact Folio</h2>
        <p className="text-sm text-muted-foreground">Include the email you use on Folio and roughly how many customer questions you expect.</p>
        <div className="flex flex-wrap gap-2">
          {whatsapp && <Button asChild><a href={whatsapp} target="_blank" rel="noreferrer">Ask on WhatsApp</a></Button>}
          <Button asChild variant={whatsapp ? 'outline' : 'default'}><a href={upgradeRequestLink(product?.support_email)}>Email Folio</a></Button>
        </div>
      </section>
      <section className={dashboardCard + ' space-y-3'}>
        <h2 className="text-lg font-semibold">Paying by Raast</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Wait for Folio to confirm your plan and send the amount and recipient details.</li>
          <li>Use the Raast option in your banking app and verify the recipient name before sending.</li>
          <li>Reply with the payment reference so Folio can confirm the payment.</li>
        </ol>
      </section>
    </div>
  </section>
}
