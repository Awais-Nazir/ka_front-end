import type { Metadata } from 'next'
import Script from 'next/script'
import { cedarClinicWidget, channelsDemo } from '@/lib/channels-demo'
import { CedarClinicWidget } from './demo-chat'
import './clinic.css'

export const metadata: Metadata = {
  title: 'Cedar Clinic · Folio demo',
  robots: { index: false, follow: false },
}

export default async function CedarClinicSite({ searchParams }: {
  searchParams: Promise<{ chat?: string | string[]; preview?: string | string[] }>
}) {
  const { chat, preview } = await searchParams
  const open = chat === 'open'
  const inPreview = preview === '1' && !open

  return <main className="cedar-site" data-preview={inPreview ? '' : undefined}>
    <div>
      <p className="cedar-site-label">Fictional clinic · Folio demo</p>
      <h1>Cedar Clinic</h1>
      <p>Ask about changing an appointment, deposits, or refunds using the chat button.</p>
      <a href="/cedar-clinic-policy.pdf" download>Download policy PDF</a>
    </div>
    {channelsDemo
      ? <Script src="/folio-widget.js" data-folio-bot={cedarClinicWidget} data-folio-open={open ? 'true' : undefined} />
      : <CedarClinicWidget initiallyOpen={open} preview={inPreview} />}
  </main>
}
