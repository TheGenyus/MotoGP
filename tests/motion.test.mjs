import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldPositions, moveDots, runningOrder } from '../web/motion.js'

function marker(id) {
  const attrs = {}
  const dot = { dataset: { id }, style: {}, setAttribute: (key, value) => (attrs[key] = value) }
  // A path that exposes the exact distance sampled by the animation.
  const path = { getTotalLength: () => 600, getPointAtLength: (x) => ({ x, y: 0 }) }
  const map = { querySelector: () => path, querySelectorAll: () => [dot] }
  return { attrs, dot, map }
}

test('the leader approaches the line from the last sector and wraps only at the finish', () => {
  const { attrs, map } = marker('1')
  const race = { tick: 5, field: [{ id: 1, pace: 50 }] }
  const from = fieldPositions(race)
  race.tick++
  const draw = moveDots(map, from, fieldPositions(race))
  draw(0)
  assert.equal(attrs.cx, 500)
  draw(0.5)
  assert.equal(Math.round(attrs.cx), 550)
  draw(1)
  assert.equal(attrs.cx, 0)
})

test('an overtake tracks the same rider, separates bikes and leaves the saved order untouched', () => {
  const { attrs, map } = marker('2')
  const race = {
    tick: 0,
    field: [
      { id: 1, pace: 0 },
      { id: 2, pace: -10 },
    ],
  }
  const from = fieldPositions(race)
  race.field.reverse()
  race.field[0].pace = 20
  race.tick++
  const after = fieldPositions(race)
  const draw = moveDots(map, from, after)
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const order = runningOrder(from, after, t)
    assert.deepEqual(
      [...order.values()].map((f) => f.rank),
      [1, 2],
    )
    assert.equal([...order.values()][0].gap, 0)
  }
  assert.equal(runningOrder(from, after, 0.2).get(1).rank, 1)
  assert.equal(runningOrder(from, after, 0.8).get(2).rank, 1)
  draw(0)
  assert.ok(attrs.cx > 590)
  draw(0.5)
  assert.ok(attrs.cx > 0 && attrs.cx < 100)
  assert.ok(attrs.cy > 0)
  draw(1)
  assert.equal(attrs.cx, 100)
  assert.equal(attrs.cy, 0)
  assert.equal(from.get(2).rank, 2)
  assert.equal(after.get(2).rank, 1)
  assert.deepEqual(
    race.field.map((f) => f.id),
    [2, 1],
  )
})
