import { addDays, weekday, istParts, todayKey, pad } from './time.js'

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

/** "Call amma tomorrow 6pm" -> { title, date, time, repeat }. Anything not recognised stays in the title. */
export function parseQuick(text, now, fallbackDate) {
  let rest = ` ${text} `
  let date = null, time = null, repeat = 'none'
  const take = (re, use) => {
    const m = rest.match(re)
    if (m && use(m) !== false) rest = rest.replace(m[0], ' ')
  }
  const today = todayKey(now)

  take(/\s(every ?day|daily|every week|weekly|every month|monthly)(?=\s)/i, (m) => {
    repeat = /day|daily/i.test(m[1]) ? 'daily' : /week/i.test(m[1]) ? 'weekly' : 'monthly'
  })
  take(/\s(?:at )?(\d{1,2})(?:[:.](\d{2}))? ?([ap])\.?m\.?(?=\s)/i, (m) => {
    const h = +m[1], min = +(m[2] ?? 0)
    if (h < 1 || h > 12 || min > 59) return false
    time = `${pad((h % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0))}:${pad(min)}`
  })
  if (!time) take(/\s(?:at )?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/i, (m) => { time = `${pad(+m[1])}:${m[2]}` })
  take(/\s(today|tomorrow)(?=\s)/i, (m) => { date = addDays(today, m[1].toLowerCase() === 'today' ? 0 : 1) })
  if (!date) take(new RegExp(`\\s(?:on |next )?(${WEEKDAYS.join('|')})(?=\\s)`, 'i'), (m) => {
    date = addDays(today, (WEEKDAYS.indexOf(m[1].toLowerCase()) - weekday(today) + 7) % 7 || 7)
  })
  // day/month, as written in India
  if (!date) take(/\s(?:on )?(\d{1,2})\/(\d{1,2})(?=\s)/, (m) => {
    const make = (y) => `${y}-${pad(+m[2])}-${pad(+m[1])}`
    const valid = (k) => !Number.isNaN(Date.parse(k)) && addDays(k, 0) === k
    let key = make(+today.slice(0, 4))
    if (!valid(key) || key < today) key = make(+today.slice(0, 4) + 1)
    if (!valid(key)) return false
    date = key
  })

  let day = date ?? (fallbackDate >= today ? fallbackDate : today)
  if (!time) time = `${pad(Math.min(istParts(now).h + 1, 23))}:00`
  // a time already gone today means tomorrow, unless a date was given
  else if (!date && day === today) {
    const p = istParts(now)
    if (time <= `${pad(p.h)}:${pad(p.min)}`) day = addDays(today, 1)
  }
  return { title: rest.replace(/\s+/g, ' ').trim(), date: day, time, repeat }
}
