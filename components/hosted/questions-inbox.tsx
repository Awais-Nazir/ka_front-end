'use client'

import { useCallback, useEffect, useState, useRef } from 'react'
import { Pagination } from '@/components/dashboard/workflow'
import { FaqEditor } from '@/components/knowledge/faq-editor'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import {
  RowActions,
  DropdownMenuItem,
  DropdownMenuSeparator,
  FilterBar,
  SystemScope,
  HeaderActions,
} from '@/components/ui/system'
import { FileText } from 'lucide-react'

interface Question {
  id: string
  question: string
  needs_follow_up: boolean
  feedback_helpful: boolean | null
  answered: boolean
  created_at: string
}

export function QuestionsInbox() {
  const api = useApiClient()
  const request = useRef(0)
  const [days, setDays] = useState('7')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('status') === 'unanswered')
      setStatus('unanswered')
  }, [])
  const [questions, setQuestions] = useState<Question[]>([])
  const [correct, setCorrect] = useState<Question>()
  const [exporting, setExporting] = useState(false)
  const [offset, setOffset] = useState(0)
  const [next, setNext] = useState<number | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(
    async (start: number) => {
      const token = ++request.current
      setBusy(true)
      setError('')
      try {
        const { data } = await api.get<{ questions: Question[]; next_offset: number | null }>(
          '/bot/questions',
          {
            params: { offset: start, q: query, status, days },
            timeout: 15000,
          },
        )
        if (token !== request.current) return
        setQuestions(data.questions)
        setOffset(start)
        setNext(data.next_offset)
      } catch (cause) {
        if (token === request.current) setError(handleApiError(cause).message)
      } finally {
        if (token === request.current) setBusy(false)
      }
    },
    [api, query, status, days],
  )

  useEffect(() => {
    const timer = setTimeout(() => void load(0), 200)
    return () => {
      clearTimeout(timer)
      request.current++
    }
  }, [load])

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

  async function mark(question: Question) {
    setBusy(true)
    setError('')
    try {
      await api.put(
        '/bot/questions/' + question.id + '/follow-up',
        { needs_follow_up: !question.needs_follow_up },
        { timeout: 10000 },
      )
      await load(offset)
    } catch (cause) {
      setError(handleApiError(cause).message)
      setBusy(false)
    }
  }
  async function exportCsv() {
    setExporting(true)
    setError('')
    try {
      const { data } = await api.get<Blob>('/bot/inquiries.csv?scope=questions', {
        responseType: 'blob',
        timeout: 15000,
      })
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'folio-questions.csv'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setExporting(false)
    }
  }

  const shown = questions
  return (
    <section
      className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      aria-label="Questions inbox"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">
            Review recorded questions from the last 7 days. Sensitive questions are masked; not all
            traffic is retained.
          </p>
        </div>
        <HeaderActions>
          <Button variant="outline" size="sm" disabled={exporting} onClick={() => void exportCsv()}>
            {exporting ? 'Exporting…' : 'Export all questions'}
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void load(0)}>
            Refresh
          </Button>
        </HeaderActions>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {questions.length === 0 && (
        <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
          {busy
            ? 'Loading questions…'
            : error
              ? 'Refresh to try again.'
              : query || status !== 'all' || days !== '7'
                ? 'No matches. Try clearing the filters.'
                : 'Visitor questions will appear here after someone uses your public chat.'}
        </p>
      )}
      {(!!questions.length || query || status !== 'all' || days !== '7') && (
        <SystemScope className="inline-controls">
          <FilterBar
            compactOnMobile
            search={{
              label: 'Search recorded questions',
              placeholder: 'Search questions',
              value: query,
              onChange: setQuery,
            }}
            filters={[
              {
                id: 'question-status',
                label: 'Question status',
                value: status,
                onChange: setStatus,
                options: [
                  { label: 'All questions', value: 'all' },
                  { label: 'Needs follow-up', value: 'pending' },
                  { label: 'Unanswered', value: 'unanswered' },
                  { label: 'Answered', value: 'answered' },
                  { label: 'Negative feedback', value: 'negative' },
                ],
              },
              {
                id: 'question-window',
                label: 'Period',
                value: days,
                defaultValue: '7',
                onChange: setDays,
                options: ['1', '3', '7'].map((n) => ({
                  label: 'Last ' + n + (n === '1' ? ' day' : ' days'),
                  value: n,
                })),
              },
            ]}
            onClear={() => {
              setQuery('')
              setStatus('all')
              setDays('7')
            }}
            resultLabel={shown.length + ' on this page'}
          />
        </SystemScope>
      )}
      {!!questions.length && !shown.length && <p role="status">No matching questions on this page.</p>}
      {!!shown.length && (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {shown.map((question) => (
            <li className="flex flex-wrap items-start gap-3 p-3 sm:flex-nowrap sm:p-4" key={question.id}>
              <div className="min-w-0 flex-1 space-y-1">
                <p dir="auto" className="whitespace-pre-wrap wrap-anywhere text-sm font-medium">
                  {question.question}
                </p>
                <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="folio-status" data-tone={question.answered ? 'success' : 'warning'}>
                    <span aria-hidden="true">{question.answered ? '✓' : '!'}</span>
                    {question.answered ? 'Answered' : 'No answer found'}
                  </span>
                  <time dateTime={question.created_at}>
                    {new Date(question.created_at).toLocaleString()}
                  </time>
                </p>
                {question.feedback_helpful === false && (
                  <p className="text-xs text-muted-foreground">Visitor marked the answer unhelpful.</p>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => void mark(question)}
                  >
                    {question.needs_follow_up ? 'Mark handled' : 'Needs follow-up'}
                  </Button>
                </div>
                {question.answered && <AnswerDocuments id={question.id} />}
              </div>
              <RowActions
                name={question.question}
                danger={{
                  label: 'Delete question',
                  description: 'Permanently delete “' + question.question + '”? This cannot be undone.',
                  disabled: busy,
                  onConfirm: () => remove(question.id),
                }}
              >
                <DropdownMenuItem
                  disabled={question.question.length > 500}
                  onSelect={() => setCorrect(question)}
                >
                  Add approved answer
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </RowActions>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        offset={offset}
        size={20}
        more={next !== null}
        go={(value) => void load(value)}
        busy={busy}
      />
      <Dialog
        open={!!correct}
        onOpenChange={(open) => {
          if (!open) setCorrect(undefined)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add an approved answer</DialogTitle>
            <DialogDescription>
              Review conflicting sources before publishing. The new answer stays private until you select
              it in Test &amp; publish.
            </DialogDescription>
          </DialogHeader>
          {correct && (
            <FaqEditor
              key={correct.id}
              initialQuestion={correct.question}
              onSaved={() => setCorrect(undefined)}
              onCancel={() => setCorrect(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}

function AnswerDocuments({ id }: { id: string }) {
  const api = useApiClient()
  const [open, setOpen] = useState(false)
  const [documents, setDocuments] = useState<string[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    void api
      .get<{ sources: string[] }>(`/bot/questions/${id}/sources`, {
        signal: controller.signal,
        timeout: 10000,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) setDocuments(data.sources)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [api, id, open])

  return (
    <div className="mt-2 text-sm">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-expanded={open}
        onClick={() => {
          setDocuments(undefined)
          setFailed(false)
          setOpen((value) => !value)
        }}
      >
        <FileText aria-hidden="true" />
        {open ? 'Hide answer documents' : 'View answer documents'}
      </Button>
      {open &&
        (failed ? (
          <p role="alert" className="mt-2 text-muted-foreground">
            Couldn’t load documents. Close this panel and try again.
          </p>
        ) : !documents ? (
          <p role="status" className="mt-2 text-muted-foreground">
            Loading documents…
          </p>
        ) : documents.length ? (
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {documents.map((name, index) => (
              <li key={index} className="wrap-anywhere">
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted-foreground">
            No document references are available for this answer.
          </p>
        ))}
    </div>
  )
}
