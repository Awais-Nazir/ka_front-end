import { useRef, useState } from 'react'
import { CalendarCheckIcon as CalendarCheck } from '@phosphor-icons/react/dist/csr/CalendarCheck'
import { CalendarDotsIcon as CalendarDays } from '@phosphor-icons/react/dist/csr/CalendarDots'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import { hostedRequest, HostedRequestError, type BookingTarget, type TimeSlot } from '@/lib/hosted'
import { calendarFile, calendarLink, localTime } from '@/lib/appointments'
import { Button } from '@/components/ui/button'

export function BookingDialog({ target, slots, session, disabled, suggested }: {
  target: BookingTarget; slots: TimeSlot[]; session: string; disabled: boolean; suggested: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [confirmed, setConfirmed] = useState<TimeSlot>()
  const [error, setError] = useState('')
  const [taken, setTaken] = useState<string[]>([])
  const available = slots.filter(slot => !taken.includes(slot.id))
  async function reserve(form: HTMLFormElement) {
    const fields = Object.fromEntries(new FormData(form))
    const slot = available.find(item => item.id === fields.slot)
    if (!slot || busy) return
    setBusy(true)
    setError('')
    try {
      await hostedRequest(target.path, { ...target.body, session, ...fields }, AbortSignal.timeout(15000))
      setConfirmed(slot)
    } catch (cause) {
      const message = cause instanceof HostedRequestError ? cause.message : 'Could not confirm. Retry with the same time to check your booking.'
      if (cause instanceof HostedRequestError && cause.code === 'SLOT_TAKEN') setTaken(prev => [...prev, slot.id])
      setError(message)
    } finally { setBusy(false) }
  }

  return <div className="booking-launch">
    <Button variant={suggested ? 'default' : 'outline'} disabled={disabled} onClick={() => dialog.current?.showModal()}>
      {confirmed ? <><CalendarCheck />View appointment</> : <><CalendarDays />Book an appointment</>}
    </Button>
    <dialog ref={dialog} aria-labelledby="booking-title" onCancel={event => { if (busy) event.preventDefault() }}
      className="m-auto max-h-[94dvh] w-[min(92%,400px)] overflow-y-auto rounded-[20px] bg-card p-5 text-foreground shadow-xl backdrop:bg-black/35">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold" id="booking-title">{confirmed ? 'Appointment booked' : 'Book an appointment'}</h2>
        <Button variant="ghost" size="icon" disabled={busy} aria-label="Close appointment" onClick={() => dialog.current?.close()}><X /></Button>
      </header>
      {confirmed ? <div className="space-y-4 text-sm" role="status">
        <p className="rounded-xl bg-secondary p-4 font-semibold">{localTime(confirmed.starts_at)} · 30 min</p>
        <p>Your time is reserved. The business has your email for meeting details. Save the appointment before leaving this chat.</p>
        <Button asChild>{target.path === '/book'
          ? <a href={calendarFile(confirmed)} download="appointment.ics">Add to calendar</a>
          : <a href={calendarLink(confirmed)} target="_blank" rel="noreferrer">Add to Google Calendar</a>}</Button>
      </div> : <form onSubmit={event => { event.preventDefault(); void reserve(event.currentTarget) }}>
        <fieldset disabled={busy} className="grid min-w-0 gap-3 text-sm">
          <p>30 minutes · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
          <label>Available times<select required name="slot" defaultValue="">
            <option value="" disabled>Choose a time</option>
            {available.map(s => <option key={s.id} value={s.id}>{localTime(s.starts_at)}</option>)}
          </select></label>
          <label>Name<input name="name" autoComplete="name" required maxLength={80} pattern=".*\S.*" /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>What would you like to discuss?<input name="topic" required maxLength={160} pattern=".*\S.*" placeholder="e.g. Project estimate" /></label>
          <p className="text-xs leading-relaxed text-muted-foreground">Confirming shares these details with the business for follow-up. Folio keeps them for seven days after the appointment. Leave out sensitive information.</p>
          {error && <p role="alert" className="text-destructive">{available.length ? error : 'All times were taken. Start a new chat to check availability.'}</p>}
          <Button type="submit" disabled={!available.length}>{busy ? 'Reserving…' : 'Confirm appointment'}</Button>
        </fieldset>
      </form>}
    </dialog>
  </div>
}
