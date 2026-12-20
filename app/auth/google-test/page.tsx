import Link from 'next/link'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { callPreview, previewConfig, proofFor, validToken } from '@/lib/owned-auth-server'
import { GoogleTestForm } from '@/components/auth/google-test-form'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Test Google sign-in · Folio', robots: { index: false, follow: false } }

const messages: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled. You can try again.',
  link_required: 'This email already has a Folio account. Sign in with its existing method before linking Google.',
  email_verification_required: 'Verify this email with Folio first, then link Google from your account.',
  mfa_required: 'Your account requires another verification method. The Google step passed; the MFA screen is not connected yet.',
  request_failed: 'Sign-in could not be completed. Please start again.',
  unavailable: 'Sign-in is temporarily unavailable. Please try again shortly.',
  signed_out: 'You have signed out of this Google test session.',
}

export default async function GoogleTestPage({ searchParams }: {
  searchParams: Promise<{ result?: string }>
}) {
  const config = previewConfig()
  if (!config) notFound()
  const jar = await cookies()
  const csrf = jar.get(config.csrf)?.value
  if (!csrf || !/^[A-Za-z0-9_-]{43}$/.test(csrf)) redirect('/api/auth/google/prepare')
  const token = jar.get(config.session)?.value
  const session = validToken(token, 'fs') ? await callPreview(config, { action: 'session', credential: token }) : null
  const signedIn = session?.authenticated === true && typeof session.email === 'string'
  const params = await searchParams
  const message = typeof params.result === 'string' ? messages[params.result] : null
  return <section className="space-y-6 py-8">
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">Direct Google sign-in test</p>
      {signedIn ? <>
        <ShieldCheck aria-hidden="true" className="size-8 text-primary" />
        <h1 className="text-3xl font-semibold tracking-tight">Google sign-in confirmed</h1>
        <p className="break-words text-base">{String(session.email)}</p>
      </> : <>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in with Google</h1>
        <p className="text-base text-muted-foreground">Use the Google account you added as a test user.</p>
      </>}
    </div>
    {message && <p role="status" className="text-sm leading-relaxed">{message}</p>}
    {signedIn && <Link href="/auth/security-test" className="inline-block text-sm underline">Manage two-step verification</Link>}
    <GoogleTestForm action={signedIn ? '/api/auth/google/logout' : '/api/auth/google/start'}
      proof={signedIn ? proofFor(token!) : csrf} signedIn={signedIn} />
    <p className="text-sm leading-relaxed text-muted-foreground">This checks the new Google login. Your current Folio sign-in stays unchanged.</p>
  </section>
}
