import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { folioDescription, folioTitle } from '@/lib/folio-brand'
import { folioOrigin } from '@/lib/folio-seo'
import './globals.css'
import './folio-colors.css'
import './editorial.css'
import './folio-tokens.css'
import './workspace.css'
import './styles/tokens.css'
import './styles/studio.css'
import '@/components/hosted/conversation.css'
import { AppProviders } from '@/components/app-providers'

const geist = localFont({
  src: '../public/fonts/geist-variable.woff2',
  weight: '100 900',
  variable: '--folio-geist',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const metadata: Metadata = {
  title: folioTitle,
  description: folioDescription,
  metadataBase: new URL(folioOrigin),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={geist.variable} style={{ colorScheme: 'light' }}>
    <body className="folio-product font-sans antialiased">
      <AppProviders>{children}</AppProviders>
    </body>
  </html>
}
