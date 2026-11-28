'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { dashboardCard } from './page-header'
import { ThemeSwitch } from '@/components/theme-switch'

export function SettingsForm() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  return <div className="grid gap-5 sm:grid-cols-2">
    <section className={dashboardCard + ' flex flex-wrap items-center justify-between gap-4 sm:col-span-2'}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Chat appearance</h2>
        <p className="text-sm text-muted-foreground">Set the greeting, fallback, and theme for both public chats.</p>
      </div>
      <Button asChild><Link href="/dashboard/settings/appearance">Edit chat appearance</Link></Button>
    </section>
    <section className={dashboardCard + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Account</h2>
      <dl className="space-y-1 text-sm">
        <dt className="text-muted-foreground">Signed in as</dt>
        <dd className="wrap-anywhere font-medium">{user?.full_name || user?.email}</dd>
        {user?.full_name && <dd className="wrap-anywhere text-muted-foreground">{user.email}</dd>}
      </dl>
    </section>
    <section className={dashboardCard + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Workspace display</h2>
      <p className="text-sm text-muted-foreground">Choose light, dark, or your device’s color mode.</p>
      <ThemeSwitch showLabel />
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
