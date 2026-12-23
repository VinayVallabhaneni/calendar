import { fmtDate, fmtTime, epoch } from '../lib/time.js'
import { CATEGORIES, tasksOn, upcoming } from '../lib/tasks.js'

function until(ms) {
  const min = Math.ceil(ms / 60000)
  if (min < 60) return `in ${min} min`
  if (min < 1440) return `in ${Math.floor(min / 60)} h ${min % 60} min`
  const d = Math.floor(min / 1440)
  return `in ${d} day${d > 1 ? 's' : ''}`
}

export default function Overview({ tasks, now, today, h24, onSelect }) {
  const todays = tasksOn(tasks, today)
  const done = todays.filter((t) => t.done?.includes(today)).length
  const overdue = todays.filter((t) => !t.done?.includes(today) && epoch(today, t.time) < now).length
  const [next, ...later] = upcoming(tasks, now)
  const pct = todays.length ? Math.round((done / todays.length) * 100) : 0

  return (
    <div className="grid gap-5 md:grid-cols-3">
      <section className="rounded-3xl bg-gradient-to-br from-[#2342a0] to-[#7a2a78] p-5 text-white shadow-lg" aria-label="Next task">
        <h2 className="font-display text-lg font-medium">Next up</h2>
        {next ? (
          <button className="w-full text-left" onClick={() => onSelect(next.key)}>
            <span className="block break-words font-display text-2xl font-extrabold">{next.task.title}</span>
            <span className="block">{fmtDate(next.key, { weekday: 'short', day: 'numeric', month: 'short' })} · {fmtTime(next.task.time, h24)}</span>
            <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-0.5 font-semibold tabular-nums">{until(next.at - now)}</span>
          </button>
        ) : <p className="text-white/85">Nothing coming up. Add a task with Quick add.</p>}
      </section>

      <section className="card flex items-center gap-4" aria-label="Today's progress">
        <svg viewBox="0 0 36 36" className="w-24 shrink-0" role="img" aria-label={`${pct}% of today's tasks done`}>
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgb(var(--line))" strokeWidth="3.5" />
          {pct > 0 && <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgb(var(--leaf))" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${pct} 100`} transform="rotate(-90 18 18)" />}
          <text x="18" y="21" textAnchor="middle" fontSize="8" fontWeight="700" fill="rgb(var(--ink))">{pct}%</text>
        </svg>
        <div>
          <h2 className="font-display text-xl font-bold">Today</h2>
          <p className="text-mute">{todays.length ? `${done} of ${todays.length} done` : 'No tasks yet'}</p>
          {overdue > 0 && <p className="font-semibold text-kumkum">{overdue} overdue</p>}
        </div>
      </section>

      <section className="card" aria-label="Coming later">
        <h2 className="font-display text-xl font-bold">After that</h2>
        {later.length === 0 && <p className="text-mute">No other upcoming tasks.</p>}
        <ul>
          {later.slice(0, 3).map((u) => (
            <li key={u.task.id + u.key}>
              <button className="flex w-full items-center gap-2 py-1 text-left" onClick={() => onSelect(u.key)}>
                <i className={`h-2 w-2 shrink-0 rounded-full ${CATEGORIES[u.task.category]}`} />
                <span className="min-w-0 flex-1 truncate font-semibold">{u.task.title}</span>
                <span className="shrink-0 text-sm text-mute">{fmtDate(u.key, { day: 'numeric', month: 'short' })}, {fmtTime(u.task.time, h24)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
