'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CalendarClock, FileStack, MessageSquare, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApiClient } from '@/lib/auth-context'
import { watchUsageChanges } from '@/lib/usage'
import { dashboardCard as legacyCard } from './page-header'

const dashboardCard='workspace-usage-section'
type Allowance = { used: number; limit: number }
export type Usage = {
  message_window?: string
  message_ends_at?: string | null
  subscription_active?: boolean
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
  const periodic = usage.message_window && usage.message_window !== "daily"
  const nearLimit = messages.used * 5 >= messages.limit * 4
  const ends = usage.message_ends_at ? new Date(usage.message_ends_at).toLocaleString() : "the period end"
  const reset = new Intl.DateTimeFormat(undefined, {
    timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(usage.resets_at))
  const allowances = [
    { title: periodic ? (usage.message_window==='trial'?'Questions in your trial':'Questions this paid period') : 'Messages today', allowance: messages, icon: MessageSquare, detail: 'Shared by visitor chats, previews, and private chats.' },
    { title: 'Uploads today', allowance: uploads, icon: Upload, detail: `Up to ${usage.pdf_size_mb} MB per file.` },
    { title: 'Stored document pages', allowance: pages, icon: FileStack, detail: 'Word and text: one page per 3,000 characters, rounded up per file. PDFs use their page count.' },
  ]

  return <div className="space-y-5">
    <div className={dashboardCard + ' flex flex-wrap items-center justify-between gap-4'}>
      <div className="flex items-center gap-3">
        <CalendarClock size={21} className="shrink-0 text-primary" aria-hidden="true"/>
        <div>
          <h2 className="font-semibold">{planName} plan</h2>
          <p className="text-sm text-muted-foreground">{periodic?<>Questions expire {ends}. Uploads reset {reset} ({zone}).</>:<>Messages and uploads reset <time dateTime={usage.resets_at}>{reset}</time> ({zone}).</>}</p>
        </div>
      </div>
      <Button asChild variant={nearLimit ? 'default' : 'outline'}><Link href="/dashboard/upgrade">Request an upgrade</Link></Button>
    </div>
    {usage.subscription_active===false&&<p role="status" className="rounded-xl border border-border bg-muted p-4 text-sm">Your trial or paid period has ended. Request payment details to continue answering questions. You can still review and delete your data.</p>}
    {nearLimit && <p role="status" className="rounded-xl border border-primary/25 bg-secondary p-4 text-sm text-secondary-foreground">
      {messages.used >= messages.limit
        ? (periodic?'Your question allowance is used up. Request a plan or prepaid capacity to continue.':'You’ve reached today’s message limit. Chat resumes at the reset time shown above.')
        : `You’ve used ${Math.floor(messages.used * 100 / Math.max(1,messages.limit))}% of your ${periodic?'period':'daily'} messages. Request an upgrade if you regularly need more room.`}
    </p>}
    <div className="workspace-usage-grid">
      {allowances.map(({ title, allowance: { used, limit }, icon: Icon, detail }) => (
        <section key={title} className={dashboardCard + ' space-y-3'}>
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Icon size={17} className="text-primary" aria-hidden="true"/>{title}</h2>
          <p className="text-3xl font-semibold tabular-nums">{used} <span className="text-base font-normal text-muted-foreground">of {limit} used</span></p>
          <progress className="usage-progress" aria-label={title} value={Math.min(used, limit)} max={Math.max(1,limit)}/>
          <p className="text-sm font-medium">{Math.max(0, limit - used)} left</p>
          <p className="text-sm text-muted-foreground">{detail}</p>
        </section>
      ))}
    </div>
  </div>
}
