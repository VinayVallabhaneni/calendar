// Sunrise and sunset for Vijayawada (NOAA approximation, good to a couple of minutes).
import { epoch } from './time.js'
const LAT = 16.506, LON = 80.648
const rad = Math.PI / 180

export function sunTimes(key) {
  const start = Date.parse(key + 'T00:00:00Z')
  const day = Math.round((start - Date.UTC(+key.slice(0, 4), 0, 0)) / 86400000)
  const g = (2 * Math.PI / 365) * (day - 1)
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(decl)) - Math.tan(LAT * rad) * Math.tan(decl)) / rad
  const utcMin = (sign) => 720 - 4 * (LON + sign * ha) - eqt
  const midnight = epoch(key, '00:00') + 330 * 60000 // UTC midnight of this date
  return { rise: midnight + utcMin(1) * 60000, set: midnight + utcMin(-1) * 60000 }
}
