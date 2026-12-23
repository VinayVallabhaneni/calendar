import assert from 'node:assert/strict'
import { parseQuick } from '../src/lib/quickAdd.js'
import { dueReminders, occursOn, upcoming } from '../src/lib/tasks.js'
import { epoch } from '../src/lib/time.js'
import { sunTimes } from '../src/lib/sun.js'
import { parseBackup } from '../src/lib/backup.js'

const now = epoch('2026-12-23', '13:00') // Wednesday
const q = (s) => parseQuick(s, now, '2026-12-23')
assert.deepEqual(q('Call amma tomorrow 6pm'), { title: 'Call amma', date: '2026-12-24', time: '18:00', repeat: 'none' })
assert.deepEqual(q('Gym 6:30am daily'), { title: 'Gym', date: '2026-12-24', time: '06:30', repeat: 'daily' })
assert.deepEqual(q('Pay rent 5/1 10am'), { title: 'Pay rent', date: '2027-01-05', time: '10:00', repeat: 'none' })
assert.equal(q('Meet friday 18:15').date, '2026-12-25')
assert.equal(q('Lunch wednesday 12pm').date, '2026-12-30')
assert.equal(q('Buy 2 kg rice').title, 'Buy 2 kg rice')
assert.equal(q('Note 31/2').title, 'Note 31/2')
assert.equal(q('Sleep 12am').time, '00:00')

const t = { id: 'a', title: 'x', date: '2026-12-23', time: '13:10', repeat: 'weekly', lead: 10, done: [], category: 'Work' }
assert.ok(occursOn(t, '2026-12-30') && !occursOn(t, '2026-12-31') && !occursOn(t, '2026-12-16'))
assert.equal(dueReminders([t], [], {}, now - 1000).length, 0)
const [due] = dueReminders([t], [], {}, now)
assert.equal(due.key, '2026-12-23')
assert.equal(dueReminders([t], [due.mark], {}, now).length, 0)
assert.equal(dueReminders([t], [due.mark], { [due.id]: now + 300000 }, now + 300000).length, 1)
assert.equal(dueReminders([{ ...t, done: ['2026-12-23'] }], [], {}, now).length, 0)
assert.equal(upcoming([t], now)[0].key, '2026-12-23')

const { rise, set } = sunTimes('2026-12-23')
assert.ok(rise > epoch('2026-12-23', '06:20') && rise < epoch('2026-12-23', '06:45'))
assert.ok(set > epoch('2026-12-23', '17:30') && set < epoch('2026-12-23', '17:55'))

assert.throws(() => parseBackup('{"a":1}'))
assert.equal(parseBackup(JSON.stringify({ app: 'vijayawada-calendar', tasks: [t, { id: 1 }] })).length, 1)
console.log('All unit tests passed')
