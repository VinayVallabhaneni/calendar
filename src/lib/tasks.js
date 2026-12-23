import { addDays, epoch, weekday, todayKey } from './time.js'

export const CATEGORIES = {
  Work: 'bg-krishna', Home: 'bg-leaf', Temple: 'bg-turmeric', Health: 'bg-kumkum',
}
export const REPEATS = { none: 'Once', daily: 'Every day', weekly: 'Every week', monthly: 'Every month' }
export const LEADS = { 0: 'At the time', 10: '10 minutes before', 30: '30 minutes before', 60: '1 hour before', 1440: '1 day before' }

// Fixed-date public holidays only. Lunar festivals move every year, so add those as tasks.
export const HOLIDAYS = {
  '01-26': 'Republic Day', '04-14': 'Ambedkar Jayanti', '05-01': 'May Day', '08-15': 'Independence Day',
  '10-02': 'Gandhi Jayanti', '11-01': 'Andhra Pradesh Formation Day', '12-25': 'Christmas',
}
export const holidayOn = (key) => HOLIDAYS[key.slice(5)]

export function occursOn(t, key) {
  if (key < t.date) return false
  if (t.repeat === 'daily') return true
  if (t.repeat === 'weekly') return weekday(key) === weekday(t.date)
  if (t.repeat === 'monthly') return key.slice(8) === t.date.slice(8)
  return key === t.date
}
export const tasksOn = (tasks, key) => tasks.filter((t) => occursOn(t, key)).sort((a, b) => a.time.localeCompare(b.time))
export const occId = (t, key) => `${t.id}@${key}`

/** Reminders that should ring now. Missed ones still ring for up to 12 hours. */
export function dueReminders(tasks, fired, snoozed, now) {
  const out = []
  const today = todayKey(now)
  for (const key of [-1, 0, 1, 2].map((n) => addDays(today, n))) {
    for (const t of tasksOn(tasks, key)) {
      const id = occId(t, key)
      if (t.done?.includes(key)) continue
      const at = snoozed[id] ?? epoch(key, t.time) - t.lead * 60000
      const mark = `${id}:${at}`
      if (now >= at && now - at < 12 * 3600000 && !fired.includes(mark)) out.push({ id, mark, task: t, key })
    }
  }
  return out
}

/** Next unfinished task from now, looking up to 60 days ahead. */
export function upcoming(tasks, now, limit = 5, days = 60) {
  const out = []
  const today = todayKey(now)
  for (let i = 0; i < days && out.length < limit; i++) {
    const key = addDays(today, i)
    for (const t of tasksOn(tasks, key)) {
      const at = epoch(key, t.time)
      if (at >= now && !t.done?.includes(key) && out.length < limit) out.push({ task: t, key, at })
    }
  }
  return out
}
