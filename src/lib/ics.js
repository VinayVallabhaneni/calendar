import { epoch } from './time.js'
const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
const esc = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')

/** Download tasks as .ics so a phone calendar can remind you even when this app is closed. */
export function exportICS(tasks) {
  const events = tasks.flatMap((t) => [
    'BEGIN:VEVENT', `UID:${t.id}@vijayawada-calendar`, `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(epoch(t.date, t.time))}`, 'DURATION:PT30M', `SUMMARY:${esc(t.title)}`,
    ...(t.repeat !== 'none' ? [`RRULE:FREQ=${t.repeat.toUpperCase()}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', `TRIGGER:-PT${t.lead}M`, 'END:VALARM', 'END:VEVENT',
  ])
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//vijayawada-calendar//EN', ...events, 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
  a.download = 'vijayawada-calendar.ics'
  a.click()
  URL.revokeObjectURL(a.href)
}
