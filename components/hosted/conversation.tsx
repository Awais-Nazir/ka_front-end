'use client'

import { useEffect, useLayoutEffect, useId, useRef, useState, type CSSProperties, type Ref } from 'react'
import { ArrowUp, CircleAlert, RotateCcw, ShieldCheck, X } from 'lucide-react'
import Link from 'next/link'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { SourceCitation } from '@/components/chat/message'
import { AnswerFeedback, VisitorFollowup } from './visitor-followup'
import type { FollowupAction } from '@/lib/hosted'
import { Button } from '@/components/ui/button'
import { normalizeDemoQuestion } from '@/lib/cedar-clinic-example'
import { BookingDialog } from './booking-dialog'
import { type BookingTarget, HostedRequestError, type AskHosted, type ChatProfile, type ConnectHosted, type HostedReply, type HostedSession, type ReplyStage } from '@/lib/hosted'
import { MAX_QUESTION_LENGTH } from '@/lib/usage'
import { isWidgetIcon, widgetAppearance, type WidgetAccent, type WidgetIcon } from '@/lib/widget'
import { WidgetGlyph } from './widget-glyph'
import { DemoQuestionChoices, DemoQuestionInput, type DemoQuestion } from './demo-questions'

const progressLabels: Record<ReplyStage, string> = {
  searching: 'Checking the documents…',
  writing: 'Putting the answer together…',
}

type ConversationMode =
  | { connect: ConnectHosted; ask: AskHosted; sample?: never; answerSample?: never }
  | { sample: ChatProfile; answerSample?: (question: string) => HostedReply; connect?: never; ask?: never }

type ChatIssue = {
  kind: 'offline' | 'reconnect' | 'limit' | 'request'
  message: string
}

function chatIssue(error: unknown, connecting = false): ChatIssue {
  if (!navigator.onLine) return { kind: 'offline', message: 'You’re offline. Reconnect to the internet and try again.' }
  if (error instanceof HostedRequestError) {
    switch (error.code) {
      case 'SUBSCRIPTION_EXPIRED':
      case 'QUESTION_ALLOWANCE_EXHAUSTED':
        return {kind:'limit',message:error.message}
      case 'DAILY_MESSAGE_LIMIT':
      case 'AI_DAILY_LIMIT':
        return { kind: 'limit', message: 'This chat has reached today’s limit. Try again after the daily reset.' }
      case 'HOSTED_SESSION_EXPIRED':
        return { kind: 'reconnect', message: 'This chat session has ended. Start a new chat to send your question.' }
      case 'HOSTED_UNAVAILABLE':
        return { kind: 'reconnect', message: 'This chat is unavailable right now. You can try opening it again.' }
      default:
        return { kind: 'request', message: error.message }
    }
  }
  return {
    kind: 'request',
    message: connecting ? 'We couldn’t open the chat. Please try again.' : 'We couldn’t finish the answer. Send your question again to retry.',
  }
}

export function HostedConversation({
  booking, connect, ask, sample, answerSample, accent, icon, preview = false, embedded = false, hosted = false, onClose, closeRef, exampleQuestions, followup,
}: ConversationMode & {
  booking?: BookingTarget
  followup?: FollowupAction
  accent?: WidgetAccent
  icon?: WidgetIcon
  preview?: boolean
  embedded?: boolean
  hosted?: boolean
  onClose?: () => void
  closeRef?: Ref<HTMLButtonElement>
  exampleQuestions?: readonly DemoQuestion[]
}) {
  const [connected, setConnected] = useState<HostedSession>()
  const session = sample ? { ...sample, session: '' } : connected
  const [messages, setMessages] = useState<{ question: string; reply: HostedReply }[]>([])
  const [draft, setDraft] = useState('')
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [stage, setStage] = useState<ReplyStage>('searching')
  const [connectionError, setConnectionError] = useState<ChatIssue>()
  const [questionError, setQuestionError] = useState<ChatIssue>()
  const [attempt, setAttempt] = useState(0)
  const [dataOpen, setDataOpen] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const demoInput = useRef<HTMLInputElement>(null)
  const followNewMessages = useRef(true)
  const privacyId = useId()
  const privacyDetailsId = useId()
  const inputId = useId()
  const Heading = preview || (sample && !hosted) ? 'h3' : 'h1'
  const mode = embedded ? 'embedded' : hosted ? 'hosted' : 'preview'
  const { fill, ink } = widgetAppearance(accent ?? session?.hosted_accent)
  const glyph = icon ?? (isWidgetIcon(session?.icon) ? session.icon : 'chat')
  const needsReconnect = questionError?.kind === 'reconnect'
  const publicChat = !preview && !sample
  const offerContact = messages.some(({ question, reply }) =>
    !reply.answered || /\b(contact|call(?:back)?|email|whatsapp|human|agent|representative|real person|talk to|speak to|reach out)\b/i.test(question)
  ) || messages.filter(({ reply }) => reply.question_id).length >= 2
  const remainingExamples = exampleQuestions?.filter(({ example }) =>
    !messages.some(({ question }) => normalizeDemoQuestion(question) === normalizeDemoQuestion(example)),
  )

  useEffect(() => {
    if (!connect) return
    const controller = new AbortController()
    void connect(AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
      .then(result => { if (!controller.signal.aborted) setConnected(result) })
      .catch(error => {
        if (!controller.signal.aborted) setConnectionError(chatIssue(error, true))
      })
    return () => {
      controller.abort()
      inFlight.current?.abort()
    }
  }, [connect, attempt])

  useLayoutEffect(() => {
    const pane = transcript.current
    if (!pane || !followNewMessages.current) return
    const answer = pane.querySelector<HTMLElement>('.folio-chat-turn:last-child .folio-answer-text')
    if (pendingQuestion || questionError) {
      pane.scrollTop = pane.scrollHeight
    } else if (answer) {
      // Fit short replies in full. For long ones, stop at the first line.
      const top = answer.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop
      pane.scrollTop = Math.min(pane.scrollHeight, Math.max(0, top - 20))
    }
  }, [messages, pendingQuestion, questionError, stage])

  function restart(preserveQuestion = false) {
    setConnected(undefined)
    setConnectionError(undefined)
    setQuestionError(undefined)
    if (!preserveQuestion) setDraft('')
    setMessages([])
    followNewMessages.current = true
    setAttempt(value => value + 1)
  }

  async function sendQuestion(text: string) {
    const question = text.trim()
    if (!question || !session || inFlight.current || needsReconnect) return
    followNewMessages.current = true
    if (sample) {
      setDraft('')
      const reply = answerSample?.(question) ?? { answer: sample.fallback_message, answered: false }
      setMessages(previous => [...previous, { question, reply }])
      return
    }
    if (!ask) return

    const request = new AbortController()
    inFlight.current = request
    setDraft('')
    setPendingQuestion(question)
    setStage('searching')
    setQuestionError(undefined)
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(80000)])
      const reply = await ask(session.session, question, signal, progress => {
        if (!signal.aborted) setStage(progress)
      })
      if (!request.signal.aborted) setMessages(previous => [...previous, { question, reply }])
    } catch (error) {
      if (!request.signal.aborted) {
        setDraft(question)
        setQuestionError(chatIssue(error))
      }
    } finally {
      inFlight.current = null
      setPendingQuestion('')
    }
  }

  return (
    <section className={'folio-conversation folio-conversation--' + mode}
      data-theme={preview ? 'paper' : 'visitor'}
      data-demo-questions={exampleQuestions ? '' : undefined}
      style={{ '--folio-chat-accent': fill, '--folio-chat-on-accent': ink } as CSSProperties}
      aria-label={preview || sample ? 'Public chat preview' : 'Visitor chat'}>
      <header className="folio-chat-header">
        <div className="folio-chat-avatar"><WidgetGlyph size={22} icon={glyph} /></div>
        <div className="folio-chat-identity">
          <Heading dir="auto">{session?.display_name || (preview || sample ? 'Chat preview' : 'Visitor chat')}</Heading>
          {session?.subtitle && <p dir="auto">{session.subtitle}</p>}
          {preview && <p>Preview uses your question allowance</p>}
        </div>
        <div className="folio-chat-controls">
          {session && <Button variant="ghost" size="icon" aria-label="Start a new chat" title="Start a new chat"
            disabled={!!pendingQuestion} onClick={() => restart()}>
            <RotateCcw aria-hidden="true" />
          </Button>}
          {onClose && <Button ref={closeRef} variant="ghost" size="icon" aria-label="Close chat panel" title="Close chat panel" onClick={onClose}>
            <X aria-hidden="true" />
          </Button>}
        </div>
      </header>

      <div ref={transcript} className="folio-chat-runtime" role="region" aria-label="Chat messages" tabIndex={0}
        onScroll={event => {
          const pane = event.currentTarget
          followNewMessages.current = pane.scrollHeight - pane.scrollTop - pane.clientHeight < 64
        }}>
        {!session ? (
          <div className="folio-chat-state">
            {connectionError ? <>
              <h2>{connectionError.kind === 'offline' ? 'You’re offline' : 'Chat unavailable'}</h2>
              <p role="alert">{connectionError.message}</p>
              <Button variant="outline" className="folio-chat-retry" onClick={() => restart(true)}>Try again</Button>
            </> : <>
              <p role="status">Opening chat…</p>
              <div className="folio-chat-skeleton" aria-hidden="true" />
            </>}
          </div>
        ) : (
          <div className="folio-chat-log">
            <div className="folio-chat-log" role="log" aria-label="Conversation">
              <p className="folio-chat-bubble" dir="auto">{session.greeting}</p>
              {messages.map(({ question, reply }, index) => (
                <div key={index} className="folio-chat-turn">
                  <p className="folio-chat-bubble folio-chat-bubble--question" dir="auto">{question}</p>
                  <div className="folio-chat-bubble">
                    <div className="chat-markdown folio-answer-text" dir="auto"><Markdown remarkPlugins={[remarkGfm]} components={{a:({href,children})=>{const number=/^#source-(\d+)$/.exec(href||'');const source=number?reply.sources?.find(source=>source.number===Number(number[1])):undefined;return source?source.excerpt?<SourceCitation citation={{chunk_id:String(source.number),document_name:source.name,page_number:source.page??null,content_preview:source.excerpt}}/>:<span className="chat-source">{source.name}{source.page?` · page ${source.page}`:''}</span>:<a href={href} rel="noreferrer">{children}</a>}}}>{preview?reply.answer.replace(/\[Source (\d+)\]/g,(match,number)=>reply.sources?.some(source=>source.number===Number(number))?`[citation](#source-${number})`:match):reply.answer.replace(/[ \t]*\[Source [0-9]{1,2}\]/g,'')}</Markdown></div>
                    {publicChat && followup && reply.question_id && <AnswerFeedback send={followup} session={session.session} questionId={reply.question_id}/>}

                  </div>
                </div>
              ))}
            </div>
            {publicChat && followup && <VisitorFollowup suggested={offerContact} key={session.session} profile={session} session={session.session} send={followup}/>}
            {pendingQuestion && <div className="folio-chat-turn">
              <p className="folio-chat-bubble folio-chat-bubble--question" dir="auto">{pendingQuestion}</p>
              <p className="folio-chat-progress" role="status">{progressLabels[stage]}</p>
            </div>}
            {questionError && <div className={'folio-chat-alert' + (questionError.kind === 'limit' ? ' folio-chat-alert--limit' : '')}>
              <p className="folio-chat-alert-title" role="alert"><CircleAlert size={16} aria-hidden="true" /><span>{questionError.message}</span></p>
              {questionError.kind === 'limit' && publicChat && <>
                <p>For help today, contact the business directly.</p>
                {session.fallback_message.trim() && <p className="folio-chat-contact" dir="auto">{session.fallback_message}</p>}
              </>}
              {needsReconnect && <Button variant="outline" className="folio-chat-retry" onClick={() => restart(true)}>Open a new session</Button>}
            </div>}
          </div>
        )}
      </div>

      {booking && connected?.slots?.length && publicChat ? <BookingDialog key={connected.session} target={booking}
        slots={connected.slots} session={connected.session} disabled={!!pendingQuestion}
        suggested={!!messages.length && (!messages.at(-1)?.reply.answered || /\b(book|appointment|schedule|demo|consultation|quote|pricing)\b/i.test(messages.at(-1)!.question))} /> : null}

      {session && <form onSubmit={event => {
        event.preventDefault()
        void sendQuestion(draft)
      }} className="folio-chat-compose">
        {!!remainingExamples?.length && <div className="folio-chat-examples">
          <p>Example questions</p>
          <DemoQuestionChoices questions={remainingExamples} disabled={!!pendingQuestion || needsReconnect}
            onAsk={(question, restoreFocus) => {
              if (restoreFocus) demoInput.current?.focus()
              void sendQuestion(question)
            }} />
        </div>}
        <label className={embedded ? "sr-only" : undefined} htmlFor={inputId}>Your question</label>
        <div className="folio-chat-entry">
          {remainingExamples ? <DemoQuestionInput id={inputId} inputRef={demoInput} descriptionId={privacyId}
            draft={draft} onChange={setDraft} onAsk={question => void sendQuestion(question)} questions={remainingExamples}
            maxLength={MAX_QUESTION_LENGTH} busy={!!pendingQuestion} disabled={needsReconnect} />
          : <textarea id={inputId} aria-describedby={privacyId} dir="auto"
            rows={1} enterKeyHint="send" maxLength={MAX_QUESTION_LENGTH} value={draft}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }}
            placeholder={pendingQuestion ? 'Waiting for an answer…' : 'Type a question…'} readOnly={!!pendingQuestion}
          />}
          <Button aria-label="Send question" type="submit" className="folio-chat-send"
            aria-describedby={privacyId}
            disabled={!draft.trim() || !!pendingQuestion || needsReconnect}>
            {!embedded && "Send"} <ArrowUp aria-hidden="true" />
          </Button>
        </div>
        <p id={privacyId} className={embedded && !dataOpen ? "sr-only" : undefined}>{answerSample ? 'Scripted demo using the sample PDF. Your questions stay in this tab.'
          : preview ? 'Preview questions stay out of the visitor inbox.'
          : 'Leave out personal and health details. The chat owner can see questions for up to 7 days.'}</p>
      </form>}

      <footer className="folio-chat-footer">
        {dataOpen && <div id={privacyDetailsId} className="folio-chat-privacy">
          {answerSample ? 'This demo answers in your browser. Questions are never sent to Folio or an answer provider.'
            : 'Questions and relevant document excerpts may be sent to the answer provider, which has its own retention policy.'}
        </div>}
        <div className="folio-chat-footer-row">
          {session && <button type="button" aria-expanded={dataOpen} aria-controls={dataOpen ? privacyDetailsId : undefined}
            onClick={() => setDataOpen(value => !value)}>
            <ShieldCheck size={15} aria-hidden="true" />{embedded ? "Privacy" : "About your data"}
          </button>}
          <Link href="/" target="_blank" rel="noreferrer" prefetch={false}>Powered by Folio</Link>
        </div>
      </footer>
    </section>
  )
}
