'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function OnboardingPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()
  const destination = isAuthenticated ? '/dashboard/documents' : '/auth/register'

  useEffect(() => {
    if (!isLoading) router.replace(destination)
  }, [destination, isLoading, router])

  return <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6">
    {isLoading
      ? <p role="status">Opening Folio…</p>
      : <Link href={destination} className="underline underline-offset-4">Continue to Folio</Link>}
  </main>
}
