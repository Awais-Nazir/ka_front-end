import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import { cedarClinicWidget, channelsDemo } from '@/lib/channels-demo'
import './clinic.css'

export const metadata: Metadata = {
  title: 'Cedar Clinic · Folio demo',
  robots: { index: false, follow: false },
}

export default async function CedarClinicSite({ searchParams }: {
  searchParams: Promise<{ chat?: string | string[]; preview?: string | string[] }>
}) {
  if (!channelsDemo) notFound()
  const { chat, preview } = await searchParams

  return <main className="cedar-site" data-preview={preview === '1' && chat !== 'open' ? '' : undefined}>
    <div>
      <p className="cedar-site-label">Fictional clinic · Folio demo</p>
      <h1>Cedar Clinic</h1>
      <p>Ask about changing an appointment, deposits, or refunds using the chat button.</p>
      <a href="/cedar-clinic-policy.pdf" download>Download policy PDF</a>
    </div>
    <Script src="/folio-widget.js" data-folio-bot={cedarClinicWidget} data-folio-open={chat === 'open' ? 'true' : undefined} />
  </main>
}
