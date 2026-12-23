import { useState } from 'react'
import { parseQuick } from '../lib/quickAdd.js'
import { fmtDate, fmtTime } from '../lib/time.js'
import { REPEATS } from '../lib/tasks.js'

export default function QuickAdd({ now, selected, h24, onAdd }) {
  const [text, setText] = useState('')
  const draft = text.trim() ? parseQuick(text, now, selected) : null
  const submit = (e) => {
    e.preventDefault()
    if (!draft?.title) return
    onAdd({ ...draft, category: 'Work', lead: 0 })
    setText('')
  }
  return (
    <form onSubmit={submit} className="card flex flex-col gap-2">
      <label htmlFor="quick" className="font-display text-xl font-bold">Quick add</label>
      <div className="flex gap-2">
        <input id="quick" className="field text-lg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Call amma tomorrow 6pm" maxLength={140} autoComplete="off" />
        <button className="btn-main shrink-0" disabled={!draft?.title}>Add</button>
      </div>
      <p className="text-sm text-mute" role="status">
        {draft?.title
          ? <>Will add <strong className="text-ink">{draft.title}</strong> · {fmtDate(draft.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {fmtTime(draft.time, h24)}{draft.repeat !== 'none' && ` · ${REPEATS[draft.repeat]}`}</>
          : 'Try “Gym 6:30am daily” or “Pay rent 5/1 10am”. Dates are day/month.'}
      </p>
    </form>
  )
}
