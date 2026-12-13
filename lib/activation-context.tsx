'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { CheckCircle2, Clock3 } from 'lucide-react'
import { useApiClient } from './auth-context'
import { handleApiError } from './api'
import { planPaymentHref, type PaidPlan } from './paid-plan-flow'

export type Activation = {
  status: 'not_required' | 'pending' | 'active'
  plan: PaidPlan | null
  requested_at: string | null
  activated_at: string | null
  email_sent: boolean
  demo: boolean
  review_hours: number
}
type ActivationContextValue = { activation: Activation | null; error: string; refresh: () => Promise<void>; startDemo: (plan: PaidPlan) => Promise<void> }
const ActivationContext = createContext<ActivationContextValue | null>(null)

export function ActivationProvider({ children }: { children: ReactNode }) {
  const api = useApiClient()
  const [activation, setActivation] = useState<Activation | null>(null)
  const [error, setError] = useState('')
  const revision = useRef(0)
  const mutations = useRef(0)
  const refresh = useCallback(async () => {
    if (mutations.current) return
    const current = ++revision.current
    try {
      const { data } = await api.get<Activation>('/activation', { timeout: 10000 })
      if (current === revision.current) { setActivation(data); setError('') }
    } catch (cause) {
      if (current === revision.current) setError(handleApiError(cause).message)
    }
  }, [api])
  const startDemo = useCallback(async (plan: PaidPlan) => {
    mutations.current++
    const current = ++revision.current
    try {
      const { data } = await api.post<Activation>('/activation/demo', { plan, demo: true }, { timeout: 10000 })
      if (current === revision.current) { setActivation(data); setError('') }
    } catch (cause) {
      if (current === revision.current) setError(handleApiError(cause).message)
      throw cause
    } finally {
      mutations.current--
    }
  }, [api])
  useEffect(() => {
    void refresh()
    const onFocus = () => { void refresh() }
    const timer = window.setInterval(() => { if (!document.hidden) void refresh() }, 30000)
    window.addEventListener('focus', onFocus)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', onFocus); revision.current++ }
  }, [refresh])
  return <ActivationContext.Provider value={{ activation, error, refresh, startDemo }}>{children}</ActivationContext.Provider>
}

export function useActivation() {
  const context = useContext(ActivationContext)
  if (!context) throw new Error('ActivationProvider is required')
  return context
}

export function ActivationBanner() {
  const { activation } = useActivation()
  if (!activation || activation.status === 'not_required') return null
  const pending = activation.status === 'pending'
  const Icon = pending ? Clock3 : CheckCircle2
  return <div role="status" aria-live="polite" className="border-b border-border bg-card px-4 py-3 text-sm sm:px-8">
    <div className="mx-auto flex max-w-6xl items-start gap-3"><Icon size={19} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      <div><strong>{pending ? 'Activation pending' : 'Your workspace is activated'}</strong>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pending
          ? `Keep setting up your business and testing privately. Sharing and website chat unlock after approval. Demo estimate: within ${activation.review_hours} hours.`
          : `Your setup is saved. You can now publish your link or enable your website widget. ${activation.email_sent ? 'An activation email has been sent.' : 'Your activation email is queued.'}`}</p>
        {activation.plan && <Link className="mt-1 inline-block text-xs text-primary underline underline-offset-4" href={pending ? planPaymentHref(activation.plan) : '/dashboard/chatbot'}>{pending ? 'View activation details' : 'Open your chatbot'}</Link>}
      </div>
    </div>
  </div>
}

export function PendingActivationMessage() {
  const { activation } = useActivation()
  return <div role="status" className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
    <h2 className="font-semibold">Your activation is still in progress</h2>
    <p className="mt-2 leading-relaxed text-muted-foreground">You can finish your business information, add documents, customize your chatbot and test it privately. Public sharing and website installation unlock after approval.</p>
    <p className="mt-2 text-muted-foreground">Demo review estimate: within {activation?.review_hours ?? 24} hours. We’ll notify you here and by email when activation is complete. Your setup will be kept.</p>
    <Link href="/dashboard/documents" className="mt-3 inline-block text-primary underline underline-offset-4">Continue setting up your information</Link>
  </div>
}
