import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { folioDescription, folioTitle } from '@/lib/folio-brand'
import { folioOrigin } from '@/lib/folio-seo'
import './globals.css'
import './folio-colors.css'
import './editorial.css'
import './folio-tokens.css'
import '@/components/hosted/conversation.css'
import { AppProviders } from '@/components/app-providers'
import { ThemeProvider } from '@/components/theme-provider'

const newsreader = localFont({
  src: '../public/fonts/newsreader-display.woff2', weight: '500',
  variable: '--folio-newsreader', display: 'swap', adjustFontFallback: 'Times New Roman',
})
const hanken = localFont({
  src: '../public/fonts/hanken-grotesk.woff2', weight: '100 900',
  variable: '--folio-hanken', display: 'swap', adjustFontFallback: 'Arial',
})

export const metadata: Metadata = {
  title: folioTitle,
  description: folioDescription,
  metadataBase: new URL(folioOrigin),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${newsreader.variable} ${hanken.variable}`} suppressHydrationWarning>
    <body className="font-sans antialiased">
      <ThemeProvider attribute="class" forcedTheme="light" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="folio-color-mode">
        <AppProviders>{children}</AppProviders>
      </ThemeProvider>
    </body>
  </html>
}
