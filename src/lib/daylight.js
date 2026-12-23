// How the city picture is lit at any minute, blended smoothly around Vijayawada's sunrise and sunset.
import { sunTimes } from './sun.js'
import { todayKey } from './time.js'

// b: brightness, s: saturation, top/bottom: colour wash [r,g,b,a], lights: 0 (off) to 1 (all on)
const LOOKS = {
  night: { b: 0.34, s: 0.65, top: [10, 21, 80, 0.68], bottom: [16, 32, 96, 0.4], lights: 1 },
  dawn: { b: 0.74, s: 0.95, top: [120, 100, 180, 0.46], bottom: [240, 138, 122, 0.24], lights: 0.5 },
  sunrise: { b: 0.96, s: 1.15, top: [255, 150, 110, 0.38], bottom: [255, 200, 130, 0.14], lights: 0 },
  day: { b: 1.1, s: 1.05, top: [110, 185, 255, 0.34], bottom: [160, 210, 255, 0.04], lights: 0 },
  golden: { b: 1.02, s: 1.2, top: [255, 185, 80, 0.2], bottom: [255, 165, 60, 0.1], lights: 0 },
  sunset: { b: 0.84, s: 1.3, top: [255, 105, 55, 0.46], bottom: [110, 50, 130, 0.3], lights: 0.55 },
}
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t)

export function daylight(now) {
  const { rise, set } = sunTimes(todayKey(now))
  const min = 60000
  const stops = [
    [rise - 60 * min, 'night'], [rise - 20 * min, 'dawn'], [rise + 15 * min, 'sunrise'], [rise + 120 * min, 'day'],
    [set - 120 * min, 'day'], [set - 45 * min, 'golden'], [set, 'sunset'], [set + 50 * min, 'night'],
  ]
  const i = stops.findIndex(([t]) => now < t)
  const [t0, a] = stops[i === -1 ? stops.length - 1 : Math.max(i - 1, 0)]
  const [t1, b] = stops[i === -1 ? stops.length - 1 : i]
  const f = t1 === t0 ? 0 : Math.min(1, Math.max(0, (now - t0) / (t1 - t0)))
  const look = Object.fromEntries(Object.keys(LOOKS[a]).map((k) => [k, mix(LOOKS[a][k], LOOKS[b][k], f)]))

  // sun (or moon) travels left to right across the sky
  const up = now >= rise && now <= set
  const nightStart = now < rise ? set - 86400000 : set
  const progress = up ? (now - rise) / (set - rise) : (now - nightStart) / (86400000 - (set - rise))
  return { ...look, up, orb: { x: 90 + progress * 1164, y: 92 - Math.sin(progress * Math.PI) * 58 } }
}
