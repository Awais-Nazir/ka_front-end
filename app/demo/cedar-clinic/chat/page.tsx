import type { Metadata, Viewport } from 'next'
import { CedarClinicChat } from '../demo-chat'

export const metadata: Metadata = {
  title: 'Cedar Clinic chat · Folio demo',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = { viewportFit: 'cover', interactiveWidget: 'resizes-content' }

export default function CedarClinicChatPage() {
  return <main className="folio-chat-page"><CedarClinicChat /></main>
}
