'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { HostedConversation } from '@/components/hosted/conversation'
import { WidgetGlyph } from '@/components/hosted/widget-glyph'
import { cedarClinicPassages, normalizeDemoQuestion } from '@/lib/cedar-clinic-example'
import type { ChatProfile, HostedReply } from '@/lib/hosted'
import { folioSrgb } from '@/lib/folio-brand'

const profile: ChatProfile = {
  display_name: 'Cedar Clinic',
  subtitle: 'Appointments and payments',
  greeting: 'Hi! Ask about our appointment and payment policy.',
  fallback_message: 'This demo uses preset questions. Your live Folio chatbot can answer questions like this if the answer is in a document you’ve shared.',
  hosted_accent: folioSrgb.action,
  icon: 'chat',
}

function answer(question: string): HostedReply {
  const normalized = normalizeDemoQuestion(question)
  const passage = cedarClinicPassages.find(({ example }) => normalizeDemoQuestion(example) === normalized)
  return passage
    ? { answer: passage.text, answered: true }
    : { answer: profile.fallback_message, answered: false }
}

export function CedarClinicChat() {
  return <HostedConversation sample={profile} answerSample={answer} hosted exampleQuestions={cedarClinicPassages} />
}

export function CedarClinicWidget({ initiallyOpen, preview }: { initiallyOpen: boolean; preview: boolean }) {
  const [open, setOpen] = useState(initiallyOpen)
  const launcher = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  const close = useCallback(() => {
    setOpen(false)
    launcher.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) close()
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [close, open])

  return <aside className="cedar-chat" aria-label="Cedar Clinic demo chat">
    {!preview && <div id={panelId} className="cedar-chat-panel" hidden={!open}>
      <HostedConversation sample={profile} answerSample={answer} embedded exampleQuestions={cedarClinicPassages}
        onClose={close} closeRef={closeButton} />
    </div>}
    <button ref={launcher} type="button" className="cedar-chat-launcher" aria-label={open ? 'Close chat' : 'Open chat'}
      aria-expanded={open} aria-controls={preview ? undefined : panelId}
      onClick={() => open ? close() : setOpen(true)}>
      {open ? <X size={24} aria-hidden="true" /> : <WidgetGlyph />}
    </button>
  </aside>
}
