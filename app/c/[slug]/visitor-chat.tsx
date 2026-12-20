'use client'

import { useCallback } from 'react'
import { HostedConversation } from '@/components/hosted/conversation'
import { cedarClinicPassages } from '@/lib/cedar-clinic-example'
import { hostedAnswer, hostedFollowup, hostedRequest, type AskHosted, type ConnectHosted, type HostedSession } from '@/lib/hosted'

export function VisitorChat({ slug, showDemoQuestions }: { slug: string; showDemoQuestions: boolean }) {
  const connect = useCallback<ConnectHosted>(
    signal => hostedRequest<HostedSession>('/resolve', { slug }, signal),
    [slug],
  )
  const ask = useCallback<AskHosted>(
    (session, message, signal, onProgress) => hostedAnswer('/chat', { slug, session, message }, signal, onProgress),
    [slug],
  )
  return <HostedConversation booking={{ path: '/book', body: { slug } }} connect={connect} ask={ask} followup={(action,data)=>hostedFollowup(action,{...data,...{slug}})} hosted exampleQuestions={showDemoQuestions ? cedarClinicPassages : undefined} />
}
