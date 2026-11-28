'use client'

import { useCallback } from 'react'
import { HostedConversation } from '@/components/hosted/conversation'
import { hostedRequest, type AskHosted, type ConnectHosted, type HostedReply, type HostedSession } from '@/lib/hosted'

export function VisitorChat({ slug }: { slug: string }) {
  const connect = useCallback<ConnectHosted>(
    signal => hostedRequest<HostedSession>('/resolve', { slug }, signal),
    [slug],
  )
  const ask = useCallback<AskHosted>(
    (session, message, signal) => hostedRequest<HostedReply>('/chat', { slug, session, message }, signal),
    [slug],
  )
  return <HostedConversation connect={connect} ask={ask} />
}
