'use strict'
const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')

const source = ['motion', 'library', 'sessions'].map(
  name => fs.readFileSync(path.join(__dirname, '..', 'app', name + '.js'), 'utf8')
).join('\n')
const { newSessions, routines, findSession, catalog, eqLabel, goalLabel, levelLabel, timers, bySide, estimate } =
  Function('const window={};\n' + source +
    '\nreturn { ...window, routines, catalog, eqLabel, goalLabel, levelLabel, timers, bySide, estimate }')()
const exercises = new Map(catalog.map(d => [d.id, d]))
const types = Object.keys(eqLabel), skills = Object.keys(levelLabel), goals = [...new Set(newSessions.map(s=>s.goal))]
const supports = new Set('wallPush inclinePush chairSquat wallSit sideLegRaise hamCurl calfRaise calfStretch'.split(' '))
const unsuitableForBeginners = new Set('highKnees jumpingJack fastFeet mountainClimber pikePush closePush bbDeadlift bbFrontSquat'.split(' '))
const phases = ['Warm-up', 'Workout', 'Cool-down']
const main = s => s.moves.filter(m => m.phase === 'Workout')
const signature = moves => moves.map(m => m.id).sort().join(',')
const used = new Set()

function check(s) {
  const gear = new Set()
  assert.equal(s.moves[0].phase, 'Warm-up')
  assert.equal(s.moves.at(-1).phase, 'Cool-down')
  assert.equal(new Set(s.moves.map(m => m.id)).size, s.moves.length, s.title)
  assert.ok(main(s).length >= (s.focus === 'Full body' ? 5 : 4), s.title)
  let time = 0, phase = 0
  for (const m of s.moves) {
    const d = exercises.get(m.id)
    assert.ok(d && d.cue && d.tip, m.id)
    if (d.equipment !== 'home') gear.add(d.equipment)
    assert.ok(phases.indexOf(m.phase) >= phase)
    phase = phases.indexOf(m.phase)
    for (const value of [m.sets, m.reps, m.seconds, m.rest]) assert.ok(Number.isInteger(value) && value >= 0)
    assert.ok(m.sets >= 1 && m.sets <= 4 && m.rest <= 100)
    assert.equal(m.each, bySide.has(m.id))
    assert.equal(m.seconds > 0, timers.has(m.id))
    assert.equal(m.reps > 0, !timers.has(m.id))
    if (s.skill === 'start') {
      assert.ok(!unsuitableForBeginners.has(m.id), m.id)
      if (m.reps > 0) assert.ok(m.sets <= 2)
    }
    time += m.sets * ((m.seconds || m.reps * 3) * (m.each ? 2 : 1) + m.rest)
  }
  if (s.type === 'home') assert.equal(gear.size, 0)
  else if (s.type === 'full') assert.ok(gear.size >= 2, s.title)
  else assert.deepEqual([...gear], [s.type], s.title)
  if (s.description.includes('No equipment')) {
    assert.equal(s.type, 'home')
    assert.ok(!s.moves.some(m => supports.has(m.id)), s.title)
  }
  assert.equal(time, s.minutes * 60, s.title)
  assert.equal(estimate(s), s.minutes, s.title)
}

const all = [...routines, ...newSessions]
assert.equal(newSessions.length, 612)
assert.equal(all.length, 624)
assert.equal(new Set(all.map(s => s.title)).size, all.length)
assert.equal(new Set(all.map(s => signature(main(s)))).size, all.length)
// Ignore order, doses, warm-ups, cooldowns, conditioning and any accessory work.
assert.equal(new Set(newSessions.map(s =>
  signature(main(s).slice(0, s.focus === 'Full body' ? 5 : 4)))).size, newSessions.length)
for (const s of newSessions) {
  check(s)
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'app', s.photo + '.jpg')))
  for (const m of s.moves) used.add(m.id)
}
assert.equal(used.size, 100)
for (const type of types) assert.equal(newSessions.filter(s => s.type === type).length, type === 'home' ? 108 : 84)
for (const goal of goals) assert.equal(newSessions.filter(s => s.goal === goal).length, 153)
for (const skill of skills) assert.equal(newSessions.filter(s => s.skill === skill).length, 204)

let profiles = 0, daysChecked = 0
for (const type of types)
for (const days of [2, 3, 4, 5])
for (const goal of goals)
for (const skill of skills)
for (const minutes of [15, 25, 40]) {
  const p = { type, days, goal, skill, minutes, age: 30 }
  const rotations = []
  for (const gender of ['woman', 'man', 'nonbinary', 'skip']) {
    const plans = Array.from({ length: days }, (_, i) => findSession({ ...p, gender }, i))
    assert.equal(new Set(plans.map(s => signature(main(s)))).size, days)
    for (const s of plans) {
      check(s)
      assert.equal(s.minutes, minutes)
      assert.equal(s.skill, skill)
      assert.equal(s.type, type)
      assert.equal(s.goal, goal)
      daysChecked++
    }
    rotations.push(plans[0].title)
    profiles++
  }
  assert.notEqual(rotations[0], rotations[1])
  assert.equal(rotations[2], rotations[3])
  assert.equal(findSession(p, 0).title, rotations[3])
  for (const age of [13, 17, 18, 64, 65, 99]) {
    const s = findSession({ ...p, age }, 0)
    assert.equal(s.skill, age < 18 || age >= 65 ? 'start' : skill)
  }
  assert.throws(() => findSession(p, days), RangeError)
}
console.log({ routines: all.length, newSessions: newSessions.length, illustratedMoves: used.size, profiles, daysChecked })
