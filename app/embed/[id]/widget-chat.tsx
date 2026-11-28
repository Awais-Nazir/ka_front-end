'use client'

import { useCallback, useEffect, useState } from 'react'
import { HostedConversation } from '@/components/hosted/conversation'
import { API_BASE_URL } from '@/lib/api'
import { hostedRequest, type AskHosted, type ConnectHosted, type HostedReply, type HostedSession } from '@/lib/hosted'
import { widgetAccents, type WidgetAccent } from '@/lib/widget'

export function WidgetChat({ id, origin, accent }: { id: string; origin: string; accent: WidgetAccent }) {
  const [opened, setOpened] = useState(false)
  const path = `/widget/${id}` as const
  const color = widgetAccents[accent].color

  useEffect(() => {
    if (window.parent === window) return
    const controller = new AbortController()
    let checkedIn = false

    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== origin || event.data?.channel !== 'folio-widget') return
      if (event.data.type === 'probe') {
        window.parent.postMessage({ channel: 'folio-widget', type: 'ready', color }, origin)
        if (checkedIn) return
        checkedIn = true
        void fetch(`${API_BASE_URL}/hosted${path}/check-in`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ origin }),
          credentials: 'omit',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        }).catch(() => {})
      }
      if (event.data.type === 'open' && checkedIn) {
        setOpened(true)
        window.focus()
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') window.parent.postMessage({ channel: 'folio-widget', type: 'close' }, origin)
    }

    addEventListener('message', receive)
    addEventListener('keydown', closeOnEscape)
    window.parent.postMessage({ channel: 'folio-widget', type: 'loaded' }, origin)
    return () => {
      controller.abort()
      removeEventListener('message', receive)
      removeEventListener('keydown', closeOnEscape)
    }
  }, [color, origin, path])

  const connect = useCallback<ConnectHosted>(
    signal => hostedRequest<HostedSession>(`${path}/resolve`, { origin }, signal),
    [origin, path],
  )
  const ask = useCallback<AskHosted>(
    (session, message, signal) => hostedRequest<HostedReply>(`${path}/chat`, { origin, session, message }, signal),
    [origin, path],
  )

  return (
    <main className="flex h-dvh min-w-0 flex-col" style={{ '--primary': color } as React.CSSProperties}>
      {opened && <HostedConversation connect={connect} ask={ask} embedded />}
    </main>
  )
}
