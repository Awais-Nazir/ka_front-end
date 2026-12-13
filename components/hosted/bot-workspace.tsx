'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { visitorOrigin } from '@/lib/folio-seo'
import { ArrowRight, ArrowUpRight, Copy, FileText, Globe2, Link2, MessageCircle, Settings2 } from 'lucide-react'
import { BackLink, dashboardCard as panel, dashboardInput as inputClass, dashboardPage, PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { useDocuments } from '@/lib/documents-context'
import { handleApiError } from '@/lib/api'
import { hostedAnswer, HostedRequestError, type AskHosted, type ChatProfile, type ConnectHosted, type HostedSession } from '@/lib/hosted'
import { notifyUsageChanged } from '@/lib/usage'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { HostedConversation } from './conversation'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { ChatbotHeader } from './chatbot-header'
import { WebsiteWidget } from './widget-settings'
import { PendingActivationMessage, useActivation } from '@/lib/activation-context'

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
  const { activation } = useActivation()
  const activationPending = activation?.status === 'pending'
  const { getToken } = useAuth()
  const { documents, isLoading: loadingDocuments, error: documentsError, fetchDocuments } = useDocuments()
  const [saved, setSaved] = useState<BotSettings>()
  const [form, setForm] = useState<BotSettings>()
  const [confirmed, setConfirmed] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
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

  useEffect(() => {
    if (activation?.status !== 'active') return
    const controller = new AbortController()
    void api.get<BotSettings>('/bot', { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return
      // Refresh launch permission without overwriting setup edits in progress.
      setSaved(current => current ? { ...current, can_publish: data.can_publish } : current)
      setForm(current => current ? { ...current, can_publish: data.can_publish } : current)
    }).catch(() => {})
    return () => controller.abort()
  }, [activation?.status, api])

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
    <div className="flex flex-wrap items-center justify-between gap-2">
      <BackLink href="/dashboard/settings">Back to settings</BackLink>
      <Button asChild variant="link" size="sm"><a href="#chat-theme-preview">Jump to preview</a></Button>
    </div>
    <PageHeader title="Chat appearance" description="Set the details and theme your visitors see on your website and shareable link." />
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
    || form.subtitle !== saved.subtitle
  const sourcesChanged = form.source_ids.length !== saved.source_ids.length
    || form.source_ids.some(id => !saved.source_ids.includes(id))
  const newSources = form.source_ids.some(id => !saved.source_ids.includes(id))
  const href = saved.hosted_slug ? '/c/' + saved.hosted_slug : ''
  const shareLink = href ? new URL(href, visitorOrigin(window.location.origin)).href : ''
  const hasSources = saved.source_ids.length > 0
  const published = !activationPending && saved.enabled && !!shareLink && hasSources && !saved.paused && saved.can_publish
  const publishHint = activationPending ? 'Activation is pending. You can finish setup and test privately while we review your workspace.' : saved.paused ? 'Public chat is paused across Folio.'
    : !saved.can_publish ? 'Verify your sign-in email before publishing.'
      : sourcesChanged ? 'Save your document changes before publishing.'
        : !hasSources ? 'Choose and save a document before publishing.'
          : ''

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

  async function changeSettings(action?: 'enable' | 'disable' | 'reset') {
    if (!form) return
    setWorking(true)
    setFeedbackInShare(action !== undefined)
    setNotice('')
    setError('')
    try {
      const { data } = action === undefined
        ? await api.put<BotSettings>('/bot', {
            display_name: form.display_name, greeting: form.greeting, fallback_message: form.fallback_message,
            subtitle: form.subtitle,
            source_ids: form.source_ids, confirm_public: confirmed, revision: form.revision,
          }, { timeout: 15000 })
        : action === 'reset'
          ? await api.post<BotSettings>('/bot/hosted-link/reset', { slug: form.hosted_slug }, { timeout: 15000 })
          : await api.put<BotSettings>('/bot/hosted-link', { enabled: action === 'enable' }, { timeout: 15000 })
      setSaved(data)
      setForm(data)
      setConfirmed(false)
      setNotice(action === undefined ? view === 'appearance' ? 'Chat appearance saved.' : 'Visitor documents saved.'
        : action === 'reset' ? 'Link reset. The old address no longer works.'
          : action === 'enable' ? 'Shareable link is ready.' : 'Shareable link is off.')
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
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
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
          {feedback()}
          <Button type="submit" disabled={working || !appearanceChanged}>{working ? 'Saving…' : 'Save chat details'}</Button>
        </fieldset>
      </form>
      {activationPending ? <PendingActivationMessage /> : <WebsiteWidget hasSources={hasSources} canPublish={saved.can_publish} paused={saved.paused} appearance={form} />}
    </div>
  </div>

  const documentsAndPreview = <div key="documents-and-preview" className="space-y-5">
    <form className={panel} onSubmit={event => { event.preventDefault(); void changeSettings() }}>
      <fieldset disabled={working} className="min-w-0 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{hasSources ? 'Visitor documents' : '1. Choose documents'}</h2>
          <p className="text-sm text-muted-foreground">Visitors can ask about the documents you select here. Answers may include information from these documents.</p>
        </div>
        {loadingDocuments && !documents.length ? <p className="text-sm text-muted-foreground" role="status">Loading documents…</p>
          : documentsError ? <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{documentsError}</p>
            <Button type="button" variant="outline" onClick={() => void fetchDocuments()}>Try again</Button></div>
            : ready.length === 0 ? <div className="space-y-3 rounded-lg bg-muted p-4">
              <p className="text-sm">{waitingForDocuments ? 'We’re getting your documents ready. You can stay here while they finish.'
                : documents.length ? 'There are no ready documents. Check the file status in your library.'
                  : 'Start with a document of your hours, services, policies, or common questions.'}</p>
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
      <h2 className="flex items-center gap-2 text-lg font-semibold">{hasSources ? 'Test your chatbot' : '2. Try your chat'}</h2>
      <p className="text-sm text-muted-foreground">Test the widget with your saved visitor documents. Each question uses your daily allowance.</p>
      <Dialog open={showPreview && hasSources} onOpenChange={setShowPreview}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={!hasSources}><MessageCircle aria-hidden="true" />Open widget preview</Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} aria-describedby={undefined}
          className="bottom-3 right-3 left-auto top-auto flex h-[min(640px,calc(100dvh-1.5rem))] w-[min(400px,calc(100vw-1.5rem))] max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-2xl p-0 sm:bottom-5 sm:right-5">
          <DialogTitle className="sr-only">Chat widget preview</DialogTitle>
          <HostedConversation key={saved.revision} connect={connectPreview} ask={askPreview}
            preview embedded onClose={() => setShowPreview(false)} />
        </DialogContent>
      </Dialog>
      {!hasSources && <p className="text-sm text-muted-foreground">Save a document to open the preview.</p>}
    </section>
  </div>
  const publishing = <div key="publishing" className="space-y-4">
    <section className={panel + ' space-y-4'} aria-label="Share your chat">
      {activationPending && <PendingActivationMessage />}
      <h2 className="text-lg font-semibold">{published ? 'Share your chatbot' : hasSources ? 'Publish your chatbot' : '3. Publish your chatbot'}</h2>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Link2 size={18} aria-hidden="true" /></span>
        <div className="space-y-1">
          <h3 className="font-semibold">Shareable link</h3>
          <p className="text-sm text-muted-foreground">{published ? 'Public · Anyone with this link can ask a question.' : shareLink ? 'Link inactive · Visitors cannot chat at this address.' : 'Private link · Publish to let visitors ask about your selected documents.'}</p>
        </div>
      </div>
      {shareLink && <input ref={linkField} className={inputClass} aria-label="Public chat URL" readOnly value={shareLink} onFocus={event => event.target.select()} />}
      {published && <div className="flex flex-wrap gap-2">
          <Button onClick={copyLink}><Copy aria-hidden="true" />Copy link</Button>
          <Button asChild variant="outline"><a href={shareLink} target="_blank" rel="noreferrer">Open chat <ArrowUpRight aria-hidden="true" /></a></Button>
          <Button asChild variant="link"><a href={'https://wa.me/?text=' + encodeURIComponent(shareLink)} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="size-4 shrink-0 text-primary">
              <path d="M20.52 3.45A11.83 11.83 0 0 0 12.07 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.16 1.59 5.98L.05 24l6.32-1.66a11.9 11.9 0 0 0 5.7 1.45h.01c6.57 0 11.92-5.35 11.92-11.93 0-3.18-1.24-6.17-3.48-8.41ZM12.08 21.77a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.88 9.88 0 0 1-1.5-5.2c0-5.46 4.43-9.9 9.9-9.9a9.82 9.82 0 0 1 7 2.9 9.85 9.85 0 0 1 2.9 7c0 5.45-4.45 9.84-9.91 9.84Zm5.43-7.39c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.17c-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.8-1.48-1.77-1.65-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.08 1.76-.72 2.01-1.42.25-.69.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35Z"/>
            </svg>
            Share on WhatsApp</a></Button>
        </div>}
      {!saved.enabled && <ConfirmButton label={shareLink ? 'Turn on link' : 'Publish link'}
        description="Anyone with the link can ask questions about your selected visitor documents."
        disabled={working || !!publishHint} onConfirm={() => void changeSettings('enable')} />}
      {(saved.enabled || shareLink) && <details className="border-t border-border pt-1">
        <summary className="min-h-11 w-fit cursor-pointer content-center text-sm font-semibold text-primary">Link settings</summary>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {saved.enabled && <ConfirmButton quiet label="Turn off link"
            description="Visitors will lose access. Turning the link back on restores the same address."
            disabled={working || sourcesChanged} onConfirm={() => void changeSettings('disable')} />}
          {shareLink && <ConfirmButton quiet destructive label="Reset link"
            description="Folio will replace this address. Anyone using the old link will need the new one."
            disabled={working || sourcesChanged} onConfirm={() => void changeSettings('reset')} />}
        </div>
      </details>}
      {publishHint && <p className="text-sm text-muted-foreground">{publishHint}</p>}
      {feedbackInShare && feedback()}
      <div className="space-y-2 border-t border-border pt-4">
        <h3 className="flex items-center gap-2 font-semibold"><Globe2 size={17} className="text-primary" aria-hidden="true" />Website widget</h3>
        <p className="text-sm text-muted-foreground">Add the chat to your website or send the setup instructions to your web editor.</p>
        <Button asChild variant="outline"><Link href="/dashboard/chatbot/website">Set up website widget <ArrowRight aria-hidden="true" /></Link></Button>
      </div>
    </section>
    <Button asChild variant="link"><Link href="/dashboard/settings/appearance"><Settings2 aria-hidden="true" />Edit chat appearance</Link></Button>
  </div>

  return <div className={dashboardPage}>
    {header}
    <div className="grid items-start gap-5 md:grid-cols-2">
      {hasSources ? <>{publishing}{documentsAndPreview}</> : <>{documentsAndPreview}{publishing}</>}
    </div>
  </div>
}
