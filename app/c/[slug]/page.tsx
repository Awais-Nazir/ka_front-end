import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { channelsDemo } from '@/lib/channels-demo'
import { VisitorChat } from './visitor-chat'

export const metadata: Metadata = {
  title: 'Chat · Folio',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export const viewport: Viewport = { viewportFit: 'cover', interactiveWidget: 'resizes-content' }

export default async function HostedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!/^[A-Za-z0-9_-]{43}$/.test(slug)) notFound()
  return <main className="folio-chat-page" data-theme="visitor">
    <VisitorChat slug={slug} showDemoQuestions={slug === channelsDemo?.slug} />
  </main>
}
