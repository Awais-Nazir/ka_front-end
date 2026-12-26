'use client'

import { publishingMessage, type PublishingPause } from '@/lib/publishing'
import { useUnsaved } from '@/components/dashboard/workflow'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { visitorOrigin } from '@/lib/folio-seo'
import { ArrowUpRight, Check, CircleHelp, Globe2, RefreshCw } from 'lucide-react'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { Button } from '@/components/ui/button'
import { dashboardCard, dashboardInput } from '@/components/dashboard/page-header'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import type { ChatProfile } from '@/lib/hosted'
import { isWidgetIcon, widgetColor, widgetIcons, type WidgetAccent, type WidgetIcon } from '@/lib/widget'
import { AccentPicker } from './accent-picker'
import { AppearancePreview } from './appearance-preview'
import { InstallGuide } from './install-guide'
import { WidgetGlyph } from './widget-glyph'

interface WidgetSettings {
  public_id: string
  origin: string | null
  allow_www_alias?: boolean
  accent: WidgetAccent
  hosted_accent?: WidgetAccent
  icon?: WidgetIcon
  enabled: boolean
  revision: string
  last_seen_at: string | null
}

export function WebsiteWidget({
  hasSources, canPublish, paused, pauseReason, appearance,
}: {
  hasSources: boolean
  canPublish: boolean
  paused: boolean
  pauseReason?: PublishingPause
  appearance?: ChatProfile
}) {
  const api = useApiClient()
  const [saved, setSaved] = useState<WidgetSettings>()
  const [website, setWebsite] = useState('')
  const [allowWwwAlias, setAllowWwwAlias] = useState(false)
  const [accent, setAccent] = useState<WidgetAccent>('blue')
  const [icon, setIcon] = useState<WidgetIcon>('chat')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [feedbackInStatus, setFeedbackInStatus] = useState(false)

  function applySettings(settings: WidgetSettings) {
    setSaved(settings)
    setWebsite(settings.origin ?? '')
    setAllowWwwAlias(settings.allow_www_alias ?? false)
    setAccent(settings.accent)
    setIcon(isWidgetIcon(settings.icon) ? settings.icon : 'chat')
  }

  const load = useCallback(async (check = false, signal?: AbortSignal) => {
    setBusy(true)
    setFeedbackInStatus(check)
    setError('')
    setNotice('')
    try {
      const { data } = await api.get<WidgetSettings>('/bot/widget', { timeout: 15000, signal })
      if (signal?.aborted) return
      applySettings(data)
      if (check) setNotice(data.last_seen_at ? 'Installation status updated.' : 'No visit recorded yet. Open the published site, then check again.')
    } catch (cause) {
      if (!signal?.aborted) setError(handleApiError(cause).message)
    } finally {
      if (!signal?.aborted) setBusy(false)
    }
  }, [api])

  useEffect(() => {
    const controller = new AbortController()
    void load(false, controller.signal)
    return () => controller.abort()
  }, [load])

  async function save(enabled: boolean, status: string, fromStatus = false) {
    if (!saved) return
    setBusy(true)
    setFeedbackInStatus(fromStatus)
    setError('')
    setNotice('')
    try {
      const { data } = await api.put<WidgetSettings>('/bot/widget', {
        website, accent, icon, enabled, revision: saved.revision, allow_www_alias: allowWwwAlias,
        ...(appearance && { apply_to_chat: true }),
      }, { timeout: 15000 })
      applySettings(data)
      setNotice(status)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  const unsaved = !!saved && (website.trim() !== (saved.origin ?? '') ||
    allowWwwAlias !== (saved.allow_www_alias ?? false) ||
    accent !== saved.accent || icon !== (isWidgetIcon(saved.icon) ? saved.icon : 'chat'))
  useUnsaved(unsaved)
  const title = appearance ? 'Shared chat theme' : 'Website widget'
  if (!saved) return <section className={dashboardCard + ' space-y-3'}>
    <h2 className="text-lg font-semibold">{title}</h2>
    {error ? <>
      <p role="alert" className="text-sm text-destructive">{error}</p>
      <Button variant="outline" disabled={busy} onClick={() => void load()}>Try again</Button>
    </> : <p role="status" className="text-sm text-muted-foreground">Loading website settings…</p>}
  </section>

  const feedback = <>
    {error && <div className="space-y-2">
      <p role="alert" className="text-sm text-destructive">{error}</p>
      <Button variant="outline" size="sm" disabled={busy} onClick={() => void load()}>Reload saved settings</Button>
    </div>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
  </>
  const hostedAccent = saved.hosted_accent ?? appearance?.hosted_accent
  const needsThemeSave = accent !== saved.accent || icon !== (saved.icon ?? 'chat')
    || widgetColor(accent) !== widgetColor(hostedAccent)
  if (appearance) return <section className={dashboardCard + ' space-y-4'}>
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="text-sm text-muted-foreground">Your color and icon apply to the website widget and the shareable link.</p>
    <AccentPicker label="Chat color" value={accent} onChange={setAccent} disabled={busy} />
    <fieldset disabled={busy}>
      <legend className="mb-2 text-sm font-medium">Chat icon</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(widgetIcons).map(([key, { label }]) => (
          <Button key={key} type="button" size="icon" variant={icon === key ? 'secondary' : 'outline'}
            aria-label={label} aria-pressed={icon === key} title={label}
            onClick={() => { if (isWidgetIcon(key)) setIcon(key) }}><WidgetGlyph icon={key as WidgetIcon} size={20} /></Button>
        ))}
      </div>
    </fieldset>
    {feedback}
    <Button type="button" disabled={busy || !needsThemeSave}
      onClick={() => void save(saved.enabled, 'Theme saved for both chats.')}>Save shared theme</Button>
    <AppearancePreview profile={appearance} accent={accent} icon={icon} host={saved.origin ? new URL(saved.origin).host : null} />
  </section>

  const enabled = saved.enabled
  const canEnable = hasSources && canPublish && !paused
  const addressEdited = website.trim() !== (saved.origin ?? '')
  const edited = addressEdited || allowWwwAlias !== (saved.allow_www_alias ?? false)
  const initialSetup = !saved.origin && !!website.trim() && canEnable
  const active = enabled && canEnable
  const scriptUrl = saved.origin
    ? new URL('/folio-widget.js', visitorOrigin(window.location.origin)).href
    : ''
  const host = saved.origin ? new URL(saved.origin).host : ''
  const lastSeen = saved.last_seen_at && new Date(saved.last_seen_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

  return <div className="mx-auto grid w-full max-w-2xl gap-5">
    <p className="text-sm leading-relaxed">Add a chat button to the bottom corner of your website. Save your site address, paste the code into your website editor, then check the published page.</p>
    {(!hasSources || !canPublish || paused) && <section className={dashboardCard + ' space-y-3'}>
      <h2 className="font-semibold">Before customers can chat</h2>
      <p className="text-sm">{paused ? publishingMessage(pauseReason) : !hasSources ? 'Add your business information and test an answer. You can install website chat without publishing a chat link.' : 'Verify your sign-in email to turn on website chat.'}</p>
      <Button asChild variant="outline"><Link href={hasSources || paused ? '/dashboard/settings' : '/onboarding'}>{hasSources || paused ? 'Account settings' : 'Continue setup'}</Link></Button>
    </section>}
    <div className="space-y-5">
      <details key={host} open={!saved.origin} className={dashboardCard + ' space-y-4'}>
        <summary className="cursor-pointer wrap-anywhere text-base font-semibold">{host ? '1. Website · ' + host : '1. Enter your website address'}</summary>
        <p id="website-address-help" className="text-sm text-muted-foreground">Open your live homepage and copy the address from the browser. Keep <code>www</code> if the browser shows it.</p>
        <form className="space-y-3" onSubmit={event => {
          event.preventDefault()
          if (initialSetup) return
          const nextEnabled = (enabled || initialSetup) && !!website.trim()
          void save(nextEnabled, initialSetup ? 'Website saved. Copy the code below and publish it on your site.' : 'Website address saved.')
        }}>
          <label className="block space-y-1 text-sm font-medium">Website address
            <input value={website} maxLength={2048} onChange={event => {
              setWebsite(event.target.value)
              setAllowWwwAlias(false)
              setNotice('')
            }}
              aria-describedby="website-address-help" placeholder="https://www.example.com" autoCapitalize="none" autoComplete="url"
              spellCheck={false} inputMode="url" disabled={busy} className={dashboardInput + ' mt-1'} />
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" disabled={busy || !website.trim()} checked={allowWwwAlias}
              onChange={event => { setAllowWwwAlias(event.target.checked); setNotice('') }} />
            <span>My website uses both the address with <code>www</code> and the address without it.</span>
          </label>
          {addressEdited && saved.origin && <p className="text-sm text-muted-foreground">
            {website.trim() ? 'Saving a different website address changes where your chat can appear.' : 'Removing the address turns off the website chat.'}
          </p>}
           {initialSetup ? <ConfirmButton label="Save and enable chat" disabled={busy}
            description="Visitors to this website can ask questions about your saved visitor documents once the widget is installed."
            onConfirm={() => void save(true, 'Website chat enabled. Add the code below to your site.')} />
            : <Button disabled={!edited || busy}>{busy ? 'Saving…' : 'Save website address'}</Button>}
        </form>
      </details>
      {!feedbackInStatus && feedback}

      <section className={dashboardCard + ' space-y-4'}>
        <h2 className="text-lg font-semibold">2. Add the code to your site</h2>
        {edited ? <p role="status">Save your changes to see the code for this website.</p> : scriptUrl ? <InstallGuide key={host} scriptUrl={scriptUrl} botId={saved.public_id} host={host} />
          : <p className="text-sm text-muted-foreground">After you save your address, copy the code here. Paste it in your site’s footer before <code>&lt;/body&gt;</code> or copy instructions for your developer.</p>}
      </section>
    </div>

    <div className="space-y-5">
      <section className={dashboardCard + ' space-y-4'} aria-labelledby="widget-status-heading">
        <h2 id="widget-status-heading" className="text-lg font-semibold">3. Check your installation</h2>
        <div className="flex items-start gap-3 rounded-xl bg-muted p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card text-primary">
            {active && lastSeen ? <Check size={19} aria-hidden="true" /> : <Globe2 size={19} aria-hidden="true" />}
          </span>
          <div className="min-w-0 space-y-1 text-sm" aria-live="polite">
            <p className="font-semibold">{paused ? 'Paused across Folio' : active ? lastSeen ? 'Installation seen' : 'Waiting for your website' : 'Website chat is off'}</p>
            {lastSeen && <p className="wrap-anywhere text-muted-foreground">Last seen{saved.allow_www_alias ? '' : ` on ${host}`} · <time dateTime={saved.last_seen_at ?? undefined}>{lastSeen}</time></p>}
            {active && !lastSeen && <p className="text-muted-foreground">Folio will record a visit when website chat loads on your site.</p>}
          </div>
        </div>
        {active ? <>
          <p className="text-sm text-muted-foreground">After publishing the code, open your live website, look for the chat button in the bottom-right corner, and check the status here.</p>
          <div className="flex flex-wrap gap-2">
            {saved.origin && <Button asChild variant="link"><a href={saved.origin} target="_blank" rel="noreferrer">Open website <ArrowUpRight aria-hidden="true" /></a></Button>}
            <Button type="button" disabled={edited || busy} onClick={() => void load(true)}><RefreshCw aria-hidden="true" />Check installation</Button>
          </div>
        </> : <p className="text-sm text-muted-foreground">
          {paused ? publishingMessage(pauseReason)
            : !canPublish ? 'Verify your sign-in email before enabling website chat.'
              : !hasSources ? <> <Link className="font-medium text-primary underline" href="/dashboard/chatbot">Choose a visitor document</Link> before enabling website chat.</>
                : saved.origin ? 'Enable website chat before checking your installation.' : 'Save your website address to start.'}
        </p>}
        {(enabled || saved.origin) && <ConfirmButton quiet disabled={edited || busy || (!enabled && !canEnable)}
          label={enabled ? 'Pause website chat' : 'Enable website chat'}
          description={enabled ? 'Visitors will lose access to the chat on your website until you enable it again.' : 'Visitors to your website can ask questions about your selected documents.'}
          onConfirm={() => void save(!enabled, enabled ? 'Website chat paused.' : 'Website chat enabled.', true)} />}
        {feedbackInStatus && feedback}
      </section>
      <section className={dashboardCard + ' space-y-3'}>
        <details className="space-y-3">
          <summary className="cursor-pointer rounded py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring"><CircleHelp size={16} className="mr-1 inline text-primary" aria-hidden="true"/> Chat button missing?</summary>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Check the address after your site opens. <code>www.example.com</code> and <code>example.com</code> are different website addresses.</li>
            <li>Open the published page in a private window. Website editor previews and blocking extensions can hide the button.</li>
            <li>Confirm that your site published the code and that your plan allows custom scripts. Clear your site cache if you use one.</li>
          </ul>
        </details>
        <p className="text-sm text-muted-foreground">You can share your chat while you wait for the website installation.</p>
        <Button asChild variant="link"><Link href="/dashboard/chatbot">Go to shareable link</Link></Button>
      </section>
    </div>
  </div>
}
