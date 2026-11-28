import type { Metadata } from 'next'
import './globals.css'
import './editorial.css'
import { AppProviders } from '@/components/app-providers'

export const metadata: Metadata = {
  title: 'Folio — Your document workspace',
  description: 'Ask questions about your documents and trace answers to their source.',
  icons: { icon: '/folio.svg' },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="font-sans antialiased"><AppProviders>{children}</AppProviders></body></html>
}
