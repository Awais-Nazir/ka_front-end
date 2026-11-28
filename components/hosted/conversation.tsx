'use client'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ArrowUp, MessageCircle, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HostedRequestError, type AskHosted, type ConnectHosted, type HostedReply, type HostedSession, type ReplyStage } from '@/lib/hosted'
import { MAX_QUESTION_LENGTH } from '@/lib/usage'
import { isWidgetAccent, widgetAccents, type WidgetAccent } from '@/lib/widget'

const progressLabels: Record<ReplyStage, string> = {
  searching: 'Looking through the published information…',
  writing: 'Preparing an answer from the sources…',
}

export function HostedConversation({
  connect, ask, accent, preview = false, embedded = false,
}: {
  connect: ConnectHosted
  ask: AskHosted
  accent?: WidgetAccent
  preview?: boolean
  embedded?: boolean
}) {
  const [session, setSession] = useState<HostedSession>()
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
  const theme = accent ?? session?.hosted_accent
  const color = widgetAccents[isWidgetAccent(theme) ? theme : 'blue'].color

  useEffect(() => {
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
    <section style={{ '--primary': color } as CSSProperties} className={embedded
      ? 'flex min-h-0 flex-1 min-w-0 flex-col overflow-y-auto bg-card'
      : 'flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm'}
      aria-label={preview ? 'Public chat preview' : 'Visitor chat'}>
      <header className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MessageCircle size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          {preview
            ? <h3 className="font-semibold break-words">{session?.display_name || 'Chat preview'}</h3>
            : <h1 className="font-semibold break-words">{session?.display_name || 'Visitor chat'}</h1>}
          {session?.subtitle && <p className="break-words text-sm text-muted-foreground" dir="auto">{session.subtitle}</p>}
          {preview && <p className="text-xs text-muted-foreground">Preview uses your daily allowance</p>}
        </div>
        {session && <Button variant="ghost" size="icon" className="size-10 shrink-0" aria-label="Start a new chat" title="Start a new chat" disabled={!!pendingQuestion} onClick={restart}>
          <RotateCcw aria-hidden="true" />
        </Button>}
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
          ? 'min-h-24 flex-1 space-y-4 overflow-y-auto px-4 py-4'
          : 'min-h-45 max-h-[48dvh] space-y-4 overflow-y-auto px-4 py-5 sm:px-6'}
          role="log" aria-label="Conversation" aria-live="polite">
          <p dir="auto" className="mr-5 max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">{session.greeting}</p>
          {messages.map(({ question, reply }, index) => (
            <div key={index} className="space-y-3">
              <p dir="auto" className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary/10 px-4 py-3 text-sm leading-relaxed text-foreground">{question}</p>
              <div className="mr-5 max-w-[92%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">
                <p dir="auto" className="whitespace-pre-wrap break-words">{reply.answer}</p>
                {reply.sources.length > 0 && <ul className="mt-3 space-y-1 border-t border-border pt-2 text-xs text-muted-foreground" aria-label="Sources">
                  {reply.sources.map(source => (
                    <li key={source.number} className="break-words">Source {source.number} · {source.name}{source.page ? ` · page ${source.page}` : ''}</li>
                  ))}
                </ul>}
              </div>
            </div>
          ))}
          {pendingQuestion && <div className="space-y-3">
            <p dir="auto" className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary/10 px-4 py-3 text-sm text-foreground">{pendingQuestion}</p>
            <p className="text-sm text-muted-foreground">{progressLabels[stage]}</p>
          </div>}
          <div ref={messagesEnd} />
        </div>
        <form onSubmit={submit} className="space-y-3 border-t border-border bg-card px-4 py-4 sm:px-6">
          {questionError && <p className="text-sm text-destructive" role="alert">{questionError}</p>}
          <p id="chat-privacy-notice" className="text-xs leading-relaxed text-muted-foreground">
            Please leave out names, phone numbers, and sensitive information, including health details. {preview ? 'Preview messages stay out of the visitor inbox.' : 'The chatbot owner can see recent visitor questions for up to 7 days. Questions and relevant excerpts may be sent to the AI provider, which has its own retention policy.'}
          </p>
          {needsRestart ? <Button variant="outline" onClick={restart} type="button">Start a new chat</Button> : (
            <div className="flex items-end gap-2">
              <textarea aria-label="Your question" aria-describedby="chat-privacy-notice" dir="auto"
                rows={2} maxLength={MAX_QUESTION_LENGTH} value={draft} onChange={event => setDraft(event.target.value)}
                placeholder="Ask a question…" disabled={!!pendingQuestion}
                className="min-h-12 min-w-0 flex-1 resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-ring"
              />
              <Button aria-label="Send question" type="submit" size="icon" className="size-12 shrink-0 rounded-xl"
                disabled={!draft.trim() || !!pendingQuestion}><ArrowUp aria-hidden="true" />
              </Button>
            </div>
          )}
        </form>
      </>}
      <footer className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
        <Link href="/" target="_blank" rel="noreferrer" prefetch={false} className="underline-offset-2 hover:underline">Powered by Folio</Link>
      </footer>
    </section>
  )
}
