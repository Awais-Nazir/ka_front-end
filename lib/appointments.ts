import type { TimeSlot } from './hosted'

export function localTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

function eventDates(slot: TimeSlot) {
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const start = new Date(slot.starts_at)
  return { stamp, start, end: new Date(start.getTime() + 1800000) }
}

export function calendarLink(slot: TimeSlot) {
  const { stamp, start, end } = eventDates(slot)
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Folio%20appointment&dates=' + stamp(start) + '/' + stamp(end)
}

export function calendarFile(slot: TimeSlot) {
  const { stamp, start, end } = eventDates(slot)
  const contents = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Folio//Appointments//EN',
    'BEGIN:VEVENT', 'UID:' + slot.id + '@folio', 'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(start), 'DTEND:' + stamp(end),
    'SUMMARY:Folio appointment', 'END:VEVENT', 'END:VCALENDAR', '',
  ]
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents.join('\r\n'))
}
