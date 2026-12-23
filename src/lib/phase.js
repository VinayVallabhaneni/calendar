import { sunTimes } from './sun.js'
import { todayKey } from './time.js'

export function phaseOf(now) {
  const { rise, set } = sunTimes(todayKey(now))
  if (Math.abs(now - rise) < 45 * 60000) return 'dawn'
  if (Math.abs(now - set) < 45 * 60000) return 'dusk'
  return now > rise && now < set ? 'day' : 'night'
}
export const SKY = {
  dawn: 'linear-gradient(120deg,#3b3a7a,#b85f62)', day: 'linear-gradient(120deg,#1f63b8,#3f8fbf)',
  dusk: 'linear-gradient(120deg,#2c2468,#b4533d)', night: 'linear-gradient(120deg,#070b24,#1d2a63)',
}
