import {parsePaidPlan,planPaymentHref} from './paid-plan-flow'
import 'server-only'
import {isIP} from 'node:net'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'

const credential = /^(?:fs|ft)_[A-Za-z0-9_-]{43}$/
const proofShape = /^[A-Za-z0-9_-]{43}$/
export const privateHeaders = {
  'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff',
}

export function previewConfig() {
  if (process.env.OWNED_AUTH_PREVIEW_ENABLED !== 'true' && process.env.OWNED_AUTH_ENABLED !== 'true') return null
  try {
    const origin = new URL(process.env.OWNED_AUTH_ORIGIN || 'https://app.saswares.com')
    const api = new URL(process.env.OWNED_AUTH_API_URL || '')
    const secret = process.env.OWNED_AUTH_BFF_SECRET || ''
    const local = (url: URL) => process.env.NODE_ENV !== 'production' &&
      url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)
    if (origin.href !== origin.origin + '/' || origin.username || origin.password ||
        !['https:'].includes(origin.protocol) && !local(origin) ||
        api.username || api.password || api.search || api.hash ||
        api.pathname !== '/api/v1/owned-preview/google' ||
        api.protocol !== 'https:' && !local(api) || !/^[A-Za-z0-9_-]{43,128}$/.test(secret)) return null
    const product = process.env.OWNED_AUTH_ENABLED === 'true'
    const secure = !local(origin)
    const prefix = secure ? (product ? '__Host-folio-' : '__Host-folio-preview-') : (product ? 'folio-dev-' : 'folio-dev-preview-')
    return { origin: origin.origin, api: api.href, secret, secure, product,
      csrf: prefix + 'csrf', pending: prefix + 'google', session: prefix + 'session', challenge: prefix + 'mfa', setup: prefix + 'setup', transaction: prefix + 'transaction', intent: prefix + 'plan' }
  } catch { return null }
}
export type PreviewConfig = NonNullable<ReturnType<typeof previewConfig>>

export function clientBucket(request:NextRequest,config:PreviewConfig){
  // Trust this platform-owned header only inside the Vercel runtime, never on a
  // self-hosted/local server. No browser-submitted forwarding chain is accepted.
  const ip=process.env.VERCEL==='1'?request.headers.get('x-vercel-forwarded-for')||'':''
  return isIP(ip)?createHmac('sha256',config.secret).update('folio-client-v1:'+ip).digest('hex'):'shared-unattributed'
}
export function proofFor(token: string) {
  return createHmac('sha256', token).update('folio-owner-csrf-v1').digest('hex')
}
export function same(a: string, b: string) {
  const one = Buffer.from(a), two = Buffer.from(b)
  return one.length === two.length && timingSafeEqual(one, two)
}
export function validToken(value: string | undefined, prefix: 'fs' | 'ft') {
  return !!value && credential.test(value) && value.startsWith(prefix + '_')
}
export function cookieOptions(config: PreviewConfig, seconds: number) {
  return { httpOnly: true, secure: config.secure, sameSite: 'lax' as const,
    path: '/', maxAge: seconds } // Deliberately no Domain.
}
export function back(config: PreviewConfig, result?: string) {
  const url = new URL(config.product ? (result === 'success' ? '/dashboard' : '/auth/login') : '/auth/google-test', config.origin)
  if (result) url.searchParams.set('result', result)
  return NextResponse.redirect(url, { status: 303, headers: privateHeaders })
}
export function disabled() {
  return new NextResponse('Not found', { status: 404, headers: privateHeaders })
}

export async function callPreview(config: PreviewConfig, body: Record<string, unknown>, target: 'google' | 'mfa' | 'account' = 'google') {
  try {
    const response = await fetch(target !== 'google' ? config.api.replace(/\/google$/, '/' + target) : config.api, { method: 'POST', cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(25000), headers: {
        'Content-Type': 'application/json', 'x-folio-auth-gateway': config.secret,
        ...(typeof body.time_zone==='string'?{'x-folio-time-zone':body.time_zone}:{}),
      }, body: JSON.stringify(Object.fromEntries(Object.entries(body).filter(([key])=>key!=="time_zone"))) })
    if (!response.ok) return null
    return await response.json() as Record<string, unknown>
  } catch { return null } // Never log body, code, cookies or gateway credentials.
}

async function formProof(request: NextRequest) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return null
  const reader = request.body?.getReader()
  if (!reader) return null
  let body = ''
  const decoder = new TextDecoder()
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    body += decoder.decode(value, { stream: true })
    if (body.length > 2048) { await reader.cancel(); return null }
  }
  const parameters = new URLSearchParams(body)
  return parameters.getAll('proof').length === 1 ? parameters.get('proof') : null
}

export async function prepare(request: NextRequest) {
  if (request.method !== "GET") return new NextResponse(null, { status: 405, headers: privateHeaders })
  const config = previewConfig()
  if (!config) return disabled()
  const response = back(config)
  if (!proofShape.test(request.cookies.get(config.csrf)?.value || '')) {
    response.cookies.set(config.csrf, randomBytes(32).toString('base64url'), cookieOptions(config, 3600))
  }
  return response
}

export async function start(request: NextRequest) {
  if (request.method !== "POST") return new NextResponse(null, { status: 405, headers: privateHeaders })
  const config = previewConfig()
  if (!config) return disabled()
  const proof = await formProof(request)
  const expected = request.cookies.get(config.csrf)?.value || ''
  if (request.headers.get('origin') !== config.origin || !proofShape.test(expected) ||
      !proof || !(request.nextUrl.pathname.endsWith('/link') ? validToken(request.cookies.get(config.session)?.value,'fs') && same(proof,proofFor(request.cookies.get(config.session)!.value)) : same(proof, expected))) return back(config, 'request_failed')
  const linking = request.nextUrl.pathname.endsWith('/link')
  const session = request.cookies.get(config.session)?.value
  if (linking && (!validToken(session, 'fs') || !proof || !same(proof, proofFor(session!)))) return back(config, 'request_failed')
  const result = await callPreview(config, { action: 'start', client_bucket:clientBucket(request,config), ...(linking ? {mode:'link',session,proof} : {}) })
  if (!result || typeof result.url !== 'string' || typeof result.credential !== 'string' ||
      !validToken(result.credential, 'ft')) return back(config, 'unavailable')
  let target: URL
  try { target = new URL(result.url) } catch { return back(config, "unavailable") }
  // An upstream response cannot turn this into an arbitrary redirect.
  if (target.origin !== 'https://accounts.google.com' || target.pathname !== '/o/oauth2/v2/auth' ||
      target.username || target.password || target.searchParams.get('redirect_uri') !== config.origin + '/api/auth/google/callback') {
    return back(config, 'unavailable')
  }
  const response = NextResponse.redirect(target, { status: 303, headers: privateHeaders })
  const plan=request.nextUrl.searchParams.getAll("plan").length===1?parsePaidPlan(request.nextUrl.searchParams.get("plan")):null
  response.cookies.set(config.intent,plan||"",cookieOptions(config,plan?600:0))
  response.cookies.set(config.pending, result.credential, cookieOptions(config, 300))
  return response
}

export async function callback(request: NextRequest) {
  if (request.method !== "GET") return new NextResponse(null, { status: 405, headers: privateHeaders })
  const config = previewConfig()
  if (!config) return disabled()
  const params = request.nextUrl.searchParams
  const pending = request.cookies.get(config.pending)?.value
  const failure = (reason: string) => {
    const response = back(config, reason)
    response.cookies.set(config.pending, '', cookieOptions(config, 0))
    return response
  }
  if (!validToken(pending, 'ft') || ['state', 'code', 'error'].some(key => params.getAll(key).length > 1)) return failure('request_failed')
  const state = params.get('state'), code = params.get('code'), error = params.get('error')
  if (!state || state.length > 128 || code && code.length > 4096 || error && error.length > 128) return failure('request_failed')
  const result = await callPreview(config, { action: 'callback', client_bucket:clientBucket(request,config), credential: pending, state, code, error, session: request.cookies.get(config.session)?.value || '' })
  if (result?.status === 'linked' && config.product) {
    const response = back(config, 'linked')
    response.cookies.set(config.session, '', cookieOptions(config, 0))
    response.cookies.set(config.pending, '', cookieOptions(config, 0))
    return response
  }
  if (result?.status === 'mfa_required' && typeof result.credential === 'string' && validToken(result.credential, 'ft')) {
    const response = NextResponse.redirect(new URL(config.product ? '/auth/verify' : '/auth/verify-test', config.origin), { status: 303, headers: privateHeaders })
    response.cookies.set(config.pending, '', cookieOptions(config, 0))
    response.cookies.set(config.session, '', cookieOptions(config, 0))
    response.cookies.set(config.challenge, result.credential, cookieOptions(config, 300))
    return response
  }
  if (!result || result.status !== 'signed_in' || typeof result.credential !== 'string' ||
      !validToken(result.credential, 'fs') || typeof result.expires_at !== 'string') {
    const allowed = ['cancelled', 'link_required', 'email_verification_required', 'mfa_required']
    return failure(typeof result?.status === 'string' && allowed.includes(result.status) ? result.status : 'request_failed')
  }
  const seconds = Math.floor((Date.parse(result.expires_at) - Date.now()) / 1000)
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 604800) return failure('request_failed')
  const plan=parsePaidPlan(request.cookies.get(config.intent)?.value)
  const response = config.product&&plan?NextResponse.redirect(new URL(planPaymentHref(plan),config.origin),{status:303,headers:privateHeaders}):failure('success')
  response.cookies.set(config.pending,'',cookieOptions(config,0))
  response.cookies.set(config.intent,'',cookieOptions(config,0))
  response.cookies.set(config.session, result.credential, cookieOptions(config, seconds))
  return response
}

export async function logout(request: NextRequest) {
  if (request.method !== "POST") return new NextResponse(null, { status: 405, headers: privateHeaders })
  const config = previewConfig()
  if (!config) return disabled()
  const token = request.cookies.get(config.session)?.value
  const proof = await formProof(request)
  if (request.headers.get('origin') !== config.origin || !validToken(token, 'fs') ||
      !proof || !same(proof, proofFor(token!))) return back(config, 'request_failed')
  const result = await callPreview(config, { action: 'logout', credential: token, proof })
  if (!result || result.status !== 'signed_out') return back(config, 'unavailable')
  const response = back(config, 'signed_out')
  response.cookies.set(config.session, '', cookieOptions(config, 0))
  response.cookies.set(config.pending, '', cookieOptions(config, 0))
  response.cookies.set(config.challenge, '', cookieOptions(config, 0))
  response.cookies.set(config.setup, '', cookieOptions(config, 0))
  return response
}
