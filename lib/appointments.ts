import type { TimeSlot } from './hosted'

export function localTime(value: string, timeZone?: string) {
  return new Date(value).toLocaleString(undefined, {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function eventDates(slot: TimeSlot) {
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const start = new Date(slot.starts_at)
  return { stamp, start, end: new Date(start.getTime() + 1800000) }
}

export function calendarLink(slot: TimeSlot) {
  const { stamp, start, end } = eventDates(slot)
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Folio%20appointment&dates=' +
    stamp(start) +
    '/' +
    stamp(end)
  )
}

export function calendarFile(slot: TimeSlot) {
  const { stamp, start, end } = eventDates(slot)
  const contents = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Folio//Appointments//EN',
    'BEGIN:VEVENT',
    'UID:' + slot.id + '@folio',
    'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(start),
    'DTEND:' + stamp(end),
    'SUMMARY:Folio appointment',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents.join('\r\n'))
}

// Convert a wall clock value in the business zone without using the device zone.
export function businessInstant(value: string, timeZone: string) {
  const target = Date.parse(value + 'Z')
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  let guess = target
  for (let i = 0; i < 4 && Number.isFinite(guess); i++) {
    const parts = Object.fromEntries(formatter.formatToParts(guess).map((p) => [p.type, p.value]))
    const actual = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute)
    if (actual === target) return new Date(guess)
    guess += target - actual
  }
  return new Date(NaN)
}
