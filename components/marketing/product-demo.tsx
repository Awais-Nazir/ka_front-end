'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import Image from 'next/image'
import { ArrowUp, ChevronLeft, ChevronRight, Download, FileText, MessageCircle, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { DemoQuestionChoices, DemoQuestionInput } from '@/components/hosted/demo-questions'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cedarClinicPassages, cedarClinicPolicy, normalizeDemoQuestion, type CedarClinicPassage } from '@/lib/cedar-clinic-example'

type Turn = { id: number; question: string; passages: CedarClinicPassage[] }

const policyFileName = 'Cedar Clinic policy.pdf'
const pageCount = cedarClinicPolicy.pages.length

function PolicyViewer({ page, highlighted, onPageChange, allowZoom = true, showFilename = false }: {
  page: number
  highlighted: CedarClinicPassage[]
  onPageChange: (page: number) => void
  allowZoom?: boolean
  showFilename?: boolean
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
    if (rect.top >= bounds.top && rect.bottom <= bounds.bottom) return
    // Scroll only the PDF pane. The question and reading position stay in place.
    viewport.scrollTo({
      top: viewport.scrollTop + rect.top - bounds.top - (viewport.clientHeight - rect.height) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, [source, zoom])

  const pageTitle = cedarClinicPolicy.pages[page - 1].title
  const passages = cedarClinicPassages.filter(passage => passage.page === page)
  const { width, height, sectionLeft, sectionWidth, sectionHeight, sectionStart, sectionStep } = cedarClinicPolicy

  return <div className="folio-policy-viewer">
    <div className="folio-policy-toolbar" role="group" aria-label="Document controls">
      {showFilename && <span className="folio-policy-toolbar-file" title={policyFileName}>{policyFileName}</span>}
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
  const [draft, setDraft] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [askedExamples, setAskedExamples] = useState<string[]>([])
  const [documentPage, setDocumentPage] = useState(1)
  const [preview, setPreview] = useState<{ passages: CedarClinicPassage[]; page: number } | null>(null)
  const composer = useRef<HTMLInputElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const previewTrigger = useRef<HTMLButtonElement>(null)
  const nextTurnId = useRef(0)
  const instructionsId = useId()
  const highlighted = turns.at(-1)?.passages ?? []
  const remaining = cedarClinicPassages.filter(({ id }) => !askedExamples.includes(id))

  useEffect(() => {
    if (turns.length && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight
  }, [turns])

  function ask(question: string) {
    const text = question.trim()
    if (!text) return
    const normalized = normalizeDemoQuestion(text)
    const example = cedarClinicPassages.find(({ example }) => normalizeDemoQuestion(example) === normalized)
    const turn = { id: nextTurnId.current++, question: text, passages: example ? [example] : [] }
    setTurns(previous => [...previous.slice(-19), turn])
    if (example) {
      setAskedExamples(previous => previous.includes(example.id) ? previous : [...previous, example.id])
      setDocumentPage(example.page)
    }
    setDraft('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(draft)
  }

  function openPreview(event: MouseEvent<HTMLButtonElement>, passages: CedarClinicPassage[], page: number) {
    previewTrigger.current = event.currentTarget
    setPreview({ passages, page })
  }

  return <section className="folio-demo" id="demo" aria-label="Try the Cedar Clinic example" tabIndex={-1}>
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

    <div className="folio-demo-grid" data-theme="visitor">
      <div className="folio-demo-conversation">
        <div className="folio-demo-chat-heading">
          <span><MessageCircle size={19} aria-hidden="true" /></span>
          <div><strong>Cedar Clinic</strong><span>Scripted demo</span></div>
          <Button className="folio-demo-reset" type="button" variant="ghost" size="icon" aria-label="Reset demo chat"
            title="Reset demo chat" disabled={!turns.length && !draft} onClick={() => {
              setTurns([])
              setAskedExamples([])
              setDraft('')
              setDocumentPage(1)
              composer.current?.focus()
            }}>
            <RotateCcw aria-hidden="true" />
          </Button>
        </div>
        <div className="folio-demo-messages" ref={transcript} role="log" aria-label="Sample conversation" tabIndex={0}>
          <p className="folio-demo-answer">Ask about changing a booking, arriving late, or getting a deposit back.</p>
          {turns.map(({ id, question, passages }) => <div className="folio-demo-turn" key={id}>
            <p className="folio-demo-question" dir="auto">{question}</p>
            <div className="folio-demo-answer">
              {passages.length ? <>
                {passages.map(passage => <p key={passage.id}>{passage.text}</p>)}
                <Button type="button" variant="ghost" className="folio-demo-source-link" aria-haspopup="dialog"
                  aria-label={`View source on page ${passages[0].page}`}
                  onClick={event => openPreview(event, passages, passages[0].page)}>
                  <FileText aria-hidden="true" />
                  <span>View source</span>
                  <span className="folio-demo-source-page" aria-hidden="true">p. {passages[0].page}</span>
                </Button>
              </> : <p>This demo uses preset questions. Your live Folio chatbot can answer questions like this if the answer is in a document you’ve shared.</p>}
            </div>
          </div>)}
        </div>
        <div className="folio-demo-compose">
          <p className="folio-demo-prompt" id={instructionsId}>{remaining.length
            ? 'Pick an example or start typing to find one.'
            : 'You’ve tried all six examples. Reset the demo to start again.'}</p>
          <DemoQuestionChoices questions={remaining} onAsk={(question, restoreFocus) => {
            if (restoreFocus) composer.current?.focus()
            ask(question)
          }} />
          <form onSubmit={submit} className="folio-demo-form">
            <DemoQuestionInput label="Your question" inputRef={composer} descriptionId={instructionsId}
              draft={draft} onChange={setDraft} onAsk={ask} questions={remaining} maxLength={500} />
            <Button type="submit" className="folio-primary" aria-describedby={instructionsId} disabled={!draft.trim()}>
              Send <ArrowUp aria-hidden="true" />
            </Button>
          </form>
        </div>
      </div>

      <div className="folio-demo-document">
        <div className="folio-demo-file">
          <span className="folio-demo-file-icon"><FileText size={18} aria-hidden="true" /></span>
          <div><strong>{policyFileName}</strong><span>{pageCount} pages</span></div>
          <Button type="button" className="folio-demo-preview-button" variant="ghost" aria-haspopup="dialog"
            onClick={event => openPreview(event, highlighted, documentPage)}>Preview document</Button>
        </div>
        <PolicyViewer page={documentPage} highlighted={highlighted} showFilename onPageChange={setDocumentPage} />
      </div>
    </div>

    <Dialog open={preview !== null} onOpenChange={open => { if (!open) setPreview(null) }}>
      <DialogContent className="folio-demo-preview" onCloseAutoFocus={event => {
        event.preventDefault()
        previewTrigger.current?.focus()
      }}>
        <DialogHeader>
          <DialogTitle>{policyFileName}</DialogTitle>
          <DialogDescription>Fictional appointment and payment policy</DialogDescription>
        </DialogHeader>
        {preview && <PolicyViewer page={preview.page} highlighted={preview.passages} allowZoom
          onPageChange={page => setPreview({ ...preview, page })} />}
        <a className="folio-demo-download" href="/cedar-clinic-policy.pdf" download>
          <Download size={16} aria-hidden="true" /> Download sample document
        </a>
      </DialogContent>
    </Dialog>
  </section>
}
