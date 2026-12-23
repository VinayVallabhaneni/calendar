import { CATEGORIES, REPEATS, LEADS } from './tasks.js'

export function downloadBackup(tasks) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'vijayawada-calendar', tasks }, null, 2)], { type: 'application/json' }))
  a.download = 'vijayawada-calendar-backup.json'
  a.click()
  URL.revokeObjectURL(a.href)
}

export function parseBackup(text) {
  const data = JSON.parse(text)
  if (data.app !== 'vijayawada-calendar' || !Array.isArray(data.tasks)) throw new Error('not a backup')
  const ok = (t) => t && typeof t.id === 'string' && typeof t.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    /^\d{2}:\d{2}$/.test(t.time) && t.category in CATEGORIES && t.repeat in REPEATS && t.lead in LEADS
  return data.tasks.filter(ok).map((t) => ({ ...t, done: Array.isArray(t.done) ? t.done : [] }))
}
