'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import Image from 'next/image'
import { ArrowUp, ChevronLeft, ChevronRight, Download, FileText, MessageCircle, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { DemoQuestionChoices, DemoQuestionInput } from '@/components/hosted/demo-questions'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cedarClinicPassages, cedarClinicPolicy, normalizeDemoQuestion, type CedarClinicPassage } from '@/lib/cedar-clinic-example'

type Turn = {
  id: number
  question: string
  passages: CedarClinicPassage[]
  streaming?: boolean
  revealedChars?: number
}

const policyFileName = 'Cedar Clinic policy.pdf'
const pageCount = cedarClinicPolicy.pages.length
const FEATURED_IDS = ['notice', 'late', 'deposit'] as const
const AUTO_PLAY_IDS = ['notice', 'deposit'] as const

function splitSourceExcerpt(text: string): [string, string] {
  const firstPeriod = text.indexOf('.')
  if (firstPeriod > 20 && firstPeriod < 130) {
    return [text.slice(0, firstPeriod + 1), text.slice(firstPeriod + 1)]
  }
  return [text.slice(0, 110), text.slice(110)]
}

function PolicyViewer({ page, highlighted, onPageChange, allowZoom = true, showFilename = true, focusTrigger }: {
  page: number
  highlighted: CedarClinicPassage[]
  onPageChange: (page: number) => void
  allowZoom?: boolean
  showFilename?: boolean
  focusTrigger?: number
}) {
  const [zoom, setZoom] = useState(false)
  const desk = useRef<HTMLDivElement>(null)
  const source = highlighted.find(passage => passage.page === page)?.id

  useEffect(() => {
    const viewport = desk.current
    const marker = viewport?.querySelector('[data-policy-highlight]')
    if (!source || !viewport || !marker) return
    const bounds = viewport.getBoundingClientRect()
    const rect = marker.getBoundingClientRect()
    if (!focusTrigger && rect.top >= bounds.top && rect.bottom <= bounds.bottom) return
    viewport.scrollTo({
      top: viewport.scrollTop + rect.top - bounds.top - (viewport.clientHeight - rect.height) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, [source, zoom, page, focusTrigger])

  const pageTitle = cedarClinicPolicy.pages[page - 1].title
  const passages = cedarClinicPassages.filter(passage => passage.page === page)
  const { width, height, sectionLeft, sectionWidth, sectionHeight, sectionStart, sectionStep } = cedarClinicPolicy

  return <div className="folio-policy-viewer">
    <div className="folio-policy-toolbar" role="group" aria-label="Document controls">
      {showFilename && <span className="folio-policy-toolbar-file" title={policyFileName}>
        <FileText size={14} aria-hidden="true" />
        <span>{policyFileName}</span>
      </span>}
      <div className="folio-policy-toolbar-pager">
        <Button type="button" variant="ghost" size="icon" aria-label="Previous page" disabled={page === 1}
          onClick={() => onPageChange(page - 1)}><ChevronLeft aria-hidden="true" /></Button>
        <span className="folio-policy-toolbar-page" aria-live="polite">Page {page} of {pageCount}</span>
        <Button type="button" variant="ghost" size="icon" aria-label="Next page" disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}><ChevronRight aria-hidden="true" /></Button>
      </div>
      {allowZoom && <Button type="button" variant="ghost" className="folio-policy-zoom" onClick={() => setZoom(!zoom)}>
        {zoom ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
        {zoom ? 'Fit width' : 'Zoom in'}
      </Button>}
    </div>
    <div key={page} ref={desk} className="folio-policy-desk" data-zoom={zoom || undefined} tabIndex={allowZoom ? 0 : undefined}
      role="region" aria-label={`Document page ${page}. ${pageTitle}`}>
      <figure className="folio-policy-paper">
        <Image src={`/demos/cedar-clinic-policy-${page}.webp`} width={width * 2} height={height * 2}
          unoptimized alt="" />
        {passages.filter(passage => highlighted.includes(passage)).map(({ id, index }) =>
          <span key={id} data-policy-highlight={id} className="folio-policy-highlight" aria-hidden="true" style={{
            left: `${sectionLeft / width * 100}%`,
            width: `${sectionWidth / width * 100}%`,
            top: `${(sectionStart + sectionStep * index) / height * 100}%`,
            height: `${sectionHeight / height * 100}%`,
          }}>
            <span className="folio-policy-highlight-badge">Source: page {page}</span>
          </span>,
        )}
        <figcaption className="sr-only">
          <h3>{pageTitle}</h3>
          <dl>{passages.map(passage => <div key={passage.id}>
            <dt>{page}.{passage.index + 1} {passage.title}{highlighted.includes(passage) && ' (highlighted source)'}</dt>
            <dd>{passage.text}</dd>
          </div>)}</dl>
        </figcaption>
      </figure>
    </div>
  </div>
}

export function ProductDemo() {
  const initialPassage = cedarClinicPassages.find(p => p.id === AUTO_PLAY_IDS[0]) ?? cedarClinicPassages[0]
  const [draft, setDraft] = useState('')
  const [turns, setTurns] = useState<Turn[]>([
    { id: 0, question: initialPassage.example, passages: [initialPassage] },
  ])
  const [askedExamples, setAskedExamples] = useState<string[]>([])
  const [documentPage, setDocumentPage] = useState(initialPassage.page)
  const [focusTrigger, setFocusTrigger] = useState(0)
  const [showAllPrompts, setShowAllPrompts] = useState(false)
  const [autoMode, setAutoMode] = useState(true)
  const [autoIndex, setAutoIndex] = useState(0)
  const [inView, setInView] = useState(false)
  const [preview, setPreview] = useState<{ passages: CedarClinicPassage[]; page: number } | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const composer = useRef<HTMLInputElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const previewTrigger = useRef<HTMLButtonElement>(null)
  const nextTurnId = useRef(1)
  const streamTimer = useRef<number | null>(null)
  const instructionsId = useId()

  const highlighted = turns.at(-1)?.passages ?? []

  // Show up to 3 featured prompts first unless expanded, filtering out already manually asked prompts
  const available = autoMode
    ? cedarClinicPassages
    : cedarClinicPassages.filter(({ id }) => !askedExamples.includes(id))
  const featured = available.filter(p => (FEATURED_IDS as readonly string[]).includes(p.id))
  const fallbackPool = featured.length ? featured : available
  const visibleChoices = showAllPrompts ? available : fallbackPool.slice(0, 3)
  const hasMoreChoices = !showAllPrompts && available.length > visibleChoices.length

  function clearStreamTimer() {
    if (streamTimer.current !== null) {
      window.clearInterval(streamTimer.current)
      streamTimer.current = null
    }
  }

  // Observe section visibility for gentle self-play
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(entries => {
      setInView(entries.some(e => e.isIntersecting))
    }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Self-playing demo cycle when visible and user hasn't taken over (disabled under reduced motion)
  useEffect(() => {
    if (!autoMode || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(() => {
      const nextIdx = (autoIndex + 1) % AUTO_PLAY_IDS.length
      const nextPassage = cedarClinicPassages.find(p => p.id === AUTO_PLAY_IDS[nextIdx])
      if (!nextPassage) return

      const id = nextTurnId.current++
      setTurns([{ id, question: nextPassage.example, passages: [nextPassage], streaming: true, revealedChars: 0 }])
      setDocumentPage(nextPassage.page)
      setFocusTrigger(c => c + 1)
      setAutoIndex(nextIdx)

      clearStreamTimer()
      let chars = 0
      const targetLen = nextPassage.text.length
      streamTimer.current = window.setInterval(() => {
        chars += Math.max(8, Math.ceil(targetLen / 16))
        if (chars >= targetLen) {
          clearStreamTimer()
          setTurns(prev => prev.map(t => t.id === id ? { ...t, streaming: false, revealedChars: undefined } : t))
        } else {
          setTurns(prev => prev.map(t => t.id === id ? { ...t, revealedChars: chars } : t))
        }
      }, 36)
    }, 4600)

    return () => {
      window.clearTimeout(timer)
    }
  }, [autoMode, inView, autoIndex])

  useEffect(() => () => clearStreamTimer(), [])

  useEffect(() => {
    if (turns.length && transcript.current) {
      transcript.current.scrollTop = transcript.current.scrollHeight
    }
  }, [turns])

  function stopAutoPlay() {
    clearStreamTimer()
    setAutoMode(false)
    setTurns(prev => prev.map(t => ({ ...t, streaming: false, revealedChars: undefined })))
  }

  function ask(question: string) {
    const text = question.trim()
    if (!text) return
    stopAutoPlay()
    const normalized = normalizeDemoQuestion(text)
    const example = cedarClinicPassages.find(({ example }) => normalizeDemoQuestion(example) === normalized)
    const turn: Turn = { id: nextTurnId.current++, question: text, passages: example ? [example] : [] }
    setTurns(previous => (autoMode ? [turn] : [...previous.slice(-11), turn]))
    if (example) {
      setAskedExamples(previous => previous.includes(example.id) ? previous : [...previous, example.id])
      setDocumentPage(example.page)
      setFocusTrigger(c => c + 1)
    }
    setDraft('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(draft)
  }

  function handleInlineSourceClick(event: MouseEvent<HTMLButtonElement>, passages: CedarClinicPassage[], page: number) {
    stopAutoPlay()
    if (window.matchMedia('(min-width: 900px)').matches) {
      setDocumentPage(page)
      setFocusTrigger(c => c + 1)
    } else {
      previewTrigger.current = event.currentTarget
      setPreview({ passages, page })
    }
  }

  function openMobileDoc(event: MouseEvent<HTMLButtonElement>) {
    stopAutoPlay()
    previewTrigger.current = event.currentTarget
    setPreview({ passages: highlighted, page: documentPage })
  }

  function replayOrReset() {
    clearStreamTimer()
    setDraft('')
    setAskedExamples([])
    setShowAllPrompts(false)
    setTurns([{ id: nextTurnId.current++, question: initialPassage.example, passages: [initialPassage] }])
    setDocumentPage(initialPassage.page)
    setFocusTrigger(c => c + 1)
    setAutoIndex(0)
    setAutoMode(true)
  }

  return <section ref={sectionRef} className="folio-demo" id="demo" aria-label="Try the Cedar Clinic example" tabIndex={-1}>
    <div className="folio-demo-ambient" aria-hidden="true">
      <svg className="folio-demo-ambient-svg" viewBox="0 0 1200 640" fill="none" preserveAspectRatio="xMidYMid slice">
        <g className="folio-demo-ambient-sheet-a">
          <rect x="44" y="42" width="170" height="224" rx="12" />
          <line x1="68" y1="82" x2="176" y2="82" />
          <line x1="68" y1="106" x2="188" y2="106" />
          <line x1="68" y1="130" x2="152" y2="130" />
          <line x1="68" y1="154" x2="180" y2="154" />
        </g>
        <g className="folio-demo-ambient-sheet-b">
          <rect x="990" y="340" width="176" height="236" rx="12" />
          <line x1="1014" y1="382" x2="1126" y2="382" />
          <line x1="1014" y1="408" x2="1140" y2="408" />
          <line x1="1014" y1="434" x2="1096" y2="434" />
          <line x1="1014" y1="460" x2="1132" y2="460" />
        </g>
      </svg>
    </div>

    <header className="folio-demo-intro">
      <h2>Try a sample chat</h2>
      <p><strong>This demo uses scripted replies and a fictional clinic policy.</strong> Live Folio generates answers from the documents you share.</p>
    </header>

    <div className="folio-demo-grid">
      <div className="folio-demo-conversation">
        <div className="folio-demo-chat-heading">
          <span className="folio-demo-chat-avatar"><MessageCircle size={19} aria-hidden="true" /></span>
          <div className="folio-demo-chat-meta">
            <strong>Cedar Clinic</strong>
            <span>{autoMode ? 'Live sample · tap any question' : 'Interactive sample'}</span>
          </div>
          <div className="folio-demo-head-actions">
            <Button type="button" variant="ghost" className="folio-demo-mobile-doc-btn" aria-haspopup="dialog"
              onClick={openMobileDoc}>
              <FileText size={15} aria-hidden="true" />
              <span>Policy doc</span>
            </Button>
            <Button className="folio-demo-reset" type="button" variant="ghost" size="icon"
              aria-label={autoMode ? 'Restart sample playback' : 'Replay sample demo'}
              title={autoMode ? 'Restart sample playback' : 'Replay sample demo'}
              onClick={replayOrReset}>
              {autoMode ? <RotateCcw size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
            </Button>
          </div>
        </div>

        <div className="folio-demo-messages" ref={transcript} role="log" aria-label="Sample conversation"
          aria-live={autoMode ? 'off' : 'polite'} tabIndex={0}>
          {turns.map(({ id, question, passages, streaming, revealedChars }) => {
            const primary = passages[0]
            const displayedText = primary && streaming && typeof revealedChars === 'number'
              ? primary.text.slice(0, revealedChars)
              : primary?.text
            const [highlightPart] = primary ? splitSourceExcerpt(primary.text) : ['']

            return <div className="folio-demo-turn" key={id}>
              <p className="folio-demo-question" dir="auto">{question}</p>
              <div className="folio-demo-answer">
                {primary ? <>
                  <p>{displayedText}{streaming && <span className="folio-demo-caret" aria-hidden="true" />}</p>
                  {!streaming && <div className="folio-demo-inline-source">
                    <div className="folio-demo-inline-source-top">
                      <span className="folio-demo-inline-badge">Source: page {primary.page}</span>
                      <span className="folio-demo-inline-clause">{primary.page}.{primary.index + 1} {primary.title}</span>
                    </div>
                    <p className="folio-demo-inline-quote">
                      <mark>{highlightPart}</mark>
                    </p>
                    <button type="button" className="folio-demo-inline-open"
                      aria-label={`View source on page ${primary.page} in Cedar Clinic policy`}
                      onClick={event => handleInlineSourceClick(event, passages, primary.page)}>
                      <FileText size={14} aria-hidden="true" />
                      <span>Open highlighted line in policy</span>
                    </button>
                  </div>}
                </> : <p>This demo uses preset questions. Your live Folio chatbot can answer questions like this if the answer is in a document you’ve shared.</p>}
              </div>
            </div>
          })}
        </div>

        <div className="folio-demo-compose" data-expanded-prompts={showAllPrompts || undefined}>
          <div className="folio-demo-prompt-row">
            <p className="folio-demo-prompt" id={instructionsId}>
              {available.length
                ? 'Tap a question or start typing:'
                : 'You’ve tried all six examples. Tap replay to restart.'}
            </p>
            {hasMoreChoices && <button type="button" className="folio-demo-more-btn"
              onClick={() => { stopAutoPlay(); setShowAllPrompts(true) }}>
              More questions ({available.length - visibleChoices.length})
            </button>}
          </div>
          <DemoQuestionChoices questions={visibleChoices} onAsk={(question, restoreFocus) => {
            if (restoreFocus) composer.current?.focus()
            ask(question)
          }} />
          <form onSubmit={submit} className="folio-demo-form">
            <DemoQuestionInput label="Your question" inputRef={composer} descriptionId={instructionsId}
              draft={draft} onChange={value => { if (autoMode && value) stopAutoPlay(); setDraft(value) }}
              onAsk={ask} questions={available.length ? available : cedarClinicPassages} maxLength={500} />
            <Button type="submit" className="folio-demo-send" aria-describedby={instructionsId} disabled={!draft.trim()}>
              Send <ArrowUp aria-hidden="true" />
            </Button>
          </form>
        </div>
      </div>

      <div className="folio-demo-document" data-theme="visitor">
        <PolicyViewer page={documentPage} highlighted={highlighted} showFilename
          focusTrigger={focusTrigger}
          onPageChange={page => { stopAutoPlay(); setDocumentPage(page) }} />
      </div>
    </div>

    <Dialog open={preview !== null} onOpenChange={open => { if (!open) setPreview(null) }}>
      <DialogContent className="folio-demo-preview" data-theme="visitor" onCloseAutoFocus={event => {
        event.preventDefault()
        previewTrigger.current?.focus()
      }}>
        <DialogHeader>
          <DialogTitle>{policyFileName}</DialogTitle>
          <DialogDescription>Fictional appointment and payment policy</DialogDescription>
        </DialogHeader>
        {preview && <PolicyViewer page={preview.page} highlighted={preview.passages} allowZoom showFilename={false}
          focusTrigger={focusTrigger + 1}
          onPageChange={page => setPreview({ ...preview, page })} />}
        <a className="folio-demo-download" href="/cedar-clinic-policy.pdf" download>
          <Download size={16} aria-hidden="true" /> Download sample document
        </a>
      </DialogContent>
    </Dialog>
  </section>
}
