import { memo, useState } from 'react'
import { daylight } from '../lib/daylight.js'
import { useWeather } from '../lib/useWeather.js'

// All coordinates are pixels of city.jpg (1344 x 756), so the overlay stays aligned at any size.
// deterministic scatter of window lights inside rough city areas [x, y, width, height]
const AREAS = [[0, 200, 420, 110, 150], [0, 300, 230, 65, 60], [300, 195, 420, 75, 90], [560, 180, 260, 45, 40], [1180, 190, 164, 70, 60], [1280, 600, 64, 150, 20], [820, 650, 360, 100, 45]]
const LIGHTS = AREAS.flatMap(([x, y, w, h, n], a) => Array.from({ length: n }, (_, i) => {
  const r = (k) => { const v = Math.sin(a * 91.7 + i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
  return [x + r(1) * w, y + r(2) * h, 0.9 + r(3) * 1.3]
}))

const BARRAGE = 'M128 386 L728 558'
const FLYOVER = 'M455 335 C560 300 650 275 735 255 C800 240 850 232 836 216 C826 204 800 197 770 190'
const STREET = 'M735 570 C800 590 880 612 960 630 C1060 660 1150 690 1260 718'

const Movers = memo(function Movers({ path, count, dur, reverse, size = 7, dy = 0, night }) {
  return Array.from({ length: count }, (_, i) => (
    <g key={i}>
      <g transform={`translate(0 ${dy})`}>
        <rect x={-size / 2} y={-size / 4} width={size} height={size / 2} rx="1.5" fill={night ? (reverse ? '#ff5a4a' : '#fff3b0') : ['#fff', '#ffcf33', '#d8344f', '#3b6fe0'][i % 4]} />
        {night && <circle r={size * 0.8} fill={reverse ? '#ff5a4a' : '#ffe9a0'} opacity=".25" />}
      </g>
      <animateMotion dur={`${dur}s`} begin={`-${(dur / count) * i + (i % 3) * 0.6}s`} repeatCount="indefinite" path={path} rotate="auto" keyPoints={reverse ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
    </g>
  ))
})

function Boat({ path, dur, k = 1 }) {
  return (
    <g>
      <g transform={`scale(${k})`}>
        <path d="M-14 0 L-34 -5 M-14 2 L-34 8" stroke="#fff" strokeWidth="1.2" opacity=".55" />
        <path d="M-14 -4 H8 L16 1 L8 5 H-14z" fill="#f4efe4" />
        <rect x="-8" y="-8" width="12" height="5" fill="#c8402f" />
      </g>
      <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={path} />
    </g>
  )
}

export default memo(function LiveCity({ now, weatherEnabled }) {
  const [moving] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const weather = useWeather(weatherEnabled)
  const light = daylight(now)
  const night = light.lights > 0.75 // vehicle headlights
  const rain = weather?.text === 'Rain' || weather?.text === 'Thunderstorm'
  const rgba = (c) => `rgba(${c.map((v, i) => (i < 3 ? Math.round(v) : v.toFixed(2))).join(',')})`

  return (
    <section className="overflow-hidden rounded-[2rem] border border-line bg-card shadow-xl" aria-label="Live Vijayawada city view">
      <div className="relative aspect-video">
        <img src="./city.jpg" alt="Illustrated aerial view of Vijayawada with Prakasam Barrage, the Krishna river and the hilltop Kanaka Durga temple" className="absolute inset-0 h-full w-full transition-[filter] duration-700" style={{ filter: `brightness(${light.b.toFixed(2)}) saturate(${light.s.toFixed(2)})` }} />
        <div className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(${rgba(light.top)}, ${rgba(light.bottom)})` }} />
        <svg viewBox="0 0 1344 756" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="glow"><stop offset="0" stopColor="#ffd46b" stopOpacity=".85" /><stop offset="1" stopColor="#ffb02e" stopOpacity="0" /></radialGradient>
            <radialGradient id="puff"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          </defs>
          {light.lights > 0.5 && <g opacity={light.lights}>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 263) % 1344} cy={(i * 37) % 110} r={i % 6 ? 1 : 1.8} fill="#fff" opacity=".8" />)}</g>}
          {light.up ? (
            <g transform={`translate(${light.orb.x} ${light.orb.y})`}>
              <circle r="70" fill="url(#glow)" /><circle r="17" fill="#fff3c4" />
            </g>
          ) : (
            <g transform={`translate(${light.orb.x} ${light.orb.y})`}>
              <circle r="38" fill="#dfe6ff" opacity=".15" /><circle r="19" fill="#eef1ff" />
            </g>
          )}
          {light.lights > 0 && (
            <g style={{ mixBlendMode: 'screen' }} opacity={light.lights}>
              {LIGHTS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 5 ? '#ffd36b' : '#dff1ff'} />)}
              <ellipse cx="1140" cy="385" rx="140" ry="75" fill="url(#glow)" />
              {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={130 + i * 25.5} cy={377 + i * 7.3} r="2.6" fill="#ffe29a" />)}
              {Array.from({ length: 18 }, (_, i) => <rect key={i} x={135 + i * 33} y={420 + i * 9.6} width="3" height="34" fill="#ffd36b" opacity=".35" />)}
              {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={742 + i * 23} cy={263 + i * 1.4} r="1.8" fill="#ffe29a" />)}
            </g>
          )}
          {moving && (
            <>
              {light.lights < 0.5 && [[0, 45, 190, 90], [-500, 75, 130, 140], [-900, 30, 220, 120]].map(([x, y, w, d]) => (
                <ellipse key={y} cx={x} cy={y} rx={w} ry={w / 6} fill="url(#puff)"><animate attributeName="cx" from={-w} to={1344 + w} dur={`${d}s`} begin={`${x / 18}s`} repeatCount="indefinite" /></ellipse>
              ))}
              <g stroke="#fff" strokeWidth="1.5" strokeLinecap="round">
                {[[90, 540], [240, 610], [380, 690], [110, 690], [560, 330], [700, 420], [820, 350], [920, 310], [620, 450], [280, 500]].map(([x, y], i) => (
                  <path key={i} d={`M${x} ${y}h26`} opacity="0"><animate attributeName="opacity" values="0;.55;0" dur={`${3 + (i % 4)}s`} begin={`${i * 0.4}s`} repeatCount="indefinite" /></path>
                ))}
              </g>
              <Movers path={BARRAGE} count={7} dur={17} dy={-2} night={night} />
              <Movers path={BARRAGE} count={6} dur={21} dy={6} reverse night={night} />
              <Movers path={FLYOVER} count={6} dur={20} size={5} night={night} />
              <Movers path={STREET} count={5} dur={18} size={9} dy={3} night={night} />
              <Movers path={STREET} count={4} dur={23} size={9} dy={-7} reverse night={night} />
              {/* train on the steel bridge */}
              <g>
                {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-i * 17} y="-4" width="15" height="6" rx="1" fill={i ? '#2456a8' : '#d8842a'} />)}
                {light.lights > 0 && [1, 2, 3, 4, 5].map((i) => <rect key={i} x={-i * 17 + 2} y="-3" width="11" height="2" fill="#ffe29a" />)}
                <animateMotion dur="26s" repeatCount="indefinite" path="M742 264 L1180 290" rotate="auto" />
              </g>
              <Boat path="M620 400 C760 380 900 345 1080 330 C900 310 700 350 620 400" dur={70} />
              <Boat path="M60 620 C200 560 300 640 420 700 C260 740 120 700 60 620" dur={55} k={1.5} />
              {!night && (
                <g fill="none" stroke="#2a2430" strokeWidth="2">
                  <path d="M-30 0q7-8 14 0q7-8 14 0M8-16q5-6 11 0q5-6 11 0M20 12q5-6 10 0q5-6 10 0" />
                  <animateMotion dur="34s" repeatCount="indefinite" path="M-40 190 C300 90 700 180 1390 70" />
                </g>
              )}
            </>
          )}
        </svg>
        {rain && <div className="rain pointer-events-none absolute inset-0" />}
        {weather && (
          <p className="absolute right-2 top-2 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur sm:right-4 sm:top-4 sm:text-sm">
            {weather.temp}°C · {weather.text}<span className="hidden sm:inline"> · Humidity {weather.humidity}% · Wind {weather.wind} km/h</span>
          </p>
        )}
      </div>
    </section>
  )
})
