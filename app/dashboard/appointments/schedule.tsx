'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarPlusIcon } from '@phosphor-icons/react/dist/csr/CalendarPlus'
import { ArrowClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import {
  SystemScope,
  PageHeader,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogClose,
  Field,
  Input,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  EmptyState,
} from '@/components/ui/system'
import './schedule.css'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { calendarFile, localTime, businessInstant } from '@/lib/appointments'
import type { TimeSlot } from '@/lib/hosted'
type Appointment = TimeSlot & {
  name: string | null
  email: string | null
  topic: string | null
  channel: string | null
  contacted: boolean
  outcome?: string
  owner_note?: string
  cancellation_reason?: string
}
const endpoint = '/bot/appointments'
const views = ['Booked', 'Open', 'History'] as const

export function Schedule() {
  const api = useApiClient()
  const [slots, setSlots] = useState<Appointment[]>()
  const [zone, setZone] = useState('')
  const [editing, setEditing] = useState<Appointment>()
  const [change, setChange] = useState('')
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Appointment>()
  const [now, setNow] = useState(0)
  const [view, setView] = useState<(typeof views)[number]>('Booked')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(
    async (change?: () => Promise<void>) => {
      setBusy(true)
      setError('')
      setNotice('')
      try {
        await change?.()
        if (!zone) {
          const { data: profile } = await api.get('/business')
          setZone(profile.booking_zone || profile.time_zone || 'UTC')
        }
        const { data } = await api.get<Appointment[]>(endpoint, { timeout: 12000 })
        setSlots(data)
        setNow(Date.now())
      } catch (cause) {
        setError(handleApiError(cause).message)
      } finally {
        setBusy(false)
      }
    },
    [api, zone],
  )
  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (busy || removing || adding || editing) return
    const update = () => {
      if (!document.hidden && !document.activeElement?.closest('form, [role="alertdialog"]'))
        void refresh()
    }
    window.addEventListener('focus', update)
    const timer = window.setInterval(update, 60000)
    return () => {
      window.removeEventListener('focus', update)
      window.clearInterval(timer)
    }
  }, [busy, refresh, removing, adding, editing])

  function publish(form: HTMLFormElement) {
    const fields = new FormData(form)
    const date = String(fields.get('date'))
    const time = String(fields.get('time'))
    const start = businessInstant(date + 'T' + time, zone)
    if (start.getTime() <= Date.now()) {
      setError('Choose a future time.')
      return
    }
    if (!Number.isFinite(start.getTime())) {
      setError('Choose a valid local time outside the daylight saving change.')
      return
    }
    const count = Number(fields.get('count'))
    const weeks = Number(fields.get('weeks'))
    void refresh(async () => {
      await api.post(endpoint, { starts_at: start.toISOString(), count, weeks })
      setAdding(false)
      setView('Open')
      setNotice(count * weeks === 1 ? 'Added one opening.' : 'Added ' + count * weeks + ' openings.')
      form.reset()
    })
  }

  const groups = {
    Booked:
      slots?.filter((s) => s.email && s.outcome !== 'cancelled' && Date.parse(s.starts_at) > now) ?? [],
    Open:
      slots?.filter((s) => !s.email && s.outcome !== 'cancelled' && Date.parse(s.starts_at) > now) ?? [],
    History:
      slots
        ?.filter((s) => s.email && (s.outcome === 'cancelled' || Date.parse(s.starts_at) <= now))
        .reverse() ?? [],
  }
  const pending = groups.Booked.filter((s) => !s.contacted).length
  return (
    <SystemScope className="appointments-page">
      <PageHeader
        title="Appointments"
        description={
          pending
            ? pending +
              ' upcoming ' +
              (pending === 1 ? 'visitor needs' : 'visitors need') +
              ' meeting details.'
            : undefined
        }
        action={
          <>
            <Button disabled={busy || !zone} onClick={() => setAdding(true)}>
              Add availability
            </Button>
            <Button variant="secondary" disabled={busy} onClick={() => void refresh()}>
              <ArrowClockwiseIcon size={16} />
              Refresh
            </Button>
          </>
        }
      />
      <div className="agenda">
        {error && (
          <p className="ui-error" role="alert">
            {error}
          </p>
        )}
        {notice && <p role="status">{notice}</p>}
        <section aria-label="Schedule" aria-busy={busy}>
          <p className="workspace-caption">Business time · {zone}</p>
          <Tabs value={view} onValueChange={(value) => setView(value as typeof view)}>
            <TabsList aria-label="Appointment status">
              {views.map((item) => (
                <TabsTrigger key={item} value={item}>
                  {item} {slots && groups[item].length}
                </TabsTrigger>
              ))}
            </TabsList>
            {views.map((item) => (
              <TabsContent key={item} value={item}>
                {!slots ? (
                  <p role="status">{busy ? 'Loading appointments…' : 'Refresh to try again.'}</p>
                ) : !groups[item].length ? (
                  <EmptyState
                    title={
                      item === 'Booked'
                        ? 'No upcoming bookings'
                        : item === 'Open'
                          ? 'No open times'
                          : 'No recent appointments'
                    }
                    description={
                      item === 'History'
                        ? 'Bookings stay here for seven days after their start time.'
                        : groups.Open.length
                          ? 'When a visitor books, their email and meeting topic appear here.'
                          : 'Add availability so visitors can reserve a time in your published chat.'
                    }
                  />
                ) : (
                  groups[item].map((s) => {
                    const time = new Date(s.starts_at)
                    return (
                      <article key={s.id} className="appointment-row">
                        <time dateTime={s.starts_at}>
                          <span>
                            {time.toLocaleDateString(undefined, { month: 'short', timeZone: zone })}
                          </span>
                          <strong>
                            {time.toLocaleDateString(undefined, { day: 'numeric', timeZone: zone })}
                          </strong>
                        </time>
                        <div className="appointment-info">
                          <div className="appointment-line">
                            <h2>{s.name || 'Available'}</h2>
                            {s.email && (
                              <Badge
                                tone={
                                  s.outcome === 'cancelled' || s.outcome === 'no-show'
                                    ? 'neutral'
                                    : s.contacted
                                      ? 'success'
                                      : 'warning'
                                }
                              >
                                {s.outcome
                                  ? s.outcome.charAt(0).toUpperCase() + s.outcome.slice(1)
                                  : s.contacted
                                    ? 'Contacted'
                                    : 'Needs follow-up'}
                              </Badge>
                            )}
                          </div>
                          <p>{localTime(s.starts_at, zone)} · 30 min</p>
                          {s.email && (
                            <>
                              <p>{s.topic}</p>
                              {s.cancellation_reason && (
                                <p className="break-words">Reason · {s.cancellation_reason}</p>
                              )}
                              {s.outcome === 'cancelled' && s.owner_note && (
                                <details>
                                  <summary>Private notes</summary>
                                  <p className="break-words">{s.owner_note}</p>
                                </details>
                              )}
                              <p className="appointment-meta">
                                {s.email} ·{' '}
                                {s.channel === 'whatsapp'
                                  ? 'WhatsApp'
                                  : s.channel === 'widget_chat'
                                    ? 'Website'
                                    : 'Chat link'}
                              </p>
                            </>
                          )}
                        </div>
                        <div className="appointment-actions" data-booked={!!s.email}>
                          {s.email && (
                            <>
                              {s.outcome !== 'cancelled' && (
                                <Button
                                  disabled={busy}
                                  variant="secondary"
                                  onClick={() => {
                                    setChange('')
                                    setEditing(s)
                                  }}
                                >
                                  Manage booking
                                </Button>
                              )}
                              <Button asChild>
                                <a
                                  href={
                                    'mailto:' +
                                    encodeURIComponent(s.email).replace('%40', '@') +
                                    '?subject=Appointment%20details'
                                  }
                                >
                                  <EnvelopeSimpleIcon size={16} />
                                  Email
                                </a>
                              </Button>
                              {!s.outcome && (
                                <Button
                                  variant="secondary"
                                  disabled={busy}
                                  onClick={() =>
                                    void refresh(async () => {
                                      await api.put(endpoint + '/' + s.id, { contacted: !s.contacted })
                                    })
                                  }
                                >
                                  {s.contacted ? 'Undo contact' : 'Mark contacted'}
                                </Button>
                              )}
                              {s.outcome !== 'cancelled' && (
                                <Button asChild variant="tertiary" size="icon" title="Add to calendar">
                                  <a
                                    aria-label="Add to calendar"
                                    href={calendarFile(s)}
                                    download="appointment.ics"
                                  >
                                    <CalendarPlusIcon size={18} />
                                  </a>
                                </Button>
                              )}
                            </>
                          )}
                          <Button
                            className="danger-action"
                            variant="tertiary"
                            size={s.email ? 'icon' : 'default'}
                            title={s.email ? 'Delete booking' : 'Remove time'}
                            aria-label={s.email ? 'Delete booking' : 'Remove time'}
                            disabled={busy}
                            onClick={() => setRemoving(s)}
                          >
                            <TrashIcon size={18} />
                            {!s.email && 'Remove time'}
                          </Button>
                        </div>
                      </article>
                    )
                  })
                )}
              </TabsContent>
            ))}
          </Tabs>
        </section>
      </div>
      <Dialog
        open={adding}
        onOpenChange={(o) => {
          if (!busy) {
            setError('')
            setAdding(o)
          }
        }}
      >
        <DialogContent closeDisabled={busy} className="appointment-editor">
          <DialogHeader title="Add availability" description={'30-minute openings · ' + zone} />
          {error && (
            <p role="alert" className="ui-error">
              {error}
            </p>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              publish(event.currentTarget)
            }}
          >
            <fieldset disabled={busy}>
              <p>Publish consecutive 30-minute times for visitors to book in your live chat.</p>
              <Field id="opening-date" label="Date">
                <Input type="date" name="date" required />
              </Field>
              <Field id="opening-time" label="Start time" description={zone}>
                <Input type="time" name="time" required />
              </Field>
              <Field id="opening-count" label="Number of slots" description="Choose 1 to 8 slots.">
                <Input type="number" name="count" defaultValue="1" min="1" max="8" required />
              </Field>
              <Field
                id="weeks"
                label="Repeat weekly"
                description="1 for this week only, up to 12 weeks."
              >
                <Input
                  id="weeks"
                  type="number"
                  name="weeks"
                  min="1"
                  max="12"
                  defaultValue="1"
                  required
                />
              </Field>
              <DialogFooter>
                <DialogClose asChild>
                  <Button disabled={busy} variant="secondary">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={busy}>
                  Add times
                </Button>
              </DialogFooter>
              <p>
                Send meeting details to each visitor by email. Bookings stay on this schedule for seven
                days after the start time.
              </p>
            </fieldset>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!editing}
        onOpenChange={(o) => {
          if (!busy && !o) {
            setEditing(undefined)
            setError('')
          }
        }}
      >
        <DialogContent closeDisabled={busy} className="booking-editor">
          <DialogHeader
            title="Manage booking"
            description={
              editing ? editing.name + ' · ' + localTime(editing.starts_at, zone) + ' · ' + zone : ''
            }
          />
          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const fields = new FormData(e.currentTarget)
                const moved =
                  change === 'move' ? businessInstant(String(fields.get('time')), zone) : undefined
                if (moved && !Number.isFinite(moved.getTime())) {
                  setError('Choose a valid time.')
                  return
                }
                void refresh(async () => {
                  await api.patch(endpoint + '/' + editing.id, {
                    expected: editing.starts_at,
                    note: fields.get('note'),
                    cancellation_reason: fields.get('reason') || undefined,
                    move_to: moved?.toISOString(),
                    outcome: change === 'move' ? undefined : change || undefined,
                  })
                  setNotice('Booking updated. Folio has not sent an email.')
                  setEditing(undefined)
                })
              }}
            >
              <label>
                Action
                <select value={change} onChange={(e) => setChange(e.target.value)}>
                  <option value="">Edit meeting details</option>
                  {Date.parse(editing.starts_at) > now ? (
                    <>
                      <option value="confirmed">Confirm attendance</option>
                      <option value="move">Reschedule</option>
                      <option value="cancelled">Cancel appointment</option>
                    </>
                  ) : (
                    <>
                      <option value="completed">Completed</option>
                      <option value="no-show">No-show</option>
                    </>
                  )}
                </select>
              </label>
              {change === 'move' && (
                <label>
                  New time · {zone}
                  <Input type="datetime-local" required name="time" />
                </label>
              )}
              <label>
                Private meeting notes
                <textarea name="note" maxLength={1000} defaultValue={editing.owner_note || ''} />
              </label>
              {change === 'cancelled' && (
                <label>
                  Reason for cancellation
                  <textarea required name="reason" maxLength={1000} />
                  <span>To offer this time again, add it under availability after cancelling.</span>
                </label>
              )}
              <p>
                Notify the visitor yourself. Folio does not send changes automatically.{' '}
                <a href={'mailto:' + editing.email + '?subject=Appointment%20update'}>Email visitor</a>
              </p>
              {error && (
                <p role="alert" className="ui-error">
                  {error}
                </p>
              )}
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary" disabled={busy}>
                    Discard
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  loading={busy}
                  variant={change === 'cancelled' ? 'destructive' : 'primary'}
                >
                  {change === 'cancelled' ? 'Cancel appointment' : 'Save booking'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(undefined)
        }}
      >
        <DialogContent>
          <DialogHeader
            title={removing?.email ? 'Delete booking?' : 'Remove time?'}
            description={
              (removing ? localTime(removing.starts_at, zone) + '. ' : '') +
              (removing?.email
                ? 'Notify the visitor first. Deleting permanently removes their details without sending a cancellation.'
                : 'Visitors will no longer be able to book this time.')
            }
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (!removing) return
                setRemoving(undefined)
                void refresh(async () => {
                  await api.delete(endpoint + '/' + removing.id, {
                    params: { booked: !!removing.email },
                  })
                })
              }}
            >
              {removing?.email ? 'Delete booking' : 'Remove time'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SystemScope>
  )
}
