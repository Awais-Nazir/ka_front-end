'use client'

import { useCallback, useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { clerkEnabled } from '@/lib/auth-mode'
import { dashboardCard, dashboardInput } from './page-header'
import { ThemeSwitch } from '@/components/theme-switch'

export function SettingsForm() {
  const { user } = useAuth()
  const { forcedTheme } = useTheme()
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
      {clerkEnabled && <DeleteAccount />}
    </section>
    {!forcedTheme && <section className={dashboardCard + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Workspace display</h2>
      <p className="text-sm text-muted-foreground">Choose light, dark, or your device’s color mode.</p>
      <ThemeSwitch showLabel />
    </section>}
    {isAdmin && <PublicChatControls />}
  </div>
}

function DeleteAccount() {
  const id = useId()
  const api = useApiClient()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    if (confirmation !== 'DELETE' || busy) return
    setBusy(true)
    setError('')
    try {
      await api.post('/account/deletion', { confirmation }, { timeout: 15000 })
    } catch (cause) {
      setError(handleApiError(cause).message)
      setBusy(false)
      return
    }
    try {
      await logout()
    } catch {
      window.location.replace('/')
    }
  }

  return <AlertDialog open={open} onOpenChange={next => {
    if (busy) return
    setOpen(next)
    setConfirmation('')
    setError('')
  }}>
    <AlertDialogTrigger asChild>
      <Button variant="ghost" className="mt-1 text-destructive">Delete account</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Permanently delete your Folio account?</AlertDialogTitle>
        <AlertDialogDescription>
          Your public chats will turn off immediately. Folio will remove your account, uploaded documents, and chats. Encrypted backups expire on their normal schedule.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); void submit() }}>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor={id}>Type DELETE to confirm</label>
          <input id={id} className={dashboardInput} value={confirmation} onChange={event => setConfirmation(event.target.value)}
            disabled={busy} autoComplete="off" spellCheck={false} />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={busy}>Cancel</AlertDialogCancel>
          <Button type="submit" variant="destructive" disabled={busy || confirmation !== 'DELETE'}>
            {busy ? 'Requesting deletion…' : 'Permanently delete'}
          </Button>
        </AlertDialogFooter>
      </form>
    </AlertDialogContent>
  </AlertDialog>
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
