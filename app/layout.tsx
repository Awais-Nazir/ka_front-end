import type { Metadata } from 'next'
import './globals.css'
import './folio-colors.css'
import './editorial.css'
import './folio-tokens.css'
import '@/components/hosted/conversation.css'
import { AppProviders } from '@/components/app-providers'
import { ThemeProvider } from '@/components/theme-provider'

export const metadata: Metadata = {
  title: 'Folio | A chatbot for your business PDFs',
  description: 'Answer questions about hours, bookings, services, and policies with a chatbot you can put on your website or share as a link.',
  icons: { icon: '/folio.svg' },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <body className="font-sans antialiased">
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="folio-color-mode">
        <AppProviders>{children}</AppProviders>
      </ThemeProvider>
    </body>
  </html>
}
