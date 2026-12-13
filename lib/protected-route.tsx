'use client'

import { ReactNode } from 'react'
import { useAuth } from './auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { folioQuestionLink } from './folio-contact'
import { parsePaidPlan, planAuthHref } from './paid-plan-flow'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, authError, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !authError) {
      const plan = window.location.pathname === '/dashboard/upgrade'
        ? parsePaidPlan(new URLSearchParams(window.location.search).get('plan')) : null
      router.push(planAuthHref('login', plan))
    }
  }, [isAuthenticated, isLoading, authError, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div role="status" aria-label="Loading workspace" className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
      </div>
    )
  }

  if (authError) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
        <h1 className="text-xl font-semibold">We couldn’t open your workspace</h1>
        <p role="alert">{authError}</p>
        <div className="flex gap-4">
          <button type="button" className="underline" onClick={() => window.location.reload()}>Try again</button>
          <button type="button" className="underline" onClick={() => void logout()}>Sign out</button>
          <a className="underline" href={folioQuestionLink}>Email Awais</a>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}
