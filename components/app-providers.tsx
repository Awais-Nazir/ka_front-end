'use client'

import { usePathname } from 'next/navigation'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/lib/auth-context'
import { ClerkRootProvider } from '@/lib/clerk-auth-context'
import { clerkEnabled } from '@/lib/auth-mode'
import { DocumentsProvider } from '@/lib/documents-context'
import { ChatProvider } from '@/lib/chat-context'
import { cedarClinicChat, cedarClinicSite } from '@/lib/channels-demo'

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/c' || pathname.startsWith('/c/') || pathname.startsWith('/embed/') ||
    pathname === cedarClinicSite || pathname === cedarClinicChat) return children

  const content = <DocumentsProvider><ChatProvider>{children}<Toaster /></ChatProvider></DocumentsProvider>
  return <>
    {clerkEnabled ? <ClerkRootProvider>{content}</ClerkRootProvider> : <AuthProvider>{content}</AuthProvider>}
    {(process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' || process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') && <Analytics />}
  </>
}
