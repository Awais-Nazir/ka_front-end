import type { Metadata } from 'next'
import './globals.css'
import './editorial.css'
import { AppProviders } from '@/components/app-providers'

export const metadata: Metadata = {
  title: 'Folio | A chatbot for your business',
  description: 'Turn your PDFs into a chatbot for your website or shareable link. Choose what to publish and see what visitors ask.',
  icons: { icon: '/folio.svg' },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="font-sans antialiased"><AppProviders>{children}</AppProviders></body></html>
}
