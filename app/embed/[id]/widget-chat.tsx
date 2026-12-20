'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { HostedConversation } from '@/components/hosted/conversation'
import { PUBLIC_API_BASE_URL as API_BASE_URL } from '@/lib/api'
import { cedarClinicPassages } from '@/lib/cedar-clinic-example'
import { hostedAnswer, hostedFollowup, hostedRequest, type AskHosted, type ConnectHosted, type HostedSession } from '@/lib/hosted'
import { widgetAppearance, type WidgetAccent, type WidgetIcon } from '@/lib/widget'
import { folioSrgb } from '@/lib/folio-brand'

export function WidgetChat({ id, origin, accent, icon, showDemoQuestions }: {
  id: string; origin: string; accent: WidgetAccent; icon: WidgetIcon; showDemoQuestions: boolean
}) {
  const [openCount, setOpenCount] = useState(0)
  const closeButton = useRef<HTMLButtonElement>(null)
  const path = `/widget/${id}` as const
  const { fill, ink } = widgetAppearance(accent)
  const close = useCallback(() => {
    window.parent.postMessage({ channel: 'folio-widget', type: 'close' }, origin)
  }, [origin])

  useEffect(() => {
    if (window.parent === window) return
    const controller = new AbortController()
    let checkedIn = false

    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== origin || event.data?.channel !== 'folio-widget') return
      if (event.data.type === 'probe') {
        window.parent.postMessage({ channel: 'folio-widget', type: 'ready', color: fill, ink, panel: folioSrgb.panel, edge: folioSrgb.edge, icon }, origin)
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
        setOpenCount(count => count + 1)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) close()
    }

    addEventListener('message', receive)
    addEventListener('keydown', closeOnEscape)
    window.parent.postMessage({ channel: 'folio-widget', type: 'loaded' }, origin)
    return () => {
      controller.abort()
      removeEventListener('message', receive)
      removeEventListener('keydown', closeOnEscape)
    }
  }, [close, fill, ink, icon, origin, path])

  useEffect(() => {
    if (openCount) closeButton.current?.focus()
  }, [openCount])

  const connect = useCallback<ConnectHosted>(
    signal => hostedRequest<HostedSession>(`${path}/resolve`, { origin }, signal),
    [origin, path],
  )
  const ask = useCallback<AskHosted>(
    (session, message, signal, onProgress) => hostedAnswer(`${path}/chat`, { origin, session, message }, signal, onProgress),
    [origin, path],
  )

  return (
    <main className="folio-chat-frame" data-theme="visitor">
      {openCount > 0 && <HostedConversation booking={{ path: `${path}/book`, body: { origin } }} connect={connect} ask={ask} followup={(action,data)=>hostedFollowup(action,{...data,...{widget_id:id,origin}})} accent={accent} icon={icon} embedded onClose={close}
        closeRef={closeButton} exampleQuestions={showDemoQuestions ? cedarClinicPassages : undefined} />}
    </main>
  )
}
