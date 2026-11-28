'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Copy, FileText, Link2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { useDocuments } from '@/lib/documents-context'
import { handleApiError } from '@/lib/api'
import { hostedAnswer, HostedRequestError, type AskHosted, type ChatProfile, type ConnectHosted, type HostedSession } from '@/lib/hosted'
import { notifyUsageChanged } from '@/lib/usage'
import { AccentPicker } from './accent-picker'
import { HostedConversation } from './conversation'
import { QuestionsInbox } from './questions-inbox'
import { WebsiteWidget } from './widget-settings'

interface BotSettings extends ChatProfile {
  source_ids: string[]
  revision: string
  hosted_slug: string | null
  enabled: boolean
  paused: boolean
  can_publish: boolean
}

const panel = 'min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6'
const inputClass = 'w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring'

export function BotWorkspace() {
  const api = useApiClient()
  const { user, getToken } = useAuth()
  const { documents, isLoading: loadingDocuments, fetchDocuments } = useDocuments()
  const [saved, setSaved] = useState<BotSettings>()
  const [form, setForm] = useState<BotSettings>()
  const [confirmed, setConfirmed] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setWorking(true)
    setError('')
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
    void fetchDocuments()
  }, [load, fetchDocuments])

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
  if (!form || !saved) {
    return <div className="mx-auto max-w-5xl space-y-4 p-6">
      <h1 className="library-title">Visitor chatbot</h1>
      {error ? <><p role="alert">{error}</p><Button variant="outline" onClick={load}>Try again</Button></>
        : <p role="status" className="text-muted-foreground">Loading chatbot settings…</p>}
    </div>
  }

  const changed = form.display_name !== saved.display_name || form.greeting !== saved.greeting
    || form.fallback_message !== saved.fallback_message
    || form.subtitle !== saved.subtitle || form.hosted_accent !== saved.hosted_accent
    || form.source_ids.length !== saved.source_ids.length
    || form.source_ids.some(id => !saved.source_ids.includes(id))
  const newSources = form.source_ids.some(id => !saved.source_ids.includes(id))
  const href = saved.enabled && saved.hosted_slug ? '/c/' + saved.hosted_slug : ''
  const shareLink = href ? new URL(href, window.location.origin).href : ''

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
      setNotice(enabled === undefined ? 'Chatbot settings saved.' : enabled ? 'Shareable link is ready.' : 'Shareable link is off.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setWorking(false)
    }
  }

  async function setPaused(paused: boolean) {
    setWorking(true)
    setError('')
    setNotice('')
    try {
      const { data } = await api.put<{ paused: boolean }>('/admin/public-bots', { paused }, { timeout: 15000 })
      setSaved(current => current && ({ ...current, paused: data.paused }))
      setForm(current => current && ({ ...current, paused: data.paused }))
      setNotice(data.paused ? 'Public chatbots paused across Folio.' : 'Public chatbots resumed across Folio.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setWorking(false)
    }
  }

  async function copyLink() {
    setError('')
    setNotice('')
    try {
      await navigator.clipboard.writeText(shareLink)
      setNotice('Link copied.')
    } catch {
      setError('Select the link and copy it manually.')
    }
  }

  return <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
    <header className="space-y-2">
      <h1 className="library-title">Visitor chatbot</h1>
      <p className="text-sm text-muted-foreground sm:text-base">Choose what your chatbot can share, try it, then send the link to visitors.</p>
      {error && <div className="space-y-2"><p role="alert" className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={load} disabled={working}>Reload settings</Button></div>}
      {notice && <p role="status" className="text-sm text-secondary-foreground">{notice}</p>}
    </header>

    <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
      <form className={panel + ' space-y-5'} onSubmit={event => { event.preventDefault(); void changeSettings() }}>
        <fieldset disabled={working} className="min-w-0 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Public sources</h2>
            <p className="text-sm text-muted-foreground">Select the files this chat can answer from. Visitors may see excerpts and file names.</p>
          </div>
          {loadingDocuments ? <p className="text-sm text-muted-foreground" role="status">Loading documents…</p>
            : ready.length === 0 ? <p className="rounded-lg bg-muted p-3 text-sm">
              No ready files yet. <Link className="font-medium text-primary underline" href="/dashboard/documents">Upload a text PDF</Link> to get started.
            </p> : <ul className="divide-y divide-border rounded-lg border border-border">
              {ready.map(document => <li key={document.id}>
                <label className="flex cursor-pointer items-start gap-3 px-3 py-3 text-sm">
                  <input type="checkbox" checked={form.source_ids.includes(document.id)} onChange={event => selectSource(document.id, event.target.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-primary" />
                  <FileText size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 break-words">{document.original_name}</span>
                </label>
              </li>)}
            </ul>}
          {newSources && <label className="flex items-start gap-3 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
            I confirm these files are suitable for public viewing.
          </label>}

          <div className="space-y-3 border-t border-border pt-5">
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
          <Button type="submit" disabled={working || !changed || (newSources && !confirmed)}>Save changes</Button>
        </fieldset>
      </form>

      <div className="space-y-5">
        <section className={panel + ' space-y-4'} aria-label="Shareable link">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Link2 size={18} aria-hidden="true" /></span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Shareable link</h2>
              <p className="text-sm text-muted-foreground">{saved.paused ? 'Public chat is paused across Folio.' : saved.enabled && saved.source_ids.length ? 'Live · Anyone with the link can ask a question.' : 'Off · This chat is private until you publish it.'}</p>
            </div>
          </div>
          {shareLink && !saved.paused && !!saved.source_ids.length && <>
            <input className={inputClass + ' text-sm'} aria-label="Public chat URL" readOnly value={shareLink} onFocus={event => event.target.select()} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={copyLink}><Copy aria-hidden="true" />Copy link</Button>
              <Button asChild variant="outline"><a href={href} target="_blank" rel="noreferrer">Open chat <ArrowUpRight aria-hidden="true" /></a></Button>
              <Button asChild variant="outline"><a href={'https://wa.me/?text=' + encodeURIComponent(shareLink)} target="_blank" rel="noreferrer">Share on WhatsApp</a></Button>
            </div>
          </>}
          {saved.enabled ? <div className="space-y-2">
            <Button variant="outline" disabled={working} onClick={() => void changeSettings(false)}>Turn off link</Button>
            <p className="text-xs text-muted-foreground">Turning it back on creates a new URL.</p>
          </div> : <div className="space-y-2">
            <Button disabled={working || changed || !saved.source_ids.length || !saved.can_publish || saved.paused} onClick={() => void changeSettings(true)}>Publish link</Button>
            <p className="text-xs text-muted-foreground">{!saved.can_publish ? 'A verified Clerk account is required.' : 'Save your sources before publishing.'}</p>
          </div>}
        </section>

        {showPreview && !!saved.source_ids.length
          ? <HostedConversation key={saved.revision} connect={connectPreview} ask={askPreview} preview />
          : <section className={panel + ' space-y-3'} aria-label="Try your chat">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><MessageCircle size={18} aria-hidden="true" />Try your chat</h2>
            <p className="text-sm text-muted-foreground">Check how your chatbot answers using your saved sources. Preview questions use your daily allowance.</p>
            <Button variant="outline" disabled={!saved.source_ids.length} onClick={() => setShowPreview(true)}>Start preview</Button>
          </section>}
        <WebsiteWidget hasSources={saved.source_ids.length > 0} canPublish={saved.can_publish} paused={saved.paused} />
      </div>
    </div>

    <QuestionsInbox />
    {user?.role === 'admin' && <section className={panel + ' space-y-3'}>
      <h2 className="text-lg font-semibold">Public chat controls</h2>
      <p className="text-sm text-muted-foreground">This setting applies to every public chatbot on Folio.</p>
      <Button variant="outline" disabled={working} onClick={() => void setPaused(!saved.paused)}>
        {saved.paused ? 'Resume all public chatbots' : 'Pause all public chatbots'}
      </Button>
    </section>}
  </div>
}
