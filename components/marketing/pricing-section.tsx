'use client'

import { useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { PricingLedgerVignette } from '@/components/marketing/section-art'
import { SlidingTabsList } from '@/components/marketing/sliding-tabs'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { FREE, PLAN_GROUPS, PRO, PRO_PRICE_LABEL } from '@/lib/plans'
import { UpgradeDialog } from './upgrade-dialog'
import './pricing-section.css'

type UpgradeHandler = (event: MouseEvent<HTMLButtonElement>) => void
type PlanRow = (typeof PLAN_GROUPS)[number]['rows'][number]
type PlanValue = typeof FREE[keyof typeof FREE]

function PlanAmount({ value, unit }: { value: PlanValue; unit: PlanRow['unit'] }) {
  return <span className="folio-pricing-value" data-unavailable={value === 'Not included'}>
    {value}{unit && ` ${unit}`}
  </span>
}

function ProButton({ onUpgrade }: { onUpgrade: UpgradeHandler }) {
  return <Button type="button" variant="outline" aria-haspopup="dialog" className="folio-pricing-secondary" onClick={onUpgrade}>
    Talk to us about Pro
  </Button>
}

export function PlanTable({ onUpgrade }: { onUpgrade: UpgradeHandler }) {
  return <table className="folio-pricing-table hidden md:table">
    <caption className="sr-only">Compare Folio Free and Pro</caption>
    <colgroup>
      <col className="folio-pricing-feature-column" />
      <col className="folio-pricing-free-column" />
      <col />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Feature</th>
        <th scope="col" tabIndex={0}>Free</th>
        <th scope="col" tabIndex={0}>Pro<span>{PRO_PRICE_LABEL}</span></th>
      </tr>
    </thead>
    {PLAN_GROUPS.map(group => <tbody key={group.label}>
      <tr className="folio-pricing-group">
        <th scope="rowgroup">{group.label}</th><td colSpan={2} />
      </tr>
      {group.rows.map(row => <tr key={row.key}>
        <th scope="row">
          {row.label}
          {row.detail && <span className="folio-pricing-detail">{row.detail}</span>}
        </th>
        <td><PlanAmount value={FREE[row.key]} unit={row.unit} /></td>
        <td><PlanAmount value={PRO[row.key]} unit={row.unit} /></td>
      </tr>)}
    </tbody>)}
    <tfoot>
      <tr><td colSpan={2} /><td><ProButton onUpgrade={onUpgrade} /></td></tr>
    </tfoot>
  </table>
}

export function PlanTabsMobile({ onUpgrade }: { onUpgrade: UpgradeHandler }) {
  return <Tabs defaultValue="free" className="folio-pricing-mobile md:hidden">
    <SlidingTabsList aria-label="Compare plans" className="folio-pricing-mobile-tabs">
      <TabsTrigger value="free">Free</TabsTrigger>
      <TabsTrigger value="pro">Pro</TabsTrigger>
    </SlidingTabsList>
    {([
      { id: 'free', plan: FREE },
      { id: 'pro', plan: PRO },
    ] as const).map(({ id, plan }) => <TabsContent value={id} key={id}>
      {id === 'pro' && <p className="folio-pricing-mobile-price">{PRO_PRICE_LABEL}</p>}
      {PLAN_GROUPS.map(group => <div key={group.label}>
        <h3 className="folio-pricing-group">{group.label}</h3>
        <dl>
          {group.rows.map(row => <div key={row.key} className="folio-pricing-mobile-row">
            <dt>
              {row.label}
              {id === 'pro' && row.detail && <span className="folio-pricing-detail">{row.detail}</span>}
            </dt>
            <dd><PlanAmount value={plan[row.key]} unit={row.unit} /></dd>
          </div>)}
        </dl>
      </div>)}
      {id === 'pro' && <ProButton onUpgrade={onUpgrade} />}
    </TabsContent>)}
  </Tabs>
}

export function PricingSection() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const introTrigger = useRef<HTMLButtonElement>(null)

  function openUpgrade(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget
    setOpen(true)
  }

  function returnFocus(event: Event) {
    event.preventDefault()
    const opener = trigger.current
    if (opener?.getClientRects().length) opener.focus()
    else introTrigger.current?.focus()
  }

  return <section id="free" className="folio-pricing" data-theme="slate" aria-labelledby="folio-pricing-title">
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="folio-pricing-layout mx-auto grid items-start gap-8 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-24">
        <div className="folio-pricing-intro">
          <h2 id="folio-pricing-title">Start with one free chatbot.</h2>
          <p>Get a shareable link and a website widget with Powered by Folio branding.</p>
          <Button type="button" ref={introTrigger} variant="link" className="folio-pricing-upgrade-link" aria-haspopup="dialog" onClick={openUpgrade}>
            Ask about an upgrade
          </Button>
          <div className="mt-6">
            <Button asChild className="folio-pricing-primary">
              <Link href="/onboarding">Try it with your own document</Link>
            </Button>
          </div>
          <PricingLedgerVignette />
        </div>
        <div className="min-w-0">
          <PlanTable onUpgrade={openUpgrade} />
          <PlanTabsMobile onUpgrade={openUpgrade} />
        </div>
      </div>
      <UpgradeDialog onCloseAutoFocus={returnFocus} />
    </Dialog>
  </section>
}
