import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { VisitorChat } from './visitor-chat'

export const metadata: Metadata = {
  title: 'Chat · Folio',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function HostedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!/^[A-Za-z0-9_-]{43}$/.test(slug)) notFound()
  return <main className="mx-auto flex min-h-dvh w-full max-w-2xl items-start px-3 py-5 sm:items-center sm:px-8 sm:py-12">
    <div className="w-full"><VisitorChat slug={slug} /></div>
  </main>
}
