import { useEffect, useState } from 'react'
import Clock from './components/Clock.jsx'
import LiveCity from './components/LiveCity.jsx'
import Calendar from './components/Calendar.jsx'
import Tasks from './components/Tasks.jsx'
import QuickAdd from './components/QuickAdd.jsx'
import Overview from './components/Overview.jsx'
import { useStored } from './lib/useStored.js'
import { todayKey, fmtTime } from './lib/time.js'
import { dueReminders } from './lib/tasks.js'
import { askPermission, permission, chime, systemNotify, unlockSound } from './lib/notify.js'
import { exportICS } from './lib/ics.js'
import { downloadBackup, parseBackup } from './lib/backup.js'

const PREVIEW = import.meta.env.VITE_PREVIEW === '1' // hosted previews block file downloads

export default function App() {
  const [now, setNow] = useState(Date.now)
  const today = todayKey(now)
  const [tasks, setTasks] = useStored('vjw.tasks', [], (list) => list.filter((t) => !t.sample))
  const [fired, setFired] = useStored('vjw.fired', [])
  const [snoozed, setSnoozed] = useStored('vjw.snoozed', {})
  const [h24, setH24] = useStored('vjw.h24', false)
  const [theme, setTheme] = useStored('vjw.theme', 'auto')
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = theme
  }, [theme])
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => [+today.slice(0, 4), +today.slice(5, 7) - 1])
  const [alerts, setAlerts] = useState([])
  const [perm, setPerm] = useState(permission)
  const [removed, setRemoved] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    window.addEventListener('pointerdown', unlockSound, { once: true })
    return () => clearInterval(id)
  }, [])

  useEffect(() => { document.title = (alerts.length ? `(${alerts.length}) ` : '') + 'Vijayawada calendar' }, [alerts.length])

  // reminder engine: checked every second
  useEffect(() => {
    const due = dueReminders(tasks, fired, snoozed, now)
    if (!due.length) return
    setFired((f) => [...f, ...due.map((d) => d.mark)].slice(-500))
    setAlerts((a) => [...a.filter((x) => !due.some((d) => d.id === x.id)), ...due])
    due.forEach((d) => systemNotify(d.task.title, `${d.key} at ${fmtTime(d.task.time, h24)}`, d.id))
    chime()
  }, [now, tasks, fired, snoozed, h24, setFired])

  const select = (key) => { setSelected(key); setMonth([+key.slice(0, 4), +key.slice(5, 7) - 1]) }
  const dismiss = (id) => setAlerts((a) => a.filter((x) => x.id !== id))
  const save = (t) => {
    const task = { ...t, id: t.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, done: t.done ?? [] }
    setTasks((all) => (t.id ? all.map((x) => (x.id === t.id ? task : x)) : [...all, task]))
    setFired((f) => f.filter((m) => !m.startsWith(task.id + '@')))
    setSnoozed((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !k.startsWith(task.id + '@'))))
    setAlerts((a) => a.filter((x) => x.task.id !== task.id))
  }
  const toggle = (t, key) => {
    setTasks((all) => all.map((x) => (x.id !== t.id ? x : { ...x, done: x.done.includes(key) ? x.done.filter((d) => d !== key) : [...x.done, key] })))
    dismiss(`${t.id}@${key}`)
  }
  const remove = (t) => {
    setTasks((all) => all.filter((x) => x.id !== t.id))
    setAlerts((a) => a.filter((x) => x.task.id !== t.id))
    setRemoved(t)
  }
  const test = () => {
    unlockSound()
    chime()
    systemNotify('Test reminder', 'Notifications are working', 'test')
    setAlerts((a) => [...a.filter((x) => x.id !== 'test'), { id: 'test', key: today, task: { title: 'Test reminder', time: '' } }])
  }

  const restore = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const incoming = parseBackup(await file.text())
      setTasks((all) => [...all.filter((t) => !incoming.some((n) => n.id === t.id)), ...incoming])
      setNotice(`Restored ${incoming.length} task${incoming.length === 1 ? '' : 's'}.`)
    } catch {
      setNotice('That file is not a calendar backup. Choose a .json file made with "Back up".')
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-4 sm:py-6">
      <Clock now={now} h24={h24} onToggle24={() => setH24(!h24)} />
      <LiveCity now={Math.floor(now / 60000) * 60000} weatherEnabled={!PREVIEW} />

      <QuickAdd now={now} selected={selected} h24={h24} onAdd={(t) => { save(t); select(t.date) }} />
      <Overview tasks={tasks} now={now} today={today} h24={h24} onSelect={select} />

      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-mute">
          {perm === 'granted' ? 'Device notifications are on.' : perm === 'default' ? 'Reminders show on this page. Turn on device notifications to see them elsewhere.' : 'Reminders show on this page with a chime. Device notifications are blocked or unsupported here.'} Keep the app open to receive them.
        </p>
        {perm === 'default' && <button className="btn-main" onClick={async () => setPerm(await askPermission())}>Turn on notifications</button>}
        <button className="btn" onClick={test}>Test reminder</button>
        {!PREVIEW && <button className="btn" onClick={() => exportICS(tasks)}>Export to phone calendar</button>}
        {!PREVIEW && <button className="btn" onClick={() => downloadBackup(tasks)}>Back up</button>}
        <label className="btn cursor-pointer">Restore<input type="file" accept="application/json,.json" onChange={restore} className="sr-only" /></label>
        <button className="btn" onClick={() => setTheme({ auto: 'light', light: 'dark', dark: 'auto' }[theme])}>Theme: {theme}</button>
        {notice && <p role="status" className="w-full font-semibold text-krishna">{notice}</p>}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Calendar month={month} setMonth={setMonth} selected={selected} onSelect={select} today={today} tasks={tasks} />
        <Tasks tasks={tasks} selected={selected} today={today} now={now} h24={h24} onSave={save} onDelete={remove} onToggle={toggle} onSelect={select} />
      </div>

      <div className="fixed bottom-4 right-4 z-20 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2" aria-live="assertive">
        {removed && (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-2xl">
            <p className="min-w-0 flex-1 truncate">Deleted “{removed.title}”</p>
            <button className="font-semibold text-krishna" onClick={() => { setTasks((a) => [...a, removed]); setRemoved(null) }}>Undo</button>
            <button onClick={() => setRemoved(null)} aria-label="Close">✕</button>
          </div>
        )}
        {alerts.length > 2 && <button className="btn bg-card shadow-2xl" onClick={() => setAlerts([])}>Dismiss all {alerts.length} reminders</button>}
        {alerts.slice(-2).map((a) => (
          <div key={a.id} role="alert" className="rounded-2xl border-2 border-turmeric bg-card p-4 shadow-2xl">
            <p className="text-sm font-semibold text-kumkum">Reminder{a.task.time && ` · ${a.key === today ? 'Today' : a.key} ${fmtTime(a.task.time, h24)}`}</p>
            <p className="break-words font-display text-xl font-bold">{a.task.title}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {a.id !== 'test' && <button className="btn-main" onClick={() => toggle(a.task, a.key)}>Mark done</button>}
              {a.id !== 'test' && <button className="btn" onClick={() => { setSnoozed((s) => ({ ...s, [a.id]: Date.now() + 5 * 60000 })); dismiss(a.id) }}>Snooze 5 min</button>}
              <button className="btn" onClick={() => dismiss(a.id)}>Dismiss</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
