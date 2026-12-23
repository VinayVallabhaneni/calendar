import { useEffect, useState } from 'react'
import { fmtDate, fmtTime, istParts, pad, epoch } from '../lib/time.js'
import { CATEGORIES, REPEATS, LEADS, tasksOn, holidayOn } from '../lib/tasks.js'

const blank = (date, now) => ({ title: '', date, time: `${pad((istParts(now).h + 1) % 24)}:00`, category: 'Work', repeat: 'none', lead: 10 })

export default function Tasks({ tasks, selected, today, now, h24, onSave, onDelete, onToggle, onSelect }) {
  const [form, setForm] = useState(() => blank(selected, now))
  const [filter, setFilter] = useState('All')
  useEffect(() => { setForm((f) => (f.id ? f : { ...f, date: selected })) }, [selected])
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  // searching looks across all tasks, not only the selected day
  const list = (q ? tasks.filter((t) => t.title.toLowerCase().includes(q)).map((t) => ({ ...t, key: t.date })) : tasksOn(tasks, selected).map((t) => ({ ...t, key: selected })))
    .filter((t) => filter === 'All' || t.category === filter)

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.date || !form.time) return
    onSave({ ...form, title: form.title.trim(), lead: Number(form.lead) })
    onSelect(form.date)
    setForm(blank(form.date, now))
  }

  return (
    <section className="card flex flex-col gap-4" aria-label="Tasks">
      <div>
        <h2 className="font-display text-2xl font-bold">{selected === today ? 'Today' : fmtDate(selected, { weekday: 'long', day: 'numeric', month: 'short' })}</h2>
        {holidayOn(selected) && <p className="font-semibold text-kumkum">{holidayOn(selected)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {['All', ...Object.keys(CATEGORIES)].map((c) => (
          <button key={c} onClick={() => setFilter(c)} aria-pressed={filter === c} className={`rounded-full border px-3 py-0.5 text-sm font-semibold ${filter === c ? 'border-ink bg-ink text-card' : 'border-line'}`}>{c}</button>
        ))}
      </div>
      <input id="search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all tasks" aria-label="Search all tasks" />
      <ul className="flex flex-col gap-2">
        {list.length === 0 && <li className="rounded-2xl border border-dashed border-line p-4 text-mute">{q ? 'No task matches that search.' : `No ${filter === 'All' ? '' : filter.toLowerCase() + ' '}tasks on this day. Add one below.`}</li>}
        {list.map((t) => {
          const done = t.done?.includes(t.key)
          const late = !done && epoch(t.key, t.time) < now
          return (
            <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-bg p-3">
              <input type="checkbox" checked={!!done} onChange={() => onToggle(t, t.key)} aria-label={`Mark ${t.title} done`} className="h-5 w-5 shrink-0 accent-[rgb(var(--leaf))]" />
              <div className="min-w-0 flex-1">
                <p className={`break-words font-semibold ${done ? 'text-mute line-through' : ''}`}>{t.title}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-sm text-mute">
                  <i className={`h-2 w-2 rounded-full ${CATEGORIES[t.category]}`} />
                  {q && <span>{fmtDate(t.key, { day: 'numeric', month: 'short', year: 'numeric' })}</span>}<span>{fmtTime(t.time, h24)}</span><span>{t.category}</span>
                  {t.repeat !== 'none' && <span>{REPEATS[t.repeat]}</span>}
                  {late && <span className="font-semibold text-kumkum">Overdue</span>}
                </p>
              </div>
              <button className="text-sm font-semibold text-krishna" onClick={() => { const { key, ...task } = t; setForm(task); document.getElementById('title').focus() }}>Edit</button>
              <button className="text-sm font-semibold text-kumkum" onClick={() => { const { key, ...task } = t; onDelete(task); if (form.id === t.id) setForm(blank(selected, now)) }}>Delete</button>
            </li>
          )
        })}
      </ul>
      <form onSubmit={submit} className="grid grid-cols-2 gap-2 border-t border-line pt-4">
        <h3 className="col-span-2 font-display text-lg font-bold">{form.id ? 'Edit task' : 'New task'}</h3>
        <label className="col-span-2 text-sm text-mute">Task
          <input id="title" className="field" value={form.title} onChange={set('title')} placeholder="What should we remind you about?" maxLength={120} required />
        </label>
        <label className="min-w-0 text-sm text-mute">Date<input id="date" type="date" className="field" value={form.date} onChange={set('date')} required /></label>
        <label className="min-w-0 text-sm text-mute">Time (IST)<input id="time" type="time" className="field" value={form.time} onChange={set('time')} required /></label>
        <label className="min-w-0 text-sm text-mute">Category
          <select id="category" className="field" value={form.category} onChange={set('category')}>{Object.keys(CATEGORIES).map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="min-w-0 text-sm text-mute">Repeat
          <select id="repeat" className="field" value={form.repeat} onChange={set('repeat')}>{Object.entries(REPEATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="col-span-2 text-sm text-mute">Remind me
          <select id="lead" className="field" value={form.lead} onChange={set('lead')}>{Object.entries(LEADS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <button className="btn-main col-span-2" type="submit">{form.id ? 'Save changes' : 'Add task'}</button>
        {form.id && <button type="button" className="btn col-span-2" onClick={() => setForm(blank(selected, now))}>Cancel editing</button>}
      </form>
    </section>
  )
}
