'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, Globe, Link2, PauseCircle, RefreshCw } from 'lucide-react'
import { SlidingTabsList } from '@/components/marketing/sliding-tabs'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { cedarClinicChat, cedarClinicSite, channelsDemo } from '@/lib/channels-demo'
import { widgetInstallGuidePath } from '@/lib/widget-install-guides'
import './device-frames.css'
import './channels-showcase.css'

const channels = [
  { id: 'link', tab: 'Link', title: 'Shareable link', steps: [
    'Choose the documents visitors can ask about.',
    'Publish your shareable link.',
    'Send it on WhatsApp, by email, or from your business profile.',
  ] },
  { id: 'website', tab: 'On your website', title: 'Website widget', steps: [
    'Save your website address in Folio to enable the widget.',
    'Add the code to your site, or send it to your web editor.',
    'Open your website and try the chat button.',
  ] },
  { id: 'both', tab: 'Both', title: 'Use both', steps: [
    'Choose your visitor documents once.',
    'Publish your shareable link and send it to customers.',
    'Add the website widget so customers can find you there too.',
  ] },
] as const

function CopyDetail({ label, value, isLink = false }: { label: string; value: string; isLink?: boolean }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')

  async function copy() {
    try {
      await navigator.clipboard.writeText(isLink ? new URL(value, window.location.origin).href : value)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }

  return <div className="folio-channel-copy">
    <div>
      <strong>{label}</strong>
      <Button type="button" variant="outline" onClick={copy}
        aria-label={status === 'copied' ? `${label} copied` : `Copy ${label.toLowerCase()}`}>
        {status === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {status === 'copied' ? 'Copied' : 'Copy'}
      </Button>
    </div>
    <code>{value}</code>
    <span role="status" className={status === 'manual' ? undefined : 'sr-only'}>
      {status === 'copied' ? `${label} copied.` : status === 'manual' ? 'Select the text and copy it manually.' : ''}
    </span>
  </div>
}

function ChannelStage({ id, active }: { id: typeof channels[number]['id']; active: boolean }) {
  const link = channelsDemo?.link ?? cedarClinicChat
  const site = channelsDemo?.site ?? cedarClinicSite
  return <div className="folio-channel-stage" data-channel={id}>
    <div className="folio-channel-devices">
      {id !== 'website' && <a className="folio-device-phone folio-channel-phone folio-channel-launch" href={link} target="_blank" rel="noreferrer"
        aria-label="Open Cedar Clinic shareable link in a new tab">
        <div className="folio-device-phone-screen">
          <strong className="folio-channel-phone-title">Cedar Clinic</strong>
          <div className="folio-channel-message">
            <p>Have a question about us? Ask here for a quick answer.</p>
            <span className="folio-channel-message-link">
              <span>Open clinic chat</span><ArrowUpRight size={17} aria-hidden="true" />
            </span>
          </div>
        </div>
      </a>}
      {id !== 'link' && <div className="folio-device-laptop folio-channel-browser">
        <div className="folio-device-laptop-screen folio-channel-laptop-screen">
          <a className="folio-channel-launch" href={`${site}?chat=open`} target="_blank" rel="noreferrer"
            aria-label="Open Cedar Clinic website demo in a new tab">
            <span>Cedar Clinic website</span><ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <div className="folio-channel-site-frame">
            {active && <iframe title="Cedar Clinic website preview" src={`${site}?preview=1`} referrerPolicy="no-referrer" inert aria-hidden="true" tabIndex={-1} />}
          </div>
        </div>
        <span className="folio-device-laptop-base folio-channel-laptop-base" aria-hidden="true" />
      </div>}
    </div>
  </div>
}

function OwnerDemos() {
  const [updated, setUpdated] = useState(false)
  const [linkLive, setLinkLive] = useState(true)
  const [widgetLive, setWidgetLive] = useState(true)

  return <div className="folio-channel-controls" data-theme="paper">
    <div className="folio-channel-controls-head">
      <h3>You stay in control</h3>
      <p>Update documents or pause access whenever you want — without touching your link or website code.</p>
    </div>

    <div className="folio-channel-control-grid">
      <section className="folio-ctrl-card" aria-labelledby="channel-update-title">
        <div className="folio-ctrl-card-head">
          <h4 id="channel-update-title">Update once, both stay current</h4>
          <p>Replace a document in Folio and answers update right away with the exact same link and embed snippet.</p>
        </div>

        <div className="folio-ctrl-segmented" role="group" aria-label="Document version preview">
          <button type="button" aria-pressed={!updated} onClick={() => setUpdated(false)}>
            Before update
          </button>
          <button type="button" aria-pressed={updated} onClick={() => setUpdated(true)}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>After update</span>
          </button>
        </div>

        <div className="folio-ctrl-preview" aria-live="polite">
          <div className="folio-ctrl-preview-bar">
            <span className="folio-ctrl-doc-name">
              <FileText size={14} aria-hidden="true" />
              <span>Cedar Clinic policy</span>
            </span>
            <span className="folio-ctrl-version" data-updated={updated || undefined}>
              {updated ? 'v2 · Updated' : 'v1 · Active'}
            </span>
          </div>
          <div className="folio-ctrl-chat-sample">
            <p className="folio-ctrl-q">How much notice do I need to move a consultation?</p>
            <p className="folio-ctrl-a">
              Give at least{' '}
              <mark className={updated ? 'folio-ctrl-mark-updated' : 'folio-ctrl-mark'}>
                {updated ? '12 hours’ notice' : '24 hours’ notice'}
              </mark>{' '}
              to move a consultation.
            </p>
          </div>
          <div className="folio-ctrl-sync-row">
            <span><Check size={14} aria-hidden="true" /> Shareable link synced</span>
            <span><Check size={14} aria-hidden="true" /> Website widget synced</span>
          </div>
        </div>
      </section>

      <section className="folio-ctrl-card" aria-labelledby="channel-pause-title">
        <div className="folio-ctrl-card-head">
          <h4 id="channel-pause-title">Pause each channel independently</h4>
          <p>Turn off your shareable link or website widget anytime. Turning the link off keeps its address until you reset it.</p>
        </div>

        <div className="folio-ctrl-switches">
          <button type="button" role="switch" aria-checked={linkLive} className="folio-ctrl-switch-row"
            onClick={() => setLinkLive(v => !v)}>
            <span className="folio-ctrl-switch-info">
              <Link2 size={16} aria-hidden="true" />
              <span>
                <strong>Shareable link</strong>
                <small>/c/cedar-clinic</small>
              </span>
            </span>
            <span className="folio-ctrl-state-pill" data-live={linkLive || undefined}>
              <span className="folio-ctrl-dot" aria-hidden="true" />
              {linkLive ? 'Live' : 'Paused'}
            </span>
          </button>

          <button type="button" role="switch" aria-checked={widgetLive} className="folio-ctrl-switch-row"
            onClick={() => setWidgetLive(v => !v)}>
            <span className="folio-ctrl-switch-info">
              <Globe size={16} aria-hidden="true" />
              <span>
                <strong>Website widget</strong>
                <small>cedarclinic.example</small>
              </span>
            </span>
            <span className="folio-ctrl-state-pill" data-live={widgetLive || undefined}>
              <span className="folio-ctrl-dot" aria-hidden="true" />
              {widgetLive ? 'Live' : 'Paused'}
            </span>
          </button>
        </div>

        <div className="folio-ctrl-preview" aria-live="polite">
          <div className="folio-ctrl-preview-bar">
            <span className="folio-ctrl-doc-name">What visitors see</span>
          </div>
          <div className="folio-ctrl-visitor-list">
            <div className="folio-ctrl-visitor-item" data-live={linkLive || undefined}>
              {linkLive ? <Check size={15} aria-hidden="true" /> : <PauseCircle size={15} aria-hidden="true" />}
              <div>
                <strong>Shareable link: {linkLive ? 'Answering visitors' : 'Paused by owner'}</strong>
                <span>{linkLive ? 'Visitors can ask questions at /c/cedar-clinic.' : 'Shows “Chat paused” while keeping /c/cedar-clinic.'}</span>
              </div>
            </div>
            <div className="folio-ctrl-visitor-item" data-live={widgetLive || undefined}>
              {widgetLive ? <Check size={15} aria-hidden="true" /> : <PauseCircle size={15} aria-hidden="true" />}
              <div>
                <strong>Website widget: {widgetLive ? 'Showing on site' : 'Hidden from site'}</strong>
                <span>{widgetLive ? 'Chat button stays ready on your pages.' : 'Widget hides cleanly without removing your embed code.'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
}

export function ChannelsShowcase() {
  const [activeChannel, setActiveChannel] = useState('link')

  return <section className="folio-wrap folio-section folio-channels" data-theme="white" id="sharing" aria-labelledby="sharing-title">
    <header>
      <h2 id="sharing-title">Meet customers where they already ask.</h2>
      <p>Both use the same documents you choose to share.</p>
    </header>
    <Tabs value={activeChannel} onValueChange={setActiveChannel} className="folio-channel-tabs">
      <SlidingTabsList aria-label="Where customers reach you" className="folio-channel-switch">
        {channels.map(({ id, tab }) => <TabsTrigger key={id} value={id}>{tab}</TabsTrigger>)}
      </SlidingTabsList>
      <div className="folio-channel-panels">
        {channels.map(({ id, title, steps }) => {
          const active = activeChannel === id
          return <TabsContent key={id} value={id} forceMount inert={!active} aria-hidden={!active || undefined} className="folio-channel-panel">
            <ChannelStage id={id} active={active} />
            <div className="folio-channel-guide">
              <h3>{title}</h3>
              <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
              {id !== 'website' && <CopyDetail label="Demo link" value={channelsDemo?.link ?? cedarClinicChat} isLink />}
              {id !== 'link' && channelsDemo && <CopyDetail label="Demo website code" value={channelsDemo.snippet} />}
              {id !== 'link' && <Link href={widgetInstallGuidePath} className="folio-channel-install-link">
                Website installation guide <ArrowRight size={16} aria-hidden="true" />
              </Link>}
            </div>
          </TabsContent>
        })}
      </div>
    </Tabs>
    <OwnerDemos />
  </section>
}
