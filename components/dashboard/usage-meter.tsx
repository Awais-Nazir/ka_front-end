'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import { watchUsageChanges } from '@/lib/usage'

type Allowance = { used: number; limit: number }
type Usage = {
  messages: Allowance
  uploads: Allowance
  stored_pdf_pages: Allowance
  resets_at: string
  time_zone: string
}

export function UsageMeter() {
  const api = useApiClient()
  const [usage, setUsage] = useState<Usage | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [savingZone, setSavingZone] = useState(false)
  const request = useRef(0)
  const refresh = useCallback(async () => {
    const id = ++request.current
    try {
      const { data } = await api.get<Usage>('/usage')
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

  async function changeZone(timeZone: string) {
    setSavingZone(true)
    try {
      await api.patch('/usage/time-zone', { time_zone: timeZone })
      await refresh()
    } catch (error) {
      toast.error(handleApiError(error).message)
    } finally {
      setSavingZone(false)
    }
  }

  if (!usage || unavailable) {
    return (
      <div className="shrink-0 border-b bg-card px-5 py-2 text-xs text-muted-foreground" role="status">
        {unavailable ? 'Usage is temporarily unavailable.' : 'Loading usage…'}
      </div>
    )
  }

  const { messages, uploads, stored_pdf_pages: pages, time_zone: zone } = usage
  const reset = new Intl.DateTimeFormat(undefined, {
    timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(usage.resets_at))
  const zones = [...new Set([zone, 'UTC', Intl.DateTimeFormat().resolvedOptions().timeZone, ...(Intl.supportedValuesOf?.('timeZone') ?? [])])]

  return (
    <section aria-label="Workspace allowance" className="shrink-0 border-b bg-card px-5 py-2.5 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
        <div className="flex min-w-44 items-center gap-2">
          <span><strong>{messages.used} / {messages.limit}</strong> messages</span>
          <progress className="h-1.5 w-14 accent-primary" aria-label="Daily messages used" value={messages.used} max={messages.limit} />
        </div>
        <span className="text-muted-foreground">{uploads.used} / {uploads.limit} uploads</span>
        <span className="text-muted-foreground">{pages.used} / {pages.limit} PDF pages</span>
        <span className="text-muted-foreground">Resets {reset}</span>
        <select
          aria-label="Allowance time zone"
          className="max-w-full rounded border bg-background px-1.5 py-0.5"
          value={zone}
          disabled={savingZone}
          onChange={event => void changeZone(event.target.value)}
        >
          {zones.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
    </section>
  )
}
