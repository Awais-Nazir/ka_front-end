'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy, FileText } from 'lucide-react'
import { SlidingTabsList } from '@/components/marketing/sliding-tabs'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { cedarClinicChat, cedarClinicSite, channelsDemo } from '@/lib/channels-demo'
import { widgetInstallGuidePath } from '@/lib/widget-install-guides'
import originalAnswer from '@/public/demos/channels-original.png'
import updatedAnswer from '@/public/demos/channels-updated.png'
import publishedChat from '@/public/demos/channels-published.png'
import unavailableChat from '@/public/demos/channels-unavailable.png'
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
    {id === 'both' && <a href="/cedar-clinic-policy.pdf" download className="folio-channel-pdf">
      <FileText size={18} aria-hidden="true" /><span>One document for both chats</span>
    </a>}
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
  const [paused, setPaused] = useState(false)

  return <div className="folio-channel-controls" data-theme="paper">
    <h3>You stay in control</h3>
    <div className="folio-channel-control-grid">
      <section aria-labelledby="channel-update-title">
        <h4 id="channel-update-title">Update anytime</h4>
        <Button type="button" variant="outline" aria-pressed={updated} onClick={() => setUpdated(value => !value)}>
          {updated ? 'Show original answer' : 'Show updated answer'}
        </Button>
        <figure key={updated ? 'updated' : 'original'} className="folio-channel-demo-figure">
          <figcaption aria-live="polite">{updated ? 'Updated document' : 'Original document'} · Same link and website code</figcaption>
          <Image src={updated ? updatedAnswer : originalAnswer} alt={`How much notice do I need to move a consultation? Give at least ${updated ? 48 : 24} hours’ notice.`} />
        </figure>
        <p>Keep one ready document selected while you make changes.</p>
      </section>
      <section aria-labelledby="channel-pause-title">
        <h4 id="channel-pause-title">Pause anytime</h4>
        <Button type="button" variant="outline" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
          {paused ? 'Show published link' : 'Show link turned off'}
        </Button>
        <figure key={paused ? 'paused' : 'published'} className="folio-channel-demo-figure">
          <figcaption aria-live="polite">{paused ? 'What visitors see when the link is off' : 'What visitors see when the link is published'}</figcaption>
          <Image src={paused ? unavailableChat : publishedChat} alt={paused
            ? 'Chat unavailable. This chat is unavailable right now. You can try opening it again.'
            : 'The published Cedar Clinic chat is open.'} />
        </figure>
        <p>Pause the widget separately. Turning your shareable link off keeps its address. Reset it to create a new one.</p>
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
