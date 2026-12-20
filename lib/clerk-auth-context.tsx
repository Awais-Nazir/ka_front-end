'use client'

import { ClerkProvider, useAuth as useClerkAuth, useClerk } from '@clerk/react'
import { useRouter } from 'next/navigation'
import { Fragment, useCallback, useEffect, useState, type ReactNode } from 'react'
import { API_BASE_URL, type GetSessionToken } from './api'
import { AuthContext, type User } from './auth-context'

const WORKSPACE_TIMEOUT_MS = 12000

type Profile =
  | { sessionId: string; user: User; error?: never }
  | { sessionId: string; user?: never; error: string }

async function legacyAuthUnavailable() {
  throw new Error('Sign in or create an account with Clerk.')
}

export function ClerkRootProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      signInUrl="/auth/login"
      signUpUrl="/auth/register"
      routerPush={to => router.push(to)}
      routerReplace={to => router.replace(to)}
    >
      <ClerkAuthProvider>{children}</ClerkAuthProvider>
    </ClerkProvider>
  )
}

function ClerkAuthProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, sessionId, getToken: getClerkToken } = useClerkAuth()
  const { signOut } = useClerk()
  const [profile, setProfile] = useState<Profile>()
  const [clerkTimedOut, setClerkTimedOut] = useState(false)
  const getToken = useCallback<GetSessionToken>(
    (forceRefresh = false) => getClerkToken({ skipCache: forceRefresh }),
    [getClerkToken],
  )

  useEffect(() => {
    if (isLoaded) return
    const timeout = window.setTimeout(() => setClerkTimedOut(true), WORKSPACE_TIMEOUT_MS)
    return () => window.clearTimeout(timeout)
  }, [isLoaded])

  useEffect(() => {
    if (!isSignedIn || !sessionId) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      controller.abort()
      setProfile({ sessionId, error: 'Folio took too long to connect to the workspace API. Check that the backend is running and try again.' })
    }, WORKSPACE_TIMEOUT_MS)

    async function loadProfile(id: string) {
      try {
        const token = await getToken()
        if (controller.signal.aborted) return
        if (!token) throw new Error('Your Clerk session has expired. Please sign in again.')
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Folio-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          },
          signal: controller.signal,
        })
        if (!response.ok) {
          const error = await response.json().catch(() => null)
          throw new Error(error?.message || 'Folio could not open your workspace. Check that the backend API is running.')
        }
        const user: User = await response.json()
        if (!user?.id) throw new Error('The Folio API returned an invalid workspace profile.')
        if (!controller.signal.aborted) setProfile({ sessionId: id, user })
      } catch (error) {
        if (!controller.signal.aborted) {
          setProfile({ sessionId: id, error: error instanceof Error ? error.message : 'Folio could not open your workspace.' })
        }
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void loadProfile(sessionId)
    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [getToken, isSignedIn, sessionId])

  const current = isSignedIn && profile?.sessionId === sessionId ? profile : undefined
  const user = current?.user ?? null
  const sdkError = !isLoaded && clerkTimedOut ? 'Clerk took too long to load. Try again.' : undefined
  const isLoading = !sdkError && (!isLoaded || Boolean(isSignedIn && !current))

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      authError: current?.error ?? sdkError,
      getToken,
      login: legacyAuthUnavailable,
      register: legacyAuthUnavailable,
      logout: () => signOut({ redirectUrl: '/auth/login' }),
    }}>
      <Fragment key={sessionId ?? 'guest'}>{children}</Fragment>
    </AuthContext.Provider>
  )
}
