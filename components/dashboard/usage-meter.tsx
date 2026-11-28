'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarClock, FileStack, MessageSquare, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApiClient } from '@/lib/auth-context'
import { watchUsageChanges } from '@/lib/usage'
import { upgradeRequestLink, useProductInfo } from '@/lib/product-info'
import { dashboardCard } from './page-header'

type Allowance = { used: number; limit: number }
export type Usage = {
  plan: string
  messages: Allowance
  uploads: Allowance
  stored_pdf_pages: Allowance
  resets_at: string
  time_zone: string
  pdf_size_mb: number
  max_question_length: number
}

export function UsageMeter() {
  const api = useApiClient()
  const product = useProductInfo()
  const [usage, setUsage] = useState<Usage | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const request = useRef(0)
  const refresh = useCallback(async () => {
    const id = ++request.current
    try {
      const { data } = await api.get<Usage>('/usage', { timeout: 15000 })
      if (id === request.current) {
        setUsage(data)
        setUnavailable(false)
      }
    } catch {
      if (id === request.current) setUnavailable(true)
    }
  }, [api])

  useEffect(() => {
    void refresh()
    const update = () => { if (!document.hidden) void refresh() }
    const unsubscribe = watchUsageChanges(update)
    const interval = window.setInterval(update, 30000)
    window.addEventListener('focus', update)
    return () => {
      request.current++
      unsubscribe()
      window.clearInterval(interval)
      window.removeEventListener('focus', update)
    }
  }, [refresh])

  if (!usage || unavailable) {
    return (
      <div className={dashboardCard + ' space-y-3'}>
        <p role="status" className="text-sm text-muted-foreground">{unavailable ? 'Couldn’t load usage.' : 'Loading usage…'}</p>
        {unavailable && <Button variant="outline" onClick={refresh}>Try again</Button>}
      </div>
    )
  }

  const { messages, uploads, stored_pdf_pages: pages, time_zone: zone } = usage
  const planName = usage.plan.charAt(0).toUpperCase() + usage.plan.slice(1)
  const nearLimit = messages.used * 5 >= messages.limit * 4
  const reset = new Intl.DateTimeFormat(undefined, {
    timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(usage.resets_at))
  const allowances = [
    { title: 'Messages today', allowance: messages, icon: MessageSquare, detail: 'Shared by visitor chats, previews, and private chats.' },
    { title: 'Uploads today', allowance: uploads, icon: Upload, detail: `Up to ${usage.pdf_size_mb} MB per PDF.` },
    { title: 'Stored PDF pages', allowance: pages, icon: FileStack, detail: 'Deleting a PDF frees up its pages for future uploads.' },
  ]

  return <div className="space-y-5">
    <div className={dashboardCard + ' flex flex-wrap items-center justify-between gap-4'}>
      <div className="flex items-center gap-3">
        <CalendarClock size={21} className="shrink-0 text-primary" aria-hidden="true"/>
        <div>
          <h2 className="font-semibold">{planName} plan</h2>
          <p className="text-sm text-muted-foreground">Messages and uploads reset <time dateTime={usage.resets_at}>{reset}</time> ({zone}).</p>
        </div>
      </div>
      <Button asChild variant={nearLimit ? 'default' : 'outline'}><a href={upgradeRequestLink(product?.support_email)}>Request an upgrade</a></Button>
    </div>
    {nearLimit && <p role="status" className="rounded-xl border border-primary/25 bg-secondary p-4 text-sm text-secondary-foreground">
      {messages.used >= messages.limit
        ? 'You’ve reached today’s message limit. Chat resumes at the reset time shown above.'
        : `You’ve used ${Math.floor(messages.used * 100 / messages.limit)}% of today’s messages. Request an upgrade if you regularly need more room.`}
    </p>}
    <div className="grid gap-4 lg:grid-cols-3">
      {allowances.map(({ title, allowance: { used, limit }, icon: Icon, detail }) => (
        <section key={title} className={dashboardCard + ' space-y-3'}>
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Icon size={17} className="text-primary" aria-hidden="true"/>{title}</h2>
          <p className="text-3xl font-semibold tabular-nums">{used} <span className="text-base font-normal text-muted-foreground">of {limit} used</span></p>
          <progress className="usage-progress" aria-label={title} value={Math.min(used, limit)} max={limit}/>
          <p className="text-sm font-medium">{Math.max(0, limit - used)} left</p>
          <p className="text-sm text-muted-foreground">{detail}</p>
        </section>
      ))}
    </div>
  </div>
}
