'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import { FileText } from 'lucide-react'

interface Question {
  id: string
  question: string
  answered: boolean
  created_at: string
}

export function QuestionsInbox() {
  const api = useApiClient()
  const [questions, setQuestions] = useState<Question[]>([])
  const [offset, setOffset] = useState(0)
  const [next, setNext] = useState<number | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (start: number) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.get<{ questions: Question[]; next_offset: number | null }>('/bot/questions', {
        params: { offset: start }, timeout: 15000,
      })
      setQuestions(data.questions)
      setOffset(start)
      setNext(data.next_offset)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }, [api])

  useEffect(() => { void load(0) }, [load])

  async function remove(id: string) {
    setBusy(true)
    setError('')
    try {
      await api.delete('/bot/questions/' + id, { timeout: 15000 })
      await load(questions.length === 1 ? Math.max(0, offset - 20) : offset)
    } catch (cause) {
      setError(handleApiError(cause).message)
      setBusy(false)
    }
  }

  return <section className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6" aria-label="Questions inbox">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Questions inbox</h2>
        <p className="text-sm text-muted-foreground">Review the last 7 days of questions to see what customers need help with.</p>
      </div>
      <Button variant="outline" size="sm" disabled={busy} onClick={() => void load(0)}>Refresh</Button>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {questions.length === 0 && <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
      {busy ? 'Loading questions…' : error ? 'Refresh to try again.' : 'Visitor questions will appear here after someone uses your public chat.'}
    </p>}
    {!!questions.length && <ul className="divide-y divide-border rounded-lg border border-border">
      {questions.map(question => <li className="flex flex-wrap items-start gap-3 p-3 sm:flex-nowrap sm:p-4" key={question.id}>
        <div className="min-w-0 flex-1 space-y-1">
          <p dir="auto" className="whitespace-pre-wrap wrap-anywhere text-sm font-medium">{question.question}</p>
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="folio-status" data-tone={question.answered ? 'success' : 'warning'}>
              <span aria-hidden="true">{question.answered ? '✓' : '!'}</span>{question.answered ? 'Answered' : 'No answer found'}
            </span>
            <time dateTime={question.created_at}>{new Date(question.created_at).toLocaleString()}</time>
          </p>
          {question.answered && <AnswerDocuments id={question.id} />}
        </div>
        <Button aria-label={'Delete question: ' + question.question} variant="ghost" size="sm" disabled={busy} onClick={() => void remove(question.id)}>Delete</Button>
      </li>)}
    </ul>}
    {(offset > 0 || next !== null) && <div className="flex gap-2">
      <Button size="sm" variant="outline" disabled={busy || !offset} onClick={() => void load(Math.max(0, offset - 20))}>Previous</Button>
      <Button size="sm" variant="outline" disabled={busy || next === null} onClick={() => { if (next !== null) void load(next) }}>Next</Button>
    </div>}
  </section>
}

function AnswerDocuments({ id }: { id: string }) {
  const api = useApiClient()
  const [open, setOpen] = useState(false)
  const [documents, setDocuments] = useState<string[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    void api.get<{ sources: string[] }>(`/bot/questions/${id}/sources`, {
      signal: controller.signal, timeout: 10000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setDocuments(data.sources)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [api, id, open])

  return <div className="mt-2 text-sm">
    <Button type="button" size="sm" variant="ghost" aria-expanded={open} onClick={() => {
      setDocuments(undefined)
      setFailed(false)
      setOpen(value => !value)
    }}><FileText aria-hidden="true" />{open ? 'Hide answer documents' : 'View answer documents'}</Button>
    {open && (failed ? <p role="alert" className="mt-2 text-muted-foreground">Couldn’t load documents. Close this panel and try again.</p>
      : !documents ? <p role="status" className="mt-2 text-muted-foreground">Loading documents…</p>
        : documents.length ? <ul className="mt-2 list-disc space-y-1 pl-5">
          {documents.map((name, index) => <li key={index} className="wrap-anywhere">{name}</li>)}
        </ul> : <p className="mt-2 text-muted-foreground">No document references are available for this answer.</p>)}
  </div>
}
