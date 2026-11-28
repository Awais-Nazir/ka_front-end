'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { dashboardCard, dashboardInput } from './page-header'
import type { Usage } from './usage-meter'

export function SettingsForm() {
  const api = useApiClient()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [savedZone, setSavedZone] = useState('')
  const [zone, setZone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async (signal?: AbortSignal) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.get<Usage>('/usage', { timeout: 15000, signal })
      setSavedZone(data.time_zone)
      setZone(data.time_zone)
    } catch (cause) {
      if (!signal?.aborted) setError(handleApiError(cause).message)
    } finally {
      if (!signal?.aborted) setBusy(false)
    }
  }, [api])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  async function saveZone() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data } = await api.patch<Usage>('/usage/time-zone', { time_zone: zone }, { timeout: 15000 })
      setSavedZone(data.time_zone)
      setZone(data.time_zone)
      setNotice('Time zone saved.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const zones = [...new Set(['UTC', savedZone, browserZone, ...(Intl.supportedValuesOf?.('timeZone') ?? [])])].filter(Boolean).sort()

  return <div className="grid gap-5 lg:grid-cols-2">
    <section className={dashboardCard + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Account</h2>
      <dl className="space-y-1 text-sm">
        <dt className="text-muted-foreground">Signed in as</dt>
        <dd className="wrap-anywhere font-medium">{user?.full_name || user?.email}</dd>
        {user?.full_name && <dd className="wrap-anywhere text-muted-foreground">{user.email}</dd>}
      </dl>
    </section>
    <section className={dashboardCard + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Chat appearance</h2>
      <p className="text-sm text-muted-foreground">Change your chatbot’s name, greeting, contact message, and colors.</p>
      <Button asChild variant="outline"><Link href="/dashboard/settings/appearance">Edit chat appearance</Link></Button>
    </section>
    <section id="time-zone" className={dashboardCard + ' scroll-mt-4 space-y-3'}>
      <h2 className="text-lg font-semibold">Daily reset</h2>
      <p id="reset-help" className="text-sm text-muted-foreground">Message and upload allowances reset at midnight in your workspace time zone. If you’ve already used today’s allowance, your new time zone applies after the current reset.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      {savedZone ? <form className="space-y-3" onSubmit={event => { event.preventDefault(); void saveZone() }}>
        <div>
          <label htmlFor="daily-reset-time-zone" className="block text-sm font-medium">Time zone</label>
          <select id="daily-reset-time-zone" className={dashboardInput + ' mt-1'} aria-describedby="reset-help" value={zone} disabled={busy}
            onChange={event => { setZone(event.target.value); setNotice('') }}>
            {zones.map(value => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || zone === savedZone}>{busy ? 'Saving…' : 'Save time zone'}</Button>
          {browserZone !== zone && <Button type="button" variant="outline" disabled={busy}
            onClick={() => { setZone(browserZone); setNotice('') }}>Use device time zone</Button>}
        </div>
      </form> : error ? <Button variant="outline" onClick={() => void load()} disabled={busy}>Try again</Button>
        : <p role="status" className="text-sm text-muted-foreground">Loading time zone…</p>}
    </section>
    {isAdmin && <PublicChatControls />}
  </div>
}

function PublicChatControls() {
  const api = useApiClient()
  const [paused, setPaused] = useState<boolean>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    setError('')
    try {
      const { data } = await api.get<{ paused: boolean }>('/admin/public-bots', { signal, timeout: 15000 })
      setPaused(data.paused)
    } catch (cause) {
      if (!signal?.aborted) setError(handleApiError(cause).message)
    }
  }, [api])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  async function changeStatus() {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.put<{ paused: boolean }>('/admin/public-bots', { paused: !paused }, { timeout: 15000 })
      setPaused(data.paused)
      setConfirming(false)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  return <section className={dashboardCard + ' space-y-3'}>
    <h2 className="text-lg font-semibold">Public chat controls</h2>
    <p className="text-sm text-muted-foreground">This applies to all shareable links and website bubbles across Folio.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {paused === undefined ? error ? <Button variant="outline" onClick={() => void load()}>Try again</Button>
      : <p role="status" className="text-sm text-muted-foreground">Loading public chat status…</p>
      : <>
        <p role="status" className="text-sm font-medium">{paused ? 'Public chats are paused.' : 'Public chats are available.'}</p>
        {confirming ? <div className="flex flex-wrap gap-2">
          <Button variant="destructive" disabled={busy} onClick={() => void changeStatus()}>Confirm pause</Button>
          <Button variant="outline" disabled={busy} onClick={() => setConfirming(false)}>Cancel</Button>
        </div> : <Button variant="outline" disabled={busy} onClick={() => paused ? void changeStatus() : setConfirming(true)}>
          {paused ? 'Resume all public chats' : 'Pause all public chats'}
        </Button>}
      </>}
  </section>
}
