'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { WhatsappLogoIcon } from '@phosphor-icons/react/dist/csr/WhatsappLogo'
import { CopyIcon } from '@phosphor-icons/react/dist/csr/Copy'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { SystemScope, PageHeader, Card, Badge, Button } from '@/components/ui/system'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { Signup, type Options } from './signup'
import './whatsapp.css'

type Status = {
  voice?: boolean
  signup?: Options
  embedded?: boolean
  incomplete?: boolean
  coexist?: boolean
  sync_progress?: number | null
  staff?: {contact:string; body:string; timestamp:number}[]
  workspace: string
  configured: boolean
  published: boolean
  enabled: boolean
  linked: boolean
  capture: boolean
  issue: boolean
  number?: string
  paused: boolean
}

const samples = [
  ['English', 'Can I book an appointment?', 'Reply with a time number (Pakistan time).'],
  ['اردو', 'کیا میں ملاقات کا وقت لے سکتا ہوں؟', 'وقت کا نمبر بھیجیں (پاکستانی وقت)۔'],
  ['Roman Urdu', 'Mujhe appointment chahiye', 'Waqt ka number bhejein (Pakistan time).']
]

export default function WhatsAppPage() {
  const api = useApiClient()
  const [state, setState] = useState<Status>()
  const [sample, setSample] = useState(0)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const request = useCallback(async (enabled?: boolean) => {
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const result = enabled === undefined
        ? await api.get<Status>('/bot/whatsapp', { timeout: 15000 })
        : await api.put<Status>('/bot/whatsapp', { enabled }, { timeout: 15000 })
      setState(result.data)
      if (enabled !== undefined) setNotice(enabled ? 'Automatic replies turned on.' : 'Automatic replies paused.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }, [api])
  useEffect(() => { void request() }, [request])

  async function disconnect() {
    if (!window.confirm('Stop replies and remove this connection from Folio? Your WhatsApp account stays open.')) return
    setBusy(true)
    try {
      const result = await api.delete('/bot/whatsapp')
      await request()
      setNotice(result.data.unsubscribed ? 'Disconnected. Remove Folio access in Meta to revoke the grant.' :
        'Disconnected locally. Check webhook subscriptions and remove Folio access in Meta.')
    } catch (cause) { setError(handleApiError(cause).message) }
    finally { setBusy(false) }
  }
  const active = state?.linked && state.published && !state.paused
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(state!.workspace)
      setNotice('Workspace ID copied.')
    } catch { setNotice('Select the workspace ID to copy it manually.') }
  }
  return <SystemScope className="wa-page">
    <PageHeader title="WhatsApp" description="Answer questions and take bookings on your business number." />
    <div className="wa-layout">
      <section className="wa-settings" aria-label="Receptionist settings">
        {error && <div role="alert">{error} <Button variant="secondary" disabled={busy} onClick={() => void request()}>Try again</Button></div>}
        {!state && busy && <p role="status">Checking connection…</p>}
        {state && <>
          <Card>
            <div className="wa-heading"><WhatsappLogoIcon size={28} aria-hidden="true"/><h2>AI receptionist</h2>
              <Badge tone={active && !state.issue ? 'success' : 'neutral'}>{state.issue ? 'Check connection' : active ? 'Replies on' : state.enabled || state.configured ? 'Paused' : 'Not connected'}</Badge>
            </div>
            {state.number && <strong dir="ltr">{state.number}</strong>}
            {state.issue && <p role="alert">Check Meta permissions and recent message delivery. Reconnect if access expired.</p>}
            {state.paused && <p>Public replies are temporarily paused across Folio.</p>}
            {!state.configured && state.signup ? <Signup config={state.signup} refresh={request}/> : !state.configured ? <>
              <p>Ask your Folio administrator to link a WhatsApp Business number. Share this workspace ID with them. Keep Meta access tokens private.</p>
              <div className="wa-code"><code>{state.workspace}</code><Button variant="secondary" onClick={copy}><CopyIcon size={16}/>Copy ID</Button></div>
            </> : <p>Replies use your published sources and count toward your question allowance. Pausing your public chat link also pauses WhatsApp.</p>}
            {state.embedded && <>
              <p>{state.coexist ? 'Business app mode. When you reply from the app, Folio pauses that chat for 30 minutes.' : 'Cloud API only'}</p>
              {state.coexist && !state.incomplete && <p role="status">{state.sync_progress === 100 ? 'History sync complete.' :
                state.sync_progress === -1 ? 'History sharing declined.' :
                `History sync ${state.sync_progress == null ? 'requested' : state.sync_progress + '%'}. Keep WhatsApp Business open and refresh status to check progress.`}</p>}
              {state.incomplete && <p role="alert">Setup incomplete. Check Meta permissions and reconnect the same number. Finish Business app sync within 24 hours.</p>}
              {state.signup && <details open={state.incomplete}><summary>Repair connection</summary>
                <Signup config={state.signup} existing={!!state.coexist} refresh={request}/>
              </details>}
            </>}
            {!state.published && <Link href="/dashboard/chatbot">Publish your chat link <ArrowRightIcon size={16}/></Link>}
            <div className="wa-actions">
              {(state.enabled || (state.configured && !state.incomplete && state.published && !state.paused)) &&
                <Button variant={state.enabled ? 'secondary' : 'primary'} disabled={busy} onClick={() => void request(!state.enabled)}>{state.enabled ? 'Pause replies' : 'Turn on replies'}</Button>}
              <Button variant="secondary" disabled={busy} onClick={() => void request()}>{busy ? 'Checking…' : 'Refresh status'}</Button>
              {state.embedded && <Button variant="tertiary" disabled={busy} onClick={disconnect}>Disconnect</Button>}
            </div>
            {notice && <p role="status">{notice}</p>}
          </Card>
          {!!state.staff?.length && <Card><h2>Recent staff replies</h2>
            {state.staff.map((entry,i) => <div className="wa-staff" key={i}>
              <strong>To •••• {entry.contact} · {new Date(entry.timestamp*1000).toLocaleTimeString()}</strong>
              <p dir="auto">{entry.body}</p>
            </div>)}
          </Card>}
          <Card>
            <h2>What customers can do</h2>
            <Link href="/dashboard/chatbot">Ask about your business <ArrowRightIcon size={16}/></Link>
            <p>Folio answers from the sources you’ve selected for customers.</p>
            <Link href="/dashboard/appointments">Book an appointment <ArrowRightIcon size={16}/></Link>
            <p>Customers can type BOOK to choose a time, enter their details and confirm. Set the chat time zone and reminders in Appointments.</p>
            <Link href="/dashboard/leads/settings">Request a callback <ArrowRightIcon size={16}/></Link>
            <p>{state.capture ? 'CALL starts your inquiry form. Folio saves the request after the customer agrees.' : 'Callback requests are off. Enable lead capture to accept requests in WhatsApp.'}</p>
          </Card>
        </>}
      </section>
      <Card className="wa-example">
        <h2>Example conversation</h2>
        <div className="wa-actions" role="group" aria-label="Example language">{samples.map(([label], index) =>
          <Button key={label} variant={sample === index ? 'secondary' : 'tertiary'} aria-pressed={sample === index} onClick={() => setSample(index)}>{label}</Button>)}</div>
        <div aria-live="polite" lang={['en','ur','ur-Latn'][sample]} className="wa-chat">
          <p dir="auto">{samples[sample][1]}</p><p dir="auto">{samples[sample][2]}<br/><bdi dir="ltr">1. 14 May, 3:00 PM PKT</bdi><br/><bdi dir="ltr">2. 14 May, 4:30 PM PKT</bdi></p>
        </div>
        <p>Illustrative times only. Customers can send text in English, Urdu or Roman Urdu. {state?.voice ? 'Voice notes are transcribed and answered in text.' : 'Voice transcription is off.'}</p>
      </Card>
    </div>
  </SystemScope>
}
