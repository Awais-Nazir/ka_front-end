'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { dashboardCard } from './page-header'
import { useActivation, PendingActivationMessage } from '@/lib/activation-context'
import type { PaidPlan } from '@/lib/paid-plan-flow'

export function DemoPaymentDetails({ plan }: { plan: PaidPlan }) {
  const { activation, error, startDemo } = useActivation()
  useEffect(() => { void startDemo(plan).catch(() => {}) }, [plan, startDemo])
  return <section className={dashboardCard + ' space-y-5'} aria-labelledby="demo-payment-title">
    <div><h2 id="demo-payment-title" className="text-lg font-semibold">Demo bank / Raast details</h2>
      <p className="mt-2 text-sm font-medium text-destructive">For preview only. Do not send money to these placeholder details.</p></div>
    <dl className="grid gap-4 text-sm sm:grid-cols-2">
      <div><dt className="text-muted-foreground">Bank</dt><dd className="mt-1 font-medium">Folio Demo Bank — not a real bank</dd></div>
      <div><dt className="text-muted-foreground">Account title</dt><dd className="mt-1 font-medium">Saswares Demo Account</dd></div>
      <div><dt className="text-muted-foreground">Account reference</dt><dd className="mt-1 font-mono">DEMO-ACCOUNT-0000</dd></div>
      <div><dt className="text-muted-foreground">Raast reference</dt><dd className="mt-1 font-mono">DEMO-RAAST-0000</dd></div>
    </dl>
    {error ? <div role="alert" className="space-y-2"><p>We couldn’t save your activation request. {error}</p><Button variant="outline" onClick={() => void startDemo(plan).catch(() => {})}>Try again</Button></div>
      : !activation || activation.status === 'not_required' ? <p role="status" className="text-sm text-muted-foreground">Saving your activation request…</p>
        : activation.status === 'pending' ? <PendingActivationMessage />
          : <p role="status" className="text-sm font-medium">Activation complete. You can now publish your chatbot.</p>}
    <Button asChild variant="outline"><Link href="/dashboard/chatbot">Continue setting up your chatbot</Link></Button>
  </section>
}
