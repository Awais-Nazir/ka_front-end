'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ArrowUp, FileText, RotateCcw, ShieldCheck, X } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HostedRequestError, type AskHosted, type ChatProfile, type ConnectHosted, type HostedReply, type HostedSession, type ReplyStage } from '@/lib/hosted'
import { MAX_QUESTION_LENGTH } from '@/lib/usage'
import { isWidgetIcon, widgetColor, widgetInk, type WidgetAccent, type WidgetIcon } from '@/lib/widget'
import { WidgetGlyph } from './widget-glyph'

const progressLabels: Record<ReplyStage, string> = {
  searching: 'Checking the documents…',
  writing: 'Putting the answer together…',
}

type ConversationMode =
  | { connect: ConnectHosted; ask: AskHosted; sample?: never }
  | { sample: ChatProfile; connect?: never; ask?: never }

export function HostedConversation({
  connect, ask, sample, accent, icon, preview = false, embedded = false, onClose,
}: ConversationMode & {
  accent?: WidgetAccent
  icon?: WidgetIcon
  preview?: boolean
  embedded?: boolean
  onClose?: () => void
}) {
  const [connectedSession, setSession] = useState<HostedSession>()
  const session = sample ? { ...sample, session: '' } : connectedSession
  const [messages, setMessages] = useState<{ question: string; reply: HostedReply }[]>([])
  const [draft, setDraft] = useState('')
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [stage, setStage] = useState<ReplyStage>('searching')
  const [connectionError, setConnectionError] = useState('')
  const [questionError, setQuestionError] = useState('')
  const [needsRestart, setNeedsRestart] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const inFlight = useRef<AbortController | null>(null)
  const messagesEnd = useRef<HTMLDivElement>(null)
  const privacyId = useId()
  const theme = accent ?? session?.hosted_accent
  const color = widgetColor(theme)
  const glyph = icon ?? (isWidgetIcon(session?.icon) ? session.icon : 'chat')

  useEffect(() => {
    if (!connect) return
    const controller = new AbortController()
    void connect(AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
      .then(result => { if (!controller.signal.aborted) setSession(result) })
      .catch(error => {
        if (!controller.signal.aborted) {
          setConnectionError(error instanceof HostedRequestError
            ? error.message : 'Could not open the chat. Please try again.')
        }
      })
    return () => {
      controller.abort()
      inFlight.current?.abort()
    }
  }, [connect, attempt])

  useEffect(() => {
    if (messages.length || pendingQuestion) messagesEnd.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, pendingQuestion])

  function restart() {
    setSession(undefined)
    setConnectionError('')
    setQuestionError('')
    setNeedsRestart(false)
    setDraft('')
    setMessages([])
    setAttempt(value => value + 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = draft.trim()
    if (!question || !session || inFlight.current) return
    if (sample) {
      setDraft('')
      setMessages(previous => [...previous, { question, reply: { answer: sample.fallback_message, answered: false } }])
      return
    }
    if (!ask) return

    const request = new AbortController()
    inFlight.current = request
    setDraft('')
    setPendingQuestion(question)
    setStage('searching')
    setQuestionError('')
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(80000)])
      const reply = await ask(session.session, question, signal, progress => {
        if (!signal.aborted) setStage(progress)
      })
      if (!request.signal.aborted) {
        setMessages(previous => [...previous, { question, reply }])
      }
    } catch (error) {
      if (!request.signal.aborted) {
        setDraft(question)
        setQuestionError(error instanceof HostedRequestError
          ? error.message : 'The answer could not be completed. Please try again.')
        setNeedsRestart(error instanceof HostedRequestError && ['HOSTED_UNAVAILABLE', 'HOSTED_SESSION_EXPIRED'].includes(error.code ?? ''))
      }
    } finally {
      inFlight.current = null
      setPendingQuestion('')
    }
  }

  return (
    <section style={{ '--primary': color, '--chat-ink': widgetInk(color) } as CSSProperties} className={embedded
      ? 'flex min-h-0 flex-1 min-w-0 flex-col overflow-y-auto bg-card overscroll-contain'
      : 'flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm'}
      aria-label={preview ? 'Public chat preview' : 'Visitor chat'}>
      <header className="flex shrink-0 items-start gap-3 border-b border-border bg-primary/6 px-4 py-3.5 sm:px-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-primary text-[var(--chat-ink)]">
          <WidgetGlyph size={20} icon={glyph} />
        </div>
        <div className="min-w-0 flex-1 py-1">
          {preview || sample
            ? <h3 className="wrap-anywhere font-semibold" dir="auto">{session?.display_name || 'Chat preview'}</h3>
            : <h1 className="wrap-anywhere font-semibold" dir="auto">{session?.display_name || 'Visitor chat'}</h1>}
          {session?.subtitle && <p className="wrap-anywhere text-sm text-muted-foreground" dir="auto">{session.subtitle}</p>}
          {preview && <p className="text-xs text-muted-foreground">Preview uses your daily allowance</p>}
        </div>
        {session && <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label="Start a new chat" title="Start a new chat" disabled={!!pendingQuestion} onClick={restart}>
          <RotateCcw aria-hidden="true" />
        </Button>}
        {onClose && <Button variant="ghost" size="icon" className="-ml-2 size-11 shrink-0" aria-label="Close chat panel" onClick={onClose}><X aria-hidden="true" /></Button>}
      </header>
      {!session ? (
        <div className="space-y-3 px-5 py-10 text-sm">
          {connectionError ? <>
            <p role="alert">{connectionError}</p>
            <Button variant="outline" onClick={restart}>Try again</Button>
          </> : <p role="status" className="text-muted-foreground">Opening chat…</p>}
        </div>
      ) : <>
        <div className={embedded
          ? 'min-h-24 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4'
          : 'min-h-45 max-h-[48dvh] space-y-4 overflow-y-auto px-4 py-5 sm:px-6'}
          role="log" aria-label="Conversation" aria-live="polite">
          <p dir="auto" className="mr-5 w-fit max-w-[88%] whitespace-pre-wrap wrap-anywhere rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">{session.greeting}</p>
          {messages.map(({ question, reply }, index) => (
            <div key={index} className="space-y-3">
              <p dir="auto" className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap wrap-anywhere rounded-2xl rounded-tr-sm border border-border/50 bg-primary px-4 py-3 text-sm leading-relaxed text-[var(--chat-ink)]">{question}</p>
              <div className="mr-5 w-fit max-w-[92%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">
                <p dir="auto" className="whitespace-pre-wrap wrap-anywhere">{preview ? reply.answer : reply.answer.replace(/[ \t]*\[Source [0-9]{1,2}\]/g, '')}</p>
                {preview && !!reply.sources?.length && <ul className="mt-3 space-y-1 border-t border-border pt-2 text-xs text-muted-foreground" aria-label="Sources">
                  {reply.sources.map(source => (
                    <li key={source.number} className="flex items-start gap-2 wrap-anywhere"><FileText size={13} className="mt-0.5 shrink-0" aria-hidden="true" /><span>Source {source.number} · {source.name}{source.page ? ` · page ${source.page}` : ''}</span></li>
                  ))}
                </ul>}
              </div>
            </div>
          ))}
          {pendingQuestion && <div className="space-y-3">
            <p dir="auto" className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap wrap-anywhere rounded-2xl rounded-tr-sm border border-border/50 bg-primary px-4 py-3 text-sm text-[var(--chat-ink)]">{pendingQuestion}</p>
            <p className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm text-muted-foreground">
              <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" aria-hidden="true"/>{progressLabels[stage]}
            </p>
          </div>}
          <div ref={messagesEnd} />
        </div>
        <form onSubmit={submit} className="shrink-0 space-y-2 border-t border-border bg-card px-4 py-3 sm:px-6">
          {questionError && <p className="text-sm text-destructive" role="alert">{questionError}</p>}
          <p id={privacyId} className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            {preview ? 'Preview questions stay out of the visitor inbox.'
              : 'Leave out personal and health details. The chatbot owner can see questions for up to 7 days.'}
          </p>
          <details className="text-xs leading-relaxed text-muted-foreground">
            <summary className="w-fit cursor-pointer rounded py-0.5 font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">About your data</summary>
            <p className="max-h-24 overflow-y-auto pt-1">Questions and relevant document excerpts may be sent to the answer provider, which has its own retention policy.</p>
          </details>
          {needsRestart ? <Button variant="outline" onClick={restart} type="button">Start a new chat</Button> : (
            <div className="flex items-end gap-2">
              <textarea aria-label="Your question" aria-describedby={privacyId} dir="auto"
                rows={1} enterKeyHint="send" maxLength={MAX_QUESTION_LENGTH} value={draft} onChange={event => setDraft(event.target.value)}
                onKeyDown={event => {
                  if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }}
                placeholder={pendingQuestion ? 'Waiting for an answer…' : 'Ask a question…'} readOnly={!!pendingQuestion}
                className="max-h-32 min-h-12 min-w-0 flex-1 field-sizing-content resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-ring"
              />
              <Button aria-label="Send question" type="submit" size="icon" className="size-12 shrink-0 rounded-xl border border-border/50 text-[var(--chat-ink)]"
                disabled={!draft.trim() || !!pendingQuestion}><ArrowUp aria-hidden="true" />
              </Button>
            </div>
          )}
        </form>
      </>}
      <footer className="shrink-0 border-t border-border px-4 py-2.5 text-center text-xs text-muted-foreground">
        <Link href="/" target="_blank" rel="noreferrer" prefetch={false} className="underline-offset-2 hover:underline">Powered by Folio</Link>
      </footer>
    </section>
  )
}
