'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BarChart3 } from 'lucide-react'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/dashboard/page-header'
import { FaqEditor } from '@/components/knowledge/faq-editor'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type Insights = {
  inquiry_channels?: Record<string, number>
  upcoming?: number
  recent_questions?: number
  prior_questions?: number
  window_days: number
  recorded_questions: number
  answered: number
  unanswered: number
  needs_follow_up: number
  unhelpful_feedback: number
  leads: number
  leads_to_follow_up: number
  unanswered_questions: { question: string; count: number }[]
}

export function BusinessInsights() {
  const api = useApiClient()
  const answerTrigger = useRef<HTMLButtonElement | null>(null)
  const [data, setData] = useState<Insights>()
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [question, setQuestion] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError('')
    void api
      .get<Insights>('/business/insights', { timeout: 10000, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setData(data)
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(handleApiError(cause).message)
      })
    return () => controller.abort()
  }, [api, version])

  return (
    <div className="workspace-page">
      <PageHeader
        title="Insights"
        actions={
          <Button
            type="button"
            variant="outline"
            disabled={!data && !error}
            onClick={() => setVersion((v) => v + 1)}
          >
            Refresh
          </Button>
        }
      />
      {error ? (
        <div className="workspace-alert" role="alert">
          <p>{error}</p>
          <Button type="button" variant="outline" onClick={() => setVersion((v) => v + 1)}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <p role="status">Loading insights…</p>
      ) : (
        <>
          <p className="workspace-caption">
            Last {data.window_days} days for questions · all unexpired inquiries · upcoming bookings.
          </p>
          {!data.recorded_questions && !data.leads && !data.upcoming ? (
            <section className="workspace-state">
              <BarChart3 size={30} aria-hidden="true" />
              <h2>No activity recorded yet</h2>
              <p>
                Questions and consented inquiries will appear after visitors use your published
                assistant.
              </p>
              <Button asChild variant="outline">
                <Link href="/dashboard/chatbot">
                  Test &amp; publish
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
            </section>
          ) : (
            <>
              <dl className="workspace-stats">
                <div>
                  <dt>Recorded questions</dt>
                  <dd>{data.recorded_questions}</dd>
                </div>
                <div>
                  <dt>No answer found</dt>
                  <dd>{data.unanswered}</dd>
                </div>
                <div>
                  <dt>Inquiries needing follow-up</dt>
                  <dd>{data.leads_to_follow_up}</dd>
                </div>
              </dl>
              <section className="workspace-insight-summary" aria-labelledby="insight-activity">
                <h2 id="insight-activity">Recorded activity</h2>
                <dl>
                  <div>
                    <dt>Answer rate</dt>
                    <dd>
                      {data.recorded_questions
                        ? Math.round((data.answered / data.recorded_questions) * 100) + '%'
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>Upcoming bookings</dt>
                    <dd>{data.upcoming ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Questions · latest 3 days / previous 3 days</dt>
                    <dd>
                      {data.recent_questions ?? '—'} / {data.prior_questions ?? '—'}
                    </dd>
                  </div>
                  {Object.entries(data.inquiry_channels || {}).map(([channel, count]) => (
                    <div key={channel}>
                      <dt>
                        Inquiries ·{' '}
                        {(
                          { hosted: 'Chat link', widget: 'Website', whatsapp: 'WhatsApp' } as Record<
                            string,
                            string
                          >
                        )[channel] || 'Unknown'}
                      </dt>
                      <dd>{count}</dd>
                    </div>
                  ))}
                  <div>
                    <dt>Answered questions</dt>
                    <dd>
                      {data.answered} of {data.recorded_questions}
                    </dd>
                  </div>
                  <div>
                    <dt>Questions marked for follow-up</dt>
                    <dd>{data.needs_follow_up}</dd>
                  </div>
                  <div>
                    <dt>Answers marked unhelpful</dt>
                    <dd>{data.unhelpful_feedback}</dd>
                  </div>
                  <div>
                    <dt>Submitted inquiries</dt>
                    <dd>{data.leads}</dd>
                  </div>
                </dl>
                <div className="workspace-actions">
                  <Button asChild variant="outline">
                    <Link href="/dashboard/chatbot/questions">
                      Review visitor questions
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/dashboard/leads?status=pending">
                      Follow up on inquiries
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </section>
              <section className="workspace-insight-gaps" aria-labelledby="insight-gaps">
                <div className="workspace-section-title">
                  <h2 id="insight-gaps">Knowledge gaps</h2>
                  <Link href="/dashboard/knowledge">
                    Manage knowledge
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
                {!data.unanswered_questions.length ? (
                  <p className="workspace-caption">
                    No retained, unmasked unanswered questions in this period.
                  </p>
                ) : (
                  <ul>
                    {data.unanswered_questions.map((row) => (
                      <li key={row.question}>
                        <div>
                          <p dir="auto">{row.question}</p>
                          <span className="workspace-caption">
                            Asked {row.count} {row.count === 1 ? 'time' : 'times'}
                          </span>
                        </div>
                        {row.question.length <= 500 ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={(event) => {
                              answerTrigger.current = event.currentTarget
                              setQuestion(row.question)
                            }}
                          >
                            Add approved answer
                          </Button>
                        ) : (
                          <Link href="/dashboard/knowledge">Review knowledge</Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
          <p className="workspace-caption">
            This covers retained records, not all visitor traffic. Sensitive questions are masked; some
            questions without retrieved sources are not stored. Answered means a response was recorded,
            not that its accuracy was verified.
          </p>
        </>
      )}
      <Dialog
        open={question !== undefined}
        onOpenChange={(open) => {
          if (!open) setQuestion(undefined)
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            answerTrigger.current?.focus()
          }}
        >
          <DialogHeader>
            <DialogTitle>Add an approved answer</DialogTitle>
            <DialogDescription>
              Review conflicting sources first. New answers stay private until selected in Test &amp;
              publish.
            </DialogDescription>
          </DialogHeader>
          {question !== undefined && (
            <FaqEditor
              key={question}
              initialQuestion={question}
              onSaved={() => setQuestion(undefined)}
              onCancel={() => setQuestion(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
