import { toKey, weekday, addDays, fmtDate } from '../lib/time.js'
import { CATEGORIES, tasksOn, holidayOn } from '../lib/tasks.js'

const DAYS = ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని']
const EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar({ month, setMonth, selected, onSelect, today, tasks }) {
  const [y, m] = month
  const first = toKey(y, m, 1)
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - weekday(first)))
  const step = (n) => { const d = new Date(Date.UTC(y, m + n, 1)); setMonth([d.getUTCFullYear(), d.getUTCMonth()]) }

  const onKey = (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!move) return
    e.preventDefault()
    const next = addDays(selected, move)
    onSelect(next)
    requestAnimationFrame(() => document.getElementById('day-' + next)?.focus())
  }

  return (
    <section className="card" aria-label="Calendar">
      <div className="mb-3 flex flex-wrap items-center gap-1 sm:gap-2">
        <h2 className="mr-auto font-display text-xl font-bold sm:text-2xl">{fmtDate(first, { month: 'long', year: 'numeric' })}</h2>
        <button className="btn" onClick={() => step(-1)} aria-label="Previous month">‹</button>
        <button className="btn" onClick={() => onSelect(today)}>Today</button>
        <button className="btn" onClick={() => step(1)} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DAYS.map((d, i) => (
          <div key={d} className={`pb-1 text-xs font-semibold ${i === 0 ? 'text-kumkum' : 'text-mute'}`}>
            <span className="block font-display text-sm">{d}</span>{EN[i]}
          </div>
        ))}
        {cells.map((key) => {
          const list = tasksOn(tasks, key)
          const holiday = holidayOn(key)
          const isSel = key === selected
          return (
            <button key={key} id={'day-' + key} onClick={() => onSelect(key)} onKeyDown={onKey} tabIndex={isSel ? 0 : -1} aria-pressed={isSel}
              aria-label={`${fmtDate(key, { day: 'numeric', month: 'long' })}${holiday ? ', ' + holiday : ''}, ${list.length} tasks`}
              className={`flex aspect-square min-w-0 flex-col items-center justify-center rounded-2xl border-2 transition hover:border-krishna sm:aspect-[5/4]
                ${isSel ? 'border-kumkum' : 'border-transparent'} ${key === today ? 'bg-turmeric/30' : 'bg-bg'}
                ${+key.slice(5, 7) - 1 !== m ? 'opacity-40' : ''}`}>
              <span className={`font-display text-lg font-bold tabular-nums ${weekday(key) === 0 || holiday ? 'text-kumkum' : ''}`}>{+key.slice(8)}</span>
              {holiday && <span className="hidden w-full truncate px-1 text-[10px] text-kumkum sm:block">{holiday}</span>}
              <span className="flex h-2 gap-0.5">
                {list.slice(0, 4).map((t) => <i key={t.id} className={`h-1.5 w-1.5 rounded-full ${CATEGORIES[t.category]}`} />)}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
