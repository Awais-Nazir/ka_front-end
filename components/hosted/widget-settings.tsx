'use client'

import { useCallback, useEffect, useState } from 'react'
import { Code2, Copy, Globe, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import { widgetAccents, type WidgetAccent } from '@/lib/widget'

interface WidgetSettings {
  public_id: string
  origin: string | null
  accent: WidgetAccent
  enabled: boolean
  revision: string
  last_seen_at: string | null
}

function lastSeen(timestamp: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 60000))
  if (minutes === 0) return 'just now'
  if (minutes < 60) return new Intl.RelativeTimeFormat().format(-minutes, 'minute')
  if (minutes < 1440) return new Intl.RelativeTimeFormat().format(-Math.floor(minutes / 60), 'hour')
  return new Intl.RelativeTimeFormat().format(-Math.floor(minutes / 1440), 'day')
}

export function WebsiteWidget({
  hasSources, canPublish, paused,
}: {
  hasSources: boolean
  canPublish: boolean
  paused: boolean
}) {
  const api = useApiClient()
  const [saved, setSaved] = useState<WidgetSettings>()
  const [website, setWebsite] = useState('')
  const [accent, setAccent] = useState<WidgetAccent>('blue')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.get<WidgetSettings>('/bot/widget', { timeout: 15000 })
      setSaved(data)
      setWebsite(data.origin ?? '')
      setAccent(data.accent)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }, [api])
  useEffect(() => { void load() }, [load, hasSources])

  async function save(enabled: boolean, status: string) {
    if (!saved) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data } = await api.put<WidgetSettings>('/bot/widget', {
        website, accent, enabled, revision: saved.revision,
      }, { timeout: 15000 })
      setSaved(data)
      setWebsite(data.origin ?? '')
      setAccent(data.accent)
      setNotice(status)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  const edited = !!saved && (website !== (saved.origin ?? '') || accent !== saved.accent)
  const canEnable = hasSources && canPublish && !paused && !!saved?.origin
  const snippet = saved?.origin
    ? `<script src="${new URL('/folio-widget.js', window.location.origin).href}" data-folio-bot="${saved.public_id}" defer></script>`
    : ''
  const host = saved?.origin ? new URL(saved.origin).host : ''
  const active = saved?.enabled && hasSources && !paused

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
      setNotice('Website code copied.')
      setError('')
    } catch {
      setError('Select the website code and copy it manually.')
    }
  }

  return <section aria-labelledby="website-widget-heading" className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <Globe size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1">
        <h2 id="website-widget-heading" className="text-lg font-semibold">Website chat bubble</h2>
        <p className="text-sm text-muted-foreground">Add the chat to your site using the public sources above.</p>
      </div>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="text-sm text-secondary-foreground">{notice}</p>}
    {!saved && (error
      ? <Button variant="outline" disabled={busy} onClick={() => void load()}>Try again</Button>
      : <p role="status" className="text-sm text-muted-foreground">Loading website settings…</p>)}
    {saved && <div className="space-y-5">
      <form className="space-y-3" onSubmit={event => {
        event.preventDefault()
        void save(saved.enabled && !!website.trim(), 'Website settings saved.')
      }}>
        <label className="block space-y-1 text-sm font-medium">
          Website address
          <input
            value={website} maxLength={2048} onChange={event => setWebsite(event.target.value)}
            placeholder="https://www.yourclinic.com" autoCapitalize="none" spellCheck={false}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-base"
          />
        </label>
        <p className="text-xs text-muted-foreground">Use the address visitors see, including <code>www</code> if your site uses it. One website address per bot.</p>
        <fieldset disabled={busy}>
          <legend className="mb-2 text-sm font-medium">Bubble color</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(widgetAccents) as WidgetAccent[]).map(key => (
              <button
                key={key} type="button" aria-pressed={accent === key} onClick={() => setAccent(key)}
                className="flex min-h-10 items-center gap-2 rounded-lg border border-border px-2.5 text-sm aria-pressed:border-primary aria-pressed:bg-secondary"
              >
                <span className="size-4 rounded-full" style={{ backgroundColor: widgetAccents[key].color }} aria-hidden="true" />
                {widgetAccents[key].name}
              </button>
            ))}
          </div>
        </fieldset>
        <Button size="sm" variant="outline" disabled={!edited || busy}>Save website settings</Button>
      </form>

      {snippet && <div className="space-y-3 border-t border-border pt-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Code2 size={17} aria-hidden="true" /> Install on your website</h3>
        <p className="text-sm text-muted-foreground">Paste this code into your website’s custom code or footer settings, then publish your website. Your web editor can also install it for you.</p>
        <textarea
          aria-label="Website install code" rows={3} readOnly value={snippet}
          onFocus={event => event.target.select()}
          className="w-full resize-y rounded-lg border border-input bg-background p-3 font-mono text-sm"
        />
        <Button size="sm" variant="outline" onClick={() => void copy()}><Copy aria-hidden="true" /> Copy website code</Button>
      </div>}

      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 break-words text-sm">
            <p className="font-medium">{paused ? 'Paused across Folio' : active ? 'Enabled' : 'Off'}</p>
            <p className="text-muted-foreground" aria-live="polite">
              {saved.last_seen_at
                ? <>Seen on {host} <time dateTime={saved.last_seen_at}>{lastSeen(saved.last_seen_at)}</time></>
                : 'No installation seen yet.'}
            </p>
          </div>
          <Button size="sm" variant="ghost" type="button" disabled={edited || busy} onClick={() => void load()}>
            <RefreshCw aria-hidden="true" /> Refresh status
          </Button>
        </div>
        <Button disabled={edited || busy || (!saved.enabled && !canEnable)}
          onClick={() => void save(!saved.enabled, saved.enabled ? 'Website bubble paused.' : 'Website bubble enabled.')}>
          {saved.enabled ? 'Pause website bubble' : 'Enable website bubble'}
        </Button>
        {!hasSources && <p className="text-xs text-muted-foreground">Save a ready public source before enabling the bubble.</p>}
      </div>
    </div>}
  </section>
}
