import test from 'node:test'
import assert from 'node:assert/strict'
import {
  career,
  player,
  qualify,
  timedRun,
  train,
  startRace,
  choose,
  advance,
  rollSector,
  canPit,
  pitStop,
  finishAfterRetirement,
  next,
  newSeason,
  standings,
  points,
} from '../web/engine.js'
import { entries, tracks } from '../web/data.js'

function grid(s) {
  qualify(s)
  assert.ok(['Q1', 'Q2'].includes(s.phase))
  let runs = 0
  while (s.phase !== 'grid' && runs++ < 4) timedRun(s, runs % 3)
  assert.equal(s.phase, 'grid')
  assert.equal(new Set(s.grid).size, s.riders.length)
  assert.ok(s.grid.includes(s.id))
}
function run(s, mode) {
  startRace(s)
  const r = s.race
  assert.deepEqual(
    r.field.map((f) => f.id),
    s.grid,
  )
  while (s.phase === 'race') {
    choose(s, mode)
    advance(s)
    assert.ok(r.tick <= r.total)
    for (const f of r.field) assert.ok(f.roll >= 1 && f.roll <= 6)
  }
  assert.equal(r.tick, r.total)
  let last = Infinity
  for (const [i, f] of r.field.entries()) {
    assert.equal(f.award, f.out ? 0 : (points[r.kind][i] ?? 0))
    if (f.out) last = -Infinity
    else {
      assert.ok(f.pace <= last)
      last = f.pace
    }
  }
}
test('22 real entries, 22 rounds and unique extra numbers', () => {
  assert.equal(entries.length, 22)
  assert.equal(new Set(tracks.map((t) => t.name)).size, 22)
  assert.deepEqual(
    tracks.slice(-3).map((t) => t.name),
    ['Lusail', 'Portimão', 'Cheste'],
  )
  assert.throws(() => career({ id: 93, name: 'Copy' }))
  assert.throws(() => career({ id: 2 }))
  assert.throws(() => career({ id: 1, name: ' ' }))
  const s = career({ id: 20 })
  assert.equal(s.riders.length, 22)
  assert.equal(player(s).name, 'Fabio Quartararo')
})
test('FIM tables and GP countback', () => {
  assert.deepEqual(points.GP, [25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
  assert.deepEqual(points.Sprint, [12, 9, 7, 6, 5, 4, 3, 2, 1])
  const s = career({ id: 5 })
  const [a, b] = s.riders
  a.points = b.points = 25
  a.finishes = [2, 2]
  b.finishes = [1, 8]
  assert.equal(standings(s)[0], b)
  a.finishes = [8, 1]
  assert.equal(standings(s)[0], a)
})
test('two full seasons, transfers, rival, training and archived results', () => {
  const s = career({ id: 99, name: 'Axel' }, 891)
  for (let season = 0; season < 2; season++) {
    for (let i = 0; i < 22; i++) {
      assert.equal(s.round, i)
      grid(s)
      run(s, i % 3)
      assert.equal(s.phase, 'sprintResult')
      run(s, 2)
      const pointsAfter = s.riders.map((r) => r.points)
      advance(s)
      assert.deepEqual(
        s.riders.map((r) => r.points),
        pointsAfter,
      )
      assert.equal(s.results.length, i + 1)
      assert.equal(s.phase, 'gpResult')
      next(s)
      if (i === 2) {
        const skill = player(s).skills[0]
        if (s.xp >= 2) {
          train(s, 0)
          assert.equal(player(s).skills[0], skill + 1)
        }
      }
    }
    assert.equal(s.phase, 'season')
    assert.ok(s.duel[0] + s.duel[1] >= 20)
    const previous = player(s).team
    const offer = s.offer
    newSeason(s, season === 0)
    assert.equal(s.rival, offer)
    assert.equal(player(s).team === previous, season !== 0)
    assert.equal(s.history[season].results.length, 22)
    assert.equal(
      s.riders.every((r) => r.points === 0),
      true,
    )
    assert.equal(s.year, 2027 + season)
  }
})
test('decisions stop all rolls, serialized save resumes identically and weather costs time', () => {
  const s = career({ id: 93 }, 42)
  grid(s)
  startRace(s)
  advance(s)
  assert.equal(s.race.tick, 0)
  choose(s, 1)
  advance(s)
  const copy = JSON.parse(JSON.stringify(s))
  for (let i = 0; i < 13; i++) {
    advance(s)
    advance(copy)
  }
  assert.deepEqual(s, copy)
  s.race.wet = true
  s.race.choice = 'Pluie'
  const f = s.race.field.find((f) => f.id === s.id)
  f.wet = false
  const pace = f.pace
  choose(s, 1)
  assert.equal(f.wet, true)
  assert.equal(f.pace, pace - 95)
})
test('all entries can qualify and race, retired riders receive no points', () => {
  for (const [id] of entries) {
    const s = career({ id }, id)
    grid(s)
    assert.deepEqual(s.grid.slice(12), s.q.rest)
    startRace(s)
    const retired = s.race.field[0]
    retired.out = 1
    while (s.phase === 'race') {
      choose(s, 1)
      advance(s)
    }
    assert.equal(retired.award, 0)
    assert.ok(s.race.field.indexOf(retired) >= points.Sprint.length)
  }
})

test('one throw advances the entire field, a voluntary stop costs time but never consumes a die', () => {
  const s = career({ id: 20 }, 88)
  grid(s)
  startRace(s)
  assert.equal(pitStop(s), false)
  s.race.mode = 2
  rollSector(s)
  assert.equal(s.race.tick, 1)
  assert.ok(s.race.field.every((f) => f.roll >= 1 && f.roll <= 6))
  const f = s.race.field.find((f) => f.id === s.id)
  const { pace, roll } = f
  const seed = s.seed
  assert.equal(f.wear, 1.55)
  assert.equal(canPit(s), true)
  assert.equal(pitStop(s), true)
  assert.equal(f.wear, 0)
  assert.equal(f.pace, pace - 95)
  assert.equal(pitStop(s), false)
  assert.equal(f.roll, roll)
  assert.equal(s.seed, seed)
  assert.equal(s.race.tick, 1)
  assert.equal(s.race.mode, 2)
  assert.equal(canPit(JSON.parse(JSON.stringify(s))), false)
  finishAfterRetirement(s)
  assert.equal(s.race.tick, 1)
})

test('weather requires a choice, retirement permits finishing without throwing for the player', () => {
  const s = career({ id: 93 }, 3)
  grid(s)
  startRace(s)
  rollSector(s)
  const r = s.race
  r.choice = 'Pluie'
  r.wet = true
  rollSector(s)
  assert.equal(r.tick, 1)
  const f = r.field.find((f) => f.id === s.id)
  pitStop(s)
  assert.equal(f.wet, true)
  assert.equal(r.choice, null)
  rollSector(s)
  assert.equal(r.tick, 2)
  f.out = r.tick
  const last = f.roll
  finishAfterRetirement(s)
  assert.equal(s.phase, 'sprintResult')
  assert.equal(f.roll, last)
  assert.equal(f.award, 0)
  assert.equal(canPit(s), false)
})
