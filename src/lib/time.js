// Every date/time in the app is Vijayawada time (IST, UTC+05:30, no daylight saving).
export const IST = 'Asia/Kolkata'
const pad = (n) => String(n).padStart(2, '0')

/** Wall-clock parts in Vijayawada for any instant, whatever the device time zone is. */
export function istParts(ms) {
  const d = new Date(ms + 330 * 60000)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), min: d.getUTCMinutes(), s: d.getUTCSeconds(), wd: d.getUTCDay() }
}
export const toKey = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)
export const todayKey = (ms) => { const p = istParts(ms); return toKey(p.y, p.m, p.d) }
export const addDays = (key, n) => new Date(Date.parse(key + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
export const weekday = (key) => new Date(key + 'T00:00:00Z').getUTCDay()
export const epoch = (key, time) => Date.parse(`${key}T${time}:00+05:30`)
export const fmtDate = (key, opts, locale = 'en-IN') => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }).format(new Date(key + 'T00:00:00Z'))
export const fmtTime = (time, h24) => {
  if (h24) return time
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}
export { pad }
