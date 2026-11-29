'use client'

import { useCallback } from 'react'
import { HostedConversation } from '@/components/hosted/conversation'
import { hostedAnswer, hostedRequest, type AskHosted, type ConnectHosted, type HostedSession } from '@/lib/hosted'

export function VisitorChat({ slug }: { slug: string }) {
  const connect = useCallback<ConnectHosted>(
    signal => hostedRequest<HostedSession>('/resolve', { slug }, signal),
    [slug],
  )
  const ask = useCallback<AskHosted>(
    (session, message, signal, onProgress) => hostedAnswer('/chat', { slug, session, message }, signal, onProgress),
    [slug],
  )
  return <HostedConversation connect={connect} ask={ask} hosted />
}
