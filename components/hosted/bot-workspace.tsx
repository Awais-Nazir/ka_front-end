'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, Copy, FileText, Link2, MessageCircle, Settings2 } from 'lucide-react'
import { dashboardCard as panel, dashboardInput as inputClass, dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { useDocuments } from '@/lib/documents-context'
import { handleApiError } from '@/lib/api'
import { hostedAnswer, HostedRequestError, type AskHosted, type ChatProfile, type ConnectHosted, type HostedSession } from '@/lib/hosted'
import { notifyUsageChanged } from '@/lib/usage'
import { isWidgetAccent, widgetAccents } from '@/lib/widget'
import { AccentPicker } from './accent-picker'
import { HostedConversation } from './conversation'
import { ChatbotHeader } from './chatbot-header'
import { WebsiteWidget } from './widget-settings'

interface BotSettings extends ChatProfile {
  source_ids: string[]
  revision: string
  hosted_slug: string | null
  enabled: boolean
  paused: boolean
  can_publish: boolean
}

export function BotWorkspace({ view = 'setup' }: { view?: 'setup' | 'website' | 'appearance' }) {
  const api = useApiClient()
  const { getToken } = useAuth()
  const { documents, isLoading: loadingDocuments, error: documentsError, fetchDocuments } = useDocuments()
  const [saved, setSaved] = useState<BotSettings>()
  const [form, setForm] = useState<BotSettings>()
  const [confirmed, setConfirmed] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [feedbackInShare, setFeedbackInShare] = useState(false)
  const linkField = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setWorking(true)
    setError('')
    setNotice('')
    try {
      const { data } = await api.get<BotSettings>('/bot', { timeout: 15000 })
      setSaved(data)
      setForm(data)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setWorking(false)
    }
  }, [api])

  useEffect(() => {
    void load()
    if (view === 'setup') void fetchDocuments()
  }, [load, fetchDocuments, view])

  const waitingForDocuments = view === 'setup' && documents.some(document =>
    document.status === 'PENDING' || document.status === 'PROCESSING')
  useEffect(() => {
    if (!waitingForDocuments) return
    const timer = window.setInterval(() => {
      if (!document.hidden) void fetchDocuments()
    }, 4000)
    return () => window.clearInterval(timer)
  }, [fetchDocuments, waitingForDocuments])

  const connectPreview = useCallback<ConnectHosted>(async signal => {
    try {
      const { data } = await api.post<HostedSession>('/bot/preview', {}, { signal })
      return data
    } catch (cause) {
      throw new HostedRequestError(handleApiError(cause).message)
    }
  }, [api])
  const askPreview = useCallback<AskHosted>(async (session, message, signal, onProgress) => {
    try {
      return await hostedAnswer('/bot/preview/chat', { session, message }, signal, onProgress, getToken)
    } finally {
      notifyUsageChanged()
    }
  }, [getToken])

  const ready = documents.filter(document => document.status === 'READY')
  const header = view === 'appearance' ? <>
    <Link href="/dashboard/settings" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft size={16} />Settings</Link>
    <PageHeader title="Chat appearance" description="Help visitors recognize your business and know where to go for more help." />
  </> : <ChatbotHeader view={view} />
  if (!form || !saved) {
    return <div className={dashboardPage}>
      {header}
      {error ? <><p role="alert">{error}</p><Button variant="outline" onClick={load}>Try again</Button></>
        : <p role="status" className="text-muted-foreground">Loading chatbot settings…</p>}
    </div>
  }

  const appearanceChanged = form.display_name !== saved.display_name || form.greeting !== saved.greeting
    || form.fallback_message !== saved.fallback_message
    || form.subtitle !== saved.subtitle || form.hosted_accent !== saved.hosted_accent
  const sourcesChanged = form.source_ids.length !== saved.source_ids.length
    || form.source_ids.some(id => !saved.source_ids.includes(id))
  const newSources = form.source_ids.some(id => !saved.source_ids.includes(id))
  const href = saved.enabled && saved.hosted_slug ? '/c/' + saved.hosted_slug : ''
  const shareLink = href ? new URL(href, window.location.origin).href : ''
  const hasSources = saved.source_ids.length > 0
  const published = !!shareLink && hasSources && !saved.paused && saved.can_publish
  const publishHint = saved.paused ? 'Public chat is paused across Folio.'
    : !saved.can_publish ? 'Verify your sign-in email before publishing.'
      : sourcesChanged ? 'Save your document changes before publishing.'
        : !hasSources ? 'Choose and save a document before publishing.'
          : ''
  const previewAccent = isWidgetAccent(form.hosted_accent) ? form.hosted_accent : 'blue'

  function update(field: 'display_name' | 'subtitle' | 'greeting' | 'fallback_message', value: string) {
    setForm(current => current && ({ ...current, [field]: value }))
  }

  function selectSource(id: string, checked: boolean) {
    setForm(current => current && ({
      ...current,
      source_ids: checked ? [...current.source_ids, id] : current.source_ids.filter(source => source !== id),
    }))
    setConfirmed(false)
  }

  async function changeSettings(enabled?: boolean) {
    if (!form) return
    setWorking(true)
    setFeedbackInShare(enabled !== undefined)
    setNotice('')
    setError('')
    try {
      const { data } = enabled === undefined
        ? await api.put<BotSettings>('/bot', {
            display_name: form.display_name, greeting: form.greeting, fallback_message: form.fallback_message,
            subtitle: form.subtitle, hosted_accent: form.hosted_accent,
            source_ids: form.source_ids, confirm_public: confirmed, revision: form.revision,
          }, { timeout: 15000 })
        : await api.put<BotSettings>('/bot/hosted-link', { enabled }, { timeout: 15000 })
      setSaved(data)
      setForm(data)
      setConfirmed(false)
      setConfirmOff(false)
      setNotice(enabled === undefined ? view === 'appearance' ? 'Chat appearance saved.' : 'Visitor documents saved.'
        : enabled ? 'Shareable link is ready.' : 'Shareable link is off.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setWorking(false)
    }
  }

  async function copyLink() {
    setFeedbackInShare(true)
    setError('')
    setNotice('')
    try {
      await navigator.clipboard.writeText(shareLink)
      setNotice('Link copied.')
    } catch {
      linkField.current?.select()
      setError('Select the link and copy it manually.')
    }
  }

  function feedback() {
    return <>
      {error && <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{error}</p>
        <Button type="button" variant="outline" size="sm" onClick={load} disabled={working}>Reload settings</Button></div>}
      {notice && <p role="status" className="text-sm text-secondary-foreground">{notice}</p>}
    </>
  }

  if (view === 'website') return <div className={dashboardPage}>
    {header}
    <WebsiteWidget hasSources={hasSources} canPublish={saved.can_publish} paused={saved.paused} />
  </div>

  if (view === 'appearance') return <div className={dashboardPage}>
    {header}
    <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
      <form className={panel} onSubmit={event => { event.preventDefault(); void changeSettings() }}>
        <fieldset disabled={working} className="min-w-0 space-y-5">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Chat details</h2>
            <p className="text-sm text-muted-foreground">These details appear on your shareable link and website bubble.</p>
            <label className="block space-y-1 text-sm font-medium">Chat name
              <input className={inputClass} maxLength={100} value={form.display_name} onChange={event => update('display_name', event.target.value)} />
            </label>
            <label className="block space-y-1 text-sm font-medium">Subtitle <span className="font-normal text-muted-foreground">(optional)</span>
              <input className={inputClass} maxLength={100} placeholder="For example, bookings and opening hours"
                value={form.subtitle ?? ''} onChange={event => update('subtitle', event.target.value)} />
            </label>
            <label className="block space-y-1 text-sm font-medium">Greeting
              <textarea className={inputClass} rows={2} maxLength={300} value={form.greeting} onChange={event => update('greeting', event.target.value)} />
            </label>
            <label className="block space-y-1 text-sm font-medium">When the chat can’t answer
              <textarea className={inputClass} rows={2} maxLength={300} value={form.fallback_message} onChange={event => update('fallback_message', event.target.value)} />
              <span className="block text-xs font-normal text-muted-foreground">Include a public phone number or another way to contact your business.</span>
            </label>
          </div>
          <div className="space-y-2 border-t border-border pt-5">
            <AccentPicker label="Shareable link color" value={form.hosted_accent ?? 'blue'}
              onChange={accent => setForm(current => current && ({ ...current, hosted_accent: accent }))} />
            <p className="text-xs text-muted-foreground">Your website bubble has a separate color setting.</p>
          </div>
          {feedback()}
          <Button type="submit" disabled={working || !appearanceChanged}>{working ? 'Saving…' : 'Save appearance'}</Button>
        </fieldset>
      </form>
      <div className="space-y-5">
        <div className={panel + ' space-y-3'}>
          <h2 className="text-lg font-semibold">How visitors will see it</h2>
          <div className="rounded-xl border bg-background p-4" style={{ borderTop: `4px solid ${widgetAccents[previewAccent].color}` }}>
            <p className="wrap-anywhere font-semibold">{form.display_name || 'Visitor chat'}</p>
            <p className="wrap-anywhere text-sm text-muted-foreground">{form.subtitle}</p>
            <p className="mt-3 wrap-anywhere rounded-xl bg-muted p-3 text-sm" dir="auto">{form.greeting || 'Hi! How can I help?'}</p>
          </div>
        </div>
        <WebsiteWidget hasSources={hasSources} canPublish={saved.can_publish} paused={saved.paused} appearanceOnly />
      </div>
    </div>
  </div>

  return <div className={dashboardPage}>
    {header}
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-5">
        <form className={panel} onSubmit={event => { event.preventDefault(); void changeSettings() }}>
          <fieldset disabled={working} className="min-w-0 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">1. Choose documents</h2>
              <p className="text-sm text-muted-foreground">Visitors can ask about the documents you select here. They may see excerpts and file names.</p>
            </div>
            {loadingDocuments && !documents.length ? <p className="text-sm text-muted-foreground" role="status">Loading documents…</p>
              : documentsError ? <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{documentsError}</p>
                <Button type="button" variant="outline" onClick={() => void fetchDocuments()}>Try again</Button></div>
                : ready.length === 0 ? <div className="space-y-3 rounded-lg bg-muted p-4">
                  <p className="text-sm">{waitingForDocuments ? 'We’re getting your PDFs ready. You can stay here while they finish.'
                    : documents.length ? 'There are no ready PDFs. Check the file status in your library.'
                      : 'Start with a PDF of your hours, services, policies, or common questions.'}</p>
                  <Button asChild variant="outline"><Link href="/dashboard/documents">Open document library <ArrowRight aria-hidden="true" /></Link></Button>
                </div> : <ul className="divide-y divide-border rounded-lg border border-border">
                  {ready.map(document => <li key={document.id}>
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 px-3 py-3 text-sm">
                      <input type="checkbox" checked={form.source_ids.includes(document.id)} onChange={event => selectSource(document.id, event.target.checked)}
                        className="mt-0.5 size-4 shrink-0 accent-primary" />
                      <FileText size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 wrap-anywhere">{document.original_name}</span>
                    </label>
                  </li>)}
                </ul>}
            {newSources && <label className="flex items-start gap-3 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
              <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
              I confirm these documents can be shared with visitors.
            </label>}
            {hasSources && !form.source_ids.length && <p className="text-sm text-muted-foreground">Saving without documents will turn off your shareable link and website bubble.</p>}
            {ready.length > 0 && !documentsError && <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={!sourcesChanged || (newSources && !confirmed)}>{working ? 'Saving…' : 'Save documents'}</Button>
              <span className="text-sm text-muted-foreground">{saved.source_ids.length} selected and saved</span>
            </div>}
            {!feedbackInShare && feedback()}
          </fieldset>
        </form>
        <section className={panel + ' space-y-3'} aria-label="Try your chat">
          <h2 className="flex items-center gap-2 text-lg font-semibold">2. Try your chat</h2>
          {showPreview && hasSources ? <HostedConversation key={saved.revision} connect={connectPreview} ask={askPreview} preview />
            : <>
              <p className="text-sm text-muted-foreground">Ask a question a visitor might ask. Preview messages use your daily allowance.</p>
              <Button variant="outline" disabled={!hasSources} onClick={() => setShowPreview(true)}><MessageCircle aria-hidden="true" />Start preview</Button>
              {!hasSources && <p className="text-sm text-muted-foreground">Save a document to open the preview.</p>}
            </>}
        </section>
      </div>

      <div className="space-y-5">
        <section className={panel + ' space-y-4'} aria-label="Share your chat">
          <h2 className="text-lg font-semibold">3. Share your chat</h2>
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Link2 size={18} aria-hidden="true" /></span>
            <div className="space-y-1">
              <h3 className="font-semibold">Shareable link</h3>
              <p className="text-sm text-muted-foreground">{published ? 'Live · Anyone with the link can ask a question.' : 'Send the link by WhatsApp, email, or text. Works without a website.'}</p>
            </div>
          </div>
          {published && <>
            <input ref={linkField} className={inputClass + ' text-sm'} aria-label="Public chat URL" readOnly value={shareLink} onFocus={event => event.target.select()} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={copyLink}><Copy aria-hidden="true" />Copy link</Button>
              <Button asChild variant="outline"><a href={href} target="_blank" rel="noreferrer">Open chat <ArrowUpRight aria-hidden="true" /></a></Button>
              <Button asChild variant="outline"><a href={'https://wa.me/?text=' + encodeURIComponent(shareLink)} target="_blank" rel="noreferrer">Share on WhatsApp</a></Button>
            </div>
          </>}
          {saved.enabled ? confirmOff ? <div className="space-y-2 rounded-lg bg-muted p-3">
            <p className="text-sm">The current link will stop working. Publishing again gives you a new link.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="destructive" disabled={working || sourcesChanged} onClick={() => void changeSettings(false)}>Confirm turn off</Button>
              <Button variant="outline" disabled={working} onClick={() => setConfirmOff(false)}>Cancel</Button>
            </div>
          </div> : <Button variant="ghost" disabled={working || sourcesChanged} onClick={() => setConfirmOff(true)}>Turn off link</Button>
            : <Button disabled={working || !!publishHint} onClick={() => void changeSettings(true)}>Publish link</Button>}
          {publishHint && <p className="text-sm text-muted-foreground">{publishHint}</p>}
          {feedbackInShare && feedback()}
          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="font-semibold">Website chat bubble</h3>
            <p className="text-sm text-muted-foreground">Add the same chat to your website. You can follow the steps yourself or send them to your web editor.</p>
            <Button asChild variant="outline"><Link href="/dashboard/chatbot/website">Set up website bubble <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </section>
        <Button asChild variant="ghost"><Link href="/dashboard/settings/appearance"><Settings2 aria-hidden="true" />Edit chat appearance</Link></Button>
      </div>
    </div>
  </div>
}
