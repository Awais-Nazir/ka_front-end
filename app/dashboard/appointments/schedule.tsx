'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarPlusIcon } from '@phosphor-icons/react/dist/csr/CalendarPlus'
import { ArrowClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { SystemScope, PageHeader, Button, Dialog, DialogContent, DialogHeader, DialogFooter,
  DialogClose, Field, Input, Badge, Tabs, TabsList, TabsTrigger, TabsContent, EmptyState, Card } from '@/components/ui/system'
import './schedule.css'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { calendarFile, localTime } from '@/lib/appointments'
import type { TimeSlot } from '@/lib/hosted'
type Appointment = TimeSlot & {
  name: string | null; email: string | null; topic: string | null
  attendance: "attended" | "missed" | null; recovered: boolean; confirmed: boolean
  channel: string | null; contacted: boolean
}
const endpoint = '/bot/appointments'
const views = ['Booked', 'Open', 'Past'] as const

export function Schedule() {
  const api = useApiClient()
  const [slots, setSlots] = useState<Appointment[]>()
  const [removing, setRemoving] = useState<Appointment>()
  const [now, setNow] = useState(0)
  const [view, setView] = useState<typeof views[number]>('Booked')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async (change?: () => Promise<void>) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await change?.()
      const { data } = await api.get<Appointment[]>(endpoint, { timeout: 12000 })
      setSlots(data)
      setNow(Date.now())
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally { setBusy(false) }
  }, [api])
  useEffect(() => { void refresh() }, [refresh])

  useEffect(() => {
    if (busy || removing) return
    const update = () => {
      if (!document.hidden && !document.activeElement?.closest('form, [role="alertdialog"]')) void refresh()
    }
    window.addEventListener('focus', update)
    const timer = window.setInterval(update, 60000)
    return () => {
      window.removeEventListener('focus', update)
      window.clearInterval(timer)
    }
  }, [busy, refresh, removing])

  function publish(form: HTMLFormElement) {
    const fields = new FormData(form)
    const date = String(fields.get('date'))
    const time = String(fields.get('time'))
    const start = new Date(date + 'T' + time)
    if (start.getTime() <= Date.now()) {
      setError('Choose a future time.')
      return
    }
    if (!Number.isFinite(start.getTime()) || start.getHours() !== Number(time.split(':')[0])) {
      setError('Choose a valid local time outside the daylight saving change.')
      return
    }
    const count = Number(fields.get('count'))
    void refresh(async () => {
      await api.post(endpoint, { starts_at: start.toISOString(), count })
      setView('Open')
      setNotice(count === 1 ? 'Added one opening.' : 'Added ' + count + ' openings.')
      form.reset()
    })
  }

  const groups = {
    Booked: slots?.filter(s => s.email && Date.parse(s.starts_at) > now) ?? [],
    Open: slots?.filter(s => !s.email && Date.parse(s.starts_at) > now) ?? [],
    Past: slots?.filter(s => s.email && Date.parse(s.starts_at) <= now).reverse() ?? [],
  }
  const pending = groups.Booked.filter(s => !s.contacted).length
  return <SystemScope className="appointments-page">
    <PageHeader title="Appointments" description={pending ? pending + ' upcoming ' + (pending === 1 ? 'visitor needs' : 'visitors need') + ' meeting details.' : 'Manage bookings from your chat link, website and WhatsApp.'}
      action={<Button variant="secondary" disabled={busy} onClick={() => void refresh()}><ArrowClockwiseIcon size={16}/>Refresh schedule</Button>} />
    <div className="agenda">
      {error && <p className="ui-error" role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <section aria-label="Schedule" aria-busy={busy}>
        {slots && <Outcomes slots={slots}/>}
        <Tabs value={view} onValueChange={value => setView(value as typeof view)}>
          <TabsList aria-label="Appointment status">
            {views.map(item => <TabsTrigger key={item} value={item}>{item} {slots && groups[item].length}</TabsTrigger>)}
          </TabsList>
          {views.map(item => <TabsContent key={item} value={item}>
            {!slots ? <p role="status">{busy ? 'Loading appointments…' : 'Refresh to try again.'}</p>
            : !groups[item].length ? <EmptyState title={item === 'Booked' ? 'No upcoming bookings' : item === 'Open' ? 'No open times' : 'No recent appointments'}
              description={item === 'Past' ? 'Bookings stay here for seven days after their start time.' : groups.Open.length ? 'When a visitor books, their email and meeting topic appear here.' : 'Add availability so visitors can reserve a time in your published chat.'}/>
            : groups[item].map(s => {
              const time = new Date(s.starts_at)
              return <article key={s.id} className="appointment-row">
                <time dateTime={s.starts_at}>
                  <span>{time.toLocaleDateString(undefined, { month: 'short' })}</span>
                  <strong>{time.getDate()}</strong>
                </time>
                <div className="appointment-info">
                  <div className="appointment-line">
                    <h2>{s.name || 'Available'}</h2>
                    {s.email && <Badge tone={s.contacted ? 'success' : 'warning'}>{s.contacted ? 'Contacted' : 'Needs follow-up'}</Badge>}
                  </div>
                  <p>{localTime(s.starts_at)} · 30 min</p>
                  {s.email && <>
                    <p>{s.topic}</p>
                    {s.confirmed && <p>Confirmed by visitor</p>}
                    {s.recovered && <p>Rebooked after a missed visit</p>}
                    {time.getTime() + 1800000 <= now && <div className="appointment-line">
                      <label>Attendance <select disabled={busy} value={s.attendance || ""} onChange={event => {
                        const outcome = event.target.value || null
                        void refresh(async () => { await api.put(endpoint + "/" + s.id + "/attendance", { outcome }) })
                      }}>
                        <option value="">Unmarked</option><option value="attended">Attended</option><option value="missed">No-show</option>
                      </select></label>
                      {s.attendance === "missed" && <span>Eligible for opted-in follow-up</span>}
                    </div>}
                    <p className="appointment-meta">{s.email} · {s.channel === 'whatsapp' ? 'WhatsApp' : s.channel === 'widget_chat' ? 'Website' : 'Chat link'}</p>
                  </>}
                </div>
                <div className="appointment-actions" data-booked={!!s.email}>
                  {s.email && <>
                    <Button asChild><a href={'mailto:' + encodeURIComponent(s.email).replace('%40','@') + '?subject=Appointment%20details'}><EnvelopeSimpleIcon size={16}/>Email</a></Button>
                    <Button variant="secondary" disabled={busy} onClick={() => void refresh(async () => {
                      await api.put(endpoint + '/' + s.id, { contacted: !s.contacted })
                    })}>{s.contacted ? 'Undo contact' : 'Mark contacted'}</Button>
                    <Button asChild variant="tertiary" size="icon" title="Add to calendar"><a aria-label="Add to calendar" href={calendarFile(s)} download="appointment.ics"><CalendarPlusIcon size={18}/></a></Button>
                  </>}
                  <Button variant="tertiary" size={s.email ? 'icon' : 'default'} title={s.email ? 'Delete booking' : 'Remove time'} aria-label={s.email ? 'Delete booking' : 'Remove time'} disabled={busy} onClick={() => setRemoving(s)}>
                    <TrashIcon size={18}/>{!s.email && 'Remove time'}
                  </Button>
                </div>
              </article>
            })}
          </TabsContent>)}
        </Tabs>
      </section>
      <Card className="appointment-editor">
        <form onSubmit={event => { event.preventDefault(); publish(event.currentTarget) }}>
          <fieldset disabled={busy}>
            <legend><CalendarPlusIcon size={20}/>Add availability</legend>
            <p>Publish consecutive 30-minute times for visitors to book in your live chat.</p>
            <Field id="opening-date" label="Date"><Input type="date" name="date" required /></Field>
            <Field id="opening-time" label="Start time" description={slots ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined}><Input type="time" name="time" required /></Field>
            <Field id="opening-count" label="Number of slots" description="Choose 1 to 8 slots."><Input type="number" name="count" defaultValue="1" min="1" max="8" required /></Field>
            <Button type="submit">Add times</Button>
            <p>Send meeting details to each visitor by email. Bookings stay on this schedule for seven days after the start time.</p>
          </fieldset>
        </form>
        <Automation/>
      </Card>
    </div>
    <Dialog open={!!removing} onOpenChange={open => { if (!open) setRemoving(undefined) }}>
      <DialogContent>
        <DialogHeader title={removing?.email ? 'Delete booking?' : 'Remove time?'}
          description={(removing ? localTime(removing.starts_at) + '. ' : '') + (removing?.email ? 'Notify the visitor first. Deleting permanently removes their details without sending a cancellation.' : 'Visitors will no longer be able to book this time.')}/>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
          <Button variant="destructive" onClick={() => {
            if (!removing) return
            setRemoving(undefined)
            void refresh(async () => { await api.delete(endpoint + '/' + removing.id, { params: { booked: !!removing.email } }) })
          }}>{removing?.email ? 'Delete booking' : 'Remove time'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </SystemScope>
}


function Outcomes({ slots }: { slots: Appointment[] }) {
  const attended = slots.filter(s => s.attendance === 'attended').length
  const missed = slots.filter(s => s.attendance === 'missed').length
  const rate = attended + missed ? Math.round(100 * attended / (attended + missed)) + '% attended' : 'No attendance recorded'
  return <div className="visit-results">
    <strong>{rate}</strong>
    <p>Last 7 days · {attended} attended · {missed} no-shows</p>
    <p>{slots.filter(s => s.recovered).length} recovered bookings on this schedule</p>
  </div>
}

type Settings = { hours: number; reminder: string; missed: string; zone: string; locale: string }
function Automation() {
  const api = useApiClient()
  const path = '/bot/appointment-settings'
  const [data, setData] = useState<Settings>()
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  useEffect(() => {
    void api.get<Settings>(path).then(r => setData(r.data)).catch(e => setStatus(handleApiError(e).message))
  }, [api])
  return <details className="visit-settings">
    <summary>WhatsApp reminders</summary>
    <p>Bookings are confirmed in chat. Only visitors who opt in receive alerts. Marking a no-show can send a follow-up.</p>
    {data && <form onChange={() => setStatus('')} onSubmit={async event => {
      event.preventDefault()
      setSaving(true)
      const fields = Object.fromEntries(new FormData(event.currentTarget))
      try {
        await api.put(path, { ...fields, hours: Number(fields.hours) })
        setStatus('Settings saved.')
      } catch (e) { setStatus(handleApiError(e).message) }
      finally { setSaving(false) }
    }}>
      <fieldset disabled={saving}>
        <Field id="hours" label="Hours before visit"><Input name="hours" type="number" min={1} max={168} required defaultValue={data.hours}/></Field>
        <Field id="zone" label="Chat time zone"><Input name="zone" required defaultValue={data.zone}/></Field>
        <Field id="locale" label="Template language code"><Input name="locale" required defaultValue={data.locale}/></Field>
        <p>Enter approved Meta template names with visit time and booking code, in that order. Leave a field blank to disable it.</p>
        <Field id="reminder" label="Reminder template"><Input name="reminder" defaultValue={data.reminder}/></Field>
        <Field id="missed" label="No-show template"><Input name="missed" defaultValue={data.missed}/></Field>
        <Button type="submit">Save settings</Button>
      </fieldset>
    </form>}
    <p role="status">{status}</p>
  </details>
}
