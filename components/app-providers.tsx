'use client'

import { usePathname } from 'next/navigation'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/lib/auth-context'
import dynamic from 'next/dynamic'
import { OwnedAuthProvider } from '@/lib/owned-auth-context'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'
import { DocumentsProvider } from '@/lib/documents-context'
import { ChatProvider } from '@/lib/chat-context'
import { cedarClinicChat, cedarClinicSite } from '@/lib/channels-demo'

const ClerkRootProvider = dynamic(() => import('@/lib/clerk-auth-context').then(m => m.ClerkRootProvider))

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/prototype' || ['/auth/google-test', '/auth/security-test', '/auth/verify-test'].includes(pathname)) return children
  if (pathname === '/c' || pathname.startsWith('/c/') || pathname.startsWith('/embed/') ||
    pathname === cedarClinicSite || pathname === cedarClinicChat) return children

  const content = <DocumentsProvider><ChatProvider>{children}<Toaster /></ChatProvider></DocumentsProvider>
  return <>
    {ownedEnabled ? <OwnedAuthProvider>{content}</OwnedAuthProvider> : clerkEnabled ? <ClerkRootProvider>{content}</ClerkRootProvider> : <AuthProvider>{content}</AuthProvider>}
    {!pathname.startsWith('/auth/') && (process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' || process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') && <Analytics />}
  </>
}
