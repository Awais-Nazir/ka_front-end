'use client'

import { ChannelStatus } from './channel-status'
import { HeaderActions } from '@/components/ui/system'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'

import { CalendarDotsIcon } from '@phosphor-icons/react/dist/csr/CalendarDots'
import { ChatCircleIcon } from '@phosphor-icons/react/dist/csr/ChatCircle'
import { TrayIcon } from '@phosphor-icons/react/dist/csr/Tray'

import { useBusiness } from '@/lib/business'
import { useApiClient } from '@/lib/auth-context'
import { Badge, Button, Card, SystemScope } from '@/components/ui/system'
import { PaperWave } from '@/components/paper-wave'
import type { TimeSlot } from '@/lib/hosted'
import { localTime } from '@/lib/appointments'
import './overview.css'

type Lead = { id: string; name: string; message?: string; created_at: string; needs_follow_up: boolean }
type Meeting = TimeSlot & {
  outcome?: string
  name: string | null
  email: string | null
  topic: string | null
}

function useOverviewList<T>(endpoint: string) {
  const api = useApiClient()
  const [items, setItems] = useState<T[]>()
  const [failed, setFailed] = useState(false)
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    void api
      .get<T[]>(endpoint, { timeout: 10000, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setItems(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [api, endpoint, version])
  return { items, failed, reload }
}

function Retry({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="overview-empty" role="alert">
      <p>{message}</p>
      <Button variant="secondary" onClick={retry}>
        Try again
      </Button>
    </div>
  )
}

export function BusinessOverview() {
  const { state, loading, error, refresh } = useBusiness()
  const leads = useOverviewList<Lead>('/bot/leads?status=pending')
  const calendar = useOverviewList<Meeting>('/bot/appointments')
  const api = useApiClient()
  const [activity, setActivity] = useState<{
    leads: number
    leads_to_follow_up: number
    reminders_due: number
    failed_sources: number
    unanswered: number
  }>()
  useEffect(() => {
    const controller = new AbortController()
    void api
      .get('/business/insights', { signal: controller.signal })
      .then(({ data }) => setActivity(data))
      .catch(() => setActivity(undefined))
    return () => controller.abort()
  }, [api, leads.items])
  const [now, setNow] = useState(0)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 60000)
    window.addEventListener('focus', leads.reload)
    window.addEventListener('focus', calendar.reload)
    return () => {
      window.removeEventListener('focus', leads.reload)
      window.clearInterval(timer)
      window.removeEventListener('focus', calendar.reload)
    }
  }, [calendar.reload, leads.reload])
  const pending = leads.items?.filter((l) => l.needs_follow_up)
  const booked = calendar.items?.filter(
    (s) => s.email && s.outcome !== 'cancelled' && Date.parse(s.starts_at) > now,
  )
  const setup = state?.setup
  return (
    <SystemScope className="overview">
      <div className="overview-content">
        <header className="overview-mast">
          <div>
            <p className="overview-kicker">Business overview</p>
            <h2>{state?.profile?.name || 'Your workspace'}</h2>
            <HeaderActions>
              <Button asChild>
                <Link href="/dashboard/chatbot">
                  Test &amp; publish <ArrowRightIcon size={16} />
                </Link>
              </Button>
            </HeaderActions>
          </div>
          <PaperWave />
        </header>
        {loading ? (
          <p role="status">Loading your workspace…</p>
        ) : error ? (
          <Retry message={error} retry={refresh} />
        ) : (
          setup && (
            <>
              {!setup.completed_at && (
                <Card className="overview-setup">
                  <div>
                    <h2>Finish setting up your business</h2>
                    <p>
                      {!setup.business_saved
                        ? 'Add your business details.'
                        : !setup.ready_sources
                          ? 'Add your first knowledge source.'
                          : !setup.answer_tested
                            ? 'Test an answer before sharing.'
                            : 'Choose where customers will find your assistant.'}
                    </p>
                  </div>
                  <Button asChild variant="secondary">
                    <Link href="/onboarding">
                      Continue setup <ArrowRightIcon size={16} />
                    </Link>
                  </Button>
                </Card>
              )}
              {(!!activity?.reminders_due || !!activity?.failed_sources) && (
                <div className="work-actions">
                  {!!activity.reminders_due && (
                    <Button variant="secondary" asChild>
                      <Link href="/dashboard/leads?status=due">
                        Reminders due ({activity.reminders_due})
                      </Link>
                    </Button>
                  )}
                  {!!activity.failed_sources && (
                    <Button variant="secondary" asChild>
                      <Link href="/dashboard/knowledge?status=FAILED">
                        Review failed sources ({activity.failed_sources})
                      </Link>
                    </Button>
                  )}
                </div>
              )}
              <ChannelStatus compact />
              <div className="overview-metrics">
                <Link href="/dashboard/leads?status=pending">
                  <TrayIcon />
                  <span>Needs follow-up</span>
                  <strong>{activity?.leads_to_follow_up ?? '—'}</strong>
                </Link>
                <Link href="/dashboard/appointments">
                  <CalendarDotsIcon />
                  <span>Upcoming</span>
                  <strong>{calendar.failed ? '—' : (booked?.length ?? '—')}</strong>
                </Link>
                <Link href="/dashboard/chatbot/questions?status=unanswered">
                  <ChatCircleIcon />
                  <span>Unanswered</span>
                  <strong>{activity?.unanswered ?? '—'}</strong>
                </Link>
              </div>
              <div className="overview-lists">
                <Card>
                  <header>
                    <h2>
                      Needs follow-up{' '}
                      {pending && !leads.failed && (
                        <Badge>{activity?.leads_to_follow_up ?? pending.length}</Badge>
                      )}
                    </h2>
                    <Link href="/dashboard/leads?status=pending">
                      Open inbox <ArrowRightIcon />
                    </Link>
                  </header>
                  {leads.failed ? (
                    <Retry message="Couldn’t load inquiries." retry={leads.reload} />
                  ) : !pending ? (
                    <p role="status">Loading inquiries…</p>
                  ) : pending.length ? (
                    <>
                      {pending.slice(0, 5).map((l) => (
                        <Link
                          className="overview-item"
                          key={l.id}
                          href={'/dashboard/leads?status=pending&lead=' + encodeURIComponent(l.id)}
                        >
                          <span aria-hidden="true">{Array.from(l.name || 'V')[0].toUpperCase()}</span>
                          <div>
                            <strong dir="auto">{l.name || 'Visitor request'}</strong>
                            <p dir="auto">{l.message || 'Contact details submitted for follow-up'}</p>
                          </div>
                          <time dateTime={l.created_at}>
                            {new Date(l.created_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </time>
                        </Link>
                      ))}
                      <small>Open the inbox to see all pending requests and expiry dates.</small>
                    </>
                  ) : (
                    <div className="overview-empty">
                      <TrayIcon />
                      <h3>No inquiries waiting</h3>
                      <p>Visitors who leave their details will appear here.</p>
                      <Button asChild variant="secondary">
                        <Link href="/dashboard/leads/settings">Configure capture form</Link>
                      </Button>
                    </div>
                  )}
                </Card>
                <Card>
                  <header>
                    <h2>Upcoming</h2>
                    <Link href="/dashboard/appointments">
                      Appointments <ArrowRightIcon />
                    </Link>
                  </header>
                  {calendar.failed ? (
                    <Retry message="Couldn’t load appointments." retry={calendar.reload} />
                  ) : !booked ? (
                    <p role="status">Loading appointments…</p>
                  ) : booked.length ? (
                    booked.slice(0, 4).map((s) => (
                      <Link className="overview-item" key={s.id} href="/dashboard/appointments">
                        <span>
                          <CalendarDotsIcon size={20} />
                        </span>
                        <div>
                          <strong dir="auto">{s.name}</strong>
                          <p>{localTime(s.starts_at, state?.booking_zone)}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="overview-empty">
                      <CalendarDotsIcon />
                      <h3>No upcoming appointments</h3>
                      <p>Offer a time for visitors to book in chat.</p>
                      <Button asChild variant="secondary">
                        <Link href="/dashboard/appointments">Manage availability</Link>
                      </Button>
                    </div>
                  )}
                </Card>
              </div>
              <section className="overview-review">
                <h2>Keep your answers useful</h2>
                <Link href="/dashboard/knowledge">
                  {setup.selected_sources} of {setup.ready_sources} ready sources selected{' '}
                  <ArrowRightIcon />
                </Link>
                <Link href="/dashboard/chatbot/questions">
                  Review visitor questions <ArrowRightIcon />
                </Link>
              </section>
            </>
          )
        )}
      </div>
    </SystemScope>
  )
}
