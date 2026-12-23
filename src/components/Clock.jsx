import { istParts, todayKey, fmtDate, pad } from '../lib/time.js'
import { sunTimes } from '../lib/sun.js'
import { holidayOn } from '../lib/tasks.js'
import { phaseOf, SKY } from '../lib/phase.js'

const short = (ms) => { const p = istParts(ms); return `${p.h % 12 || 12}:${pad(p.min)} ${p.h < 12 ? 'AM' : 'PM'}` }

function Dial({ h, min, s }) {
  const hand = (deg, len, width, color) => <line x1="50" y1="50" x2="50" y2={50 - len} stroke={color} strokeWidth={width} strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />
  return (
    <svg viewBox="0 0 100 100" className="mx-auto w-36 shrink-0 sm:mx-0 drop-shadow-xl sm:w-48" role="img" aria-label="Analog clock">
      <circle cx="50" cy="50" r="48" fill="#fffaf0" stroke="#f0aa14" strokeWidth="3" />
      {Array.from({ length: 60 }, (_, i) => <line key={i} x1="50" y1="5.5" x2="50" y2={i % 5 ? 7.5 : 11} stroke="#161e3e" strokeWidth={i % 5 ? 0.5 : 1.6} transform={`rotate(${i * 6} 50 50)`} />)}
      {[[12, 50, 20], [3, 80, 53.5], [6, 50, 87], [9, 20, 53.5]].map(([n, x, y]) => <text key={n} x={x} y={y} textAnchor="middle" fontSize="10" fontWeight="700" fill="#161e3e">{n}</text>)}
      {hand((h % 12) * 30 + min / 2, 23, 4, '#161e3e')}
      {hand(min * 6 + s / 10, 34, 2.6, '#161e3e')}
      {hand(s * 6, 38, 1, '#be2342')}
      <circle cx="50" cy="50" r="3" fill="#be2342" />
    </svg>
  )
}

export default function Clock({ now, h24, onToggle24 }) {
  const p = istParts(now)
  const key = todayKey(now)
  const sun = sunTimes(key)
  const phase = phaseOf(now)
  const greet = p.h < 12 ? 'శుభోదయం · Good morning' : p.h < 16 ? 'శుభ మధ్యాహ్నం · Good afternoon' : p.h < 20 ? 'శుభ సాయంత్రం · Good evening' : 'శుభ రాత్రి · Good night'

  return (
    <header className="overflow-hidden rounded-[2rem] text-white shadow-xl" style={{ background: SKY[phase] }}>
      <div className="flex flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8 sm:py-6" style={{ textShadow: '0 1px 8px rgb(0 0 0 / .35)' }}>
        <div className="min-w-0">
          <p className="font-display text-lg font-medium">{greet}</p>
          <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">విజయవాడ <span className="font-medium">Vijayawada</span></h1>
          <p className="font-display text-6xl font-extrabold tabular-nums leading-none sm:text-8xl">
            {pad(h24 ? p.h : p.h % 12 || 12)}:{pad(p.min)}
            <span className="ml-2 text-2xl font-medium sm:text-4xl">{pad(p.s)}{!h24 && (p.h < 12 ? ' AM' : ' PM')}</span>
          </p>
          <p className="mt-2 text-lg font-semibold">{fmtDate(key, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p className="text-base">{fmtDate(key, { weekday: 'long', day: 'numeric', month: 'long' }, 'te-IN')}{holidayOn(key) && ` · ${holidayOn(key)}`}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span>Sunrise {short(sun.rise)}</span><span>Sunset {short(sun.set)}</span>
            <button onClick={onToggle24} className="rounded-full border border-white/60 px-3 py-0.5 font-semibold hover:bg-white/20">{h24 ? 'Use 12-hour' : 'Use 24-hour'}</button>
          </p>
        </div>
        <Dial {...p} />
      </div>
    </header>
  )
}
