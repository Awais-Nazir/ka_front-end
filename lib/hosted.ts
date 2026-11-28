import { API_BASE_URL } from './api'

export interface ChatProfile {
  display_name: string
  greeting: string
  fallback_message: string
}

export interface HostedSession extends ChatProfile {
  session: string
}

export interface HostedReply {
  answer: string
  answered: boolean
  sources: { number: number; name: string; page?: number | null }[]
}

export type ConnectHosted = (signal: AbortSignal) => Promise<HostedSession>
export type AskHosted = (session: string, message: string, signal: AbortSignal) => Promise<HostedReply>

export class HostedRequestError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message)
  }
}

type ChatPath = '/resolve' | '/chat' | `/widget/${string}/${'resolve' | 'chat'}`

export async function hostedRequest<T>(path: ChatPath, data: object, signal: AbortSignal): Promise<T> {
  const response = await fetch(API_BASE_URL + '/hosted' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    credentials: 'omit',
    body: JSON.stringify(data),
    signal,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    const message = error.error_code === 'DAILY_MESSAGE_LIMIT' || error.error_code === 'AI_DAILY_LIMIT'
      ? 'This chat has reached its limit for today. Please try again after the daily reset.'
      : error.message || 'The chat is temporarily unavailable. Please try again.'
    throw new HostedRequestError(message, error.error_code)
  }

  return response.json()
}
