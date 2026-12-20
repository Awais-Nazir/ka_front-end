import { API_BASE_URL, PUBLIC_API_BASE_URL, type GetSessionToken } from './api'
import { readSse } from './chat-stream'
import type { LeadForm } from './lead-forms'
import type { WidgetAccent, WidgetIcon } from './widget'

export interface ChatProfile {
  retention_days?: number
  capture_leads?: boolean
  lead_form?: LeadForm
  contacts?: { email?:string; phone?:string; whatsapp?:string }
  display_name: string
  subtitle?: string
  greeting: string
  fallback_message: string
  hosted_accent?: WidgetAccent
  icon?: WidgetIcon
}

export type TimeSlot = { id: string; starts_at: string }
export type BookingTarget = { path: '/book' | `/widget/${string}/book`; body: { slug: string } | { origin: string } }

export interface HostedSession extends ChatProfile {
  slots?: TimeSlot[]
  session: string
}

export interface HostedReply {
  question_id?: string | null
  answer: string
  answered: boolean
  sources?: { number: number; name: string; page?: number | null; excerpt?: string }[]
}

export type ConnectHosted = (signal: AbortSignal) => Promise<HostedSession>
export type ReplyStage = 'searching' | 'writing'
export type AskHosted = (
  session: string, message: string, signal: AbortSignal, onProgress: (stage: ReplyStage) => void,
) => Promise<HostedReply>

export class HostedRequestError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message)
  }
}

type ResolvePath = '/resolve' | `/widget/${string}/resolve`
type AnswerPath = '/chat' | `/widget/${string}/chat`

type ReplyEvent =
  | { type: 'progress'; stage: ReplyStage }
  | { type: 'reply'; reply: HostedReply }
  | { type: 'error'; message: string; error_code: string }

function request(url: string, data: object, signal: AbortSignal, accept: string, token?: string | null) {
  return fetch((token ? API_BASE_URL : PUBLIC_API_BASE_URL || API_BASE_URL) + url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: accept,
      ...(token ? process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned' ? {'X-Folio-CSRF':token} : { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
    credentials: token && process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned' ? 'same-origin' : 'omit',
    body: JSON.stringify(data),
    signal,
  })

}

function errorMessage(message?: string, code?: string) {
  return new HostedRequestError(
    code === 'DAILY_MESSAGE_LIMIT' || code === 'AI_DAILY_LIMIT'
      ? 'This chat has reached its limit for today. Please try again after the daily reset.'
      : message || 'The chat is temporarily unavailable. Please try again.',
    code,
  )
}

async function checkResponse(response: Response) {
  if (response.ok) return
  const error = await response.json().catch(() => ({}))
  const validation = Array.isArray(error.detail) ? error.detail[0]?.msg : undefined
  throw errorMessage(error.message || validation, error.error_code)
}

export async function hostedRequest<T>(path: ResolvePath | BookingTarget['path'], data: object, signal: AbortSignal): Promise<T> {
  const response = await request('/hosted' + path, data, signal, 'application/json')
  await checkResponse(response)
  return response.json()
}

export async function hostedAnswer(
  path: AnswerPath | '/bot/preview/chat', data: object, signal: AbortSignal,
  onProgress: (stage: ReplyStage) => void, getToken?: GetSessionToken,
): Promise<HostedReply> {
  const send = (token?: string | null) => request(
    path === '/bot/preview/chat' ? path : '/hosted' + path,
    data, signal, 'text/event-stream', token,
  )
  let response = await send(await getToken?.())
  if (getToken && response.status === 401) {
    const token = await getToken(true)
    if (token) response = await send(token)
  }
  await checkResponse(response)
  if (!response.headers.get('content-type')?.startsWith('text/event-stream')) {
    return response.json()
  }
  if (!response.body) throw errorMessage()
  let answer: HostedReply | undefined
  await readSse<ReplyEvent>(response.body, event => {
    if (event.type === 'error') throw errorMessage(event.message, event.error_code)
    if (event.type === 'progress') onProgress(event.stage)
    if (event.type === 'reply') answer = event.reply
  })
  if (!answer) throw errorMessage('The connection ended before the answer was complete. Please try again.')
  return answer
}

export type FollowupAction = (action: "leads" | "feedback", data: object) => Promise<void>
export async function hostedFollowup(action: "leads" | "feedback", data:object) {
 const response=await request("/hosted/"+action,data,AbortSignal.timeout(15000),"application/json")
 await checkResponse(response)
}
