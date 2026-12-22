// Use unwrapped laps for interpolation. Only wrap when sampling the SVG circuit.
export function fieldPositions(race) {
  const leader = race.field[0]
  return new Map(
    race.field.map((rider, index) => {
      const gap = (leader.pace - rider.pace) / 100
      // Spread close groups on the map without letting a big change reverse a sector.
      const distance = race.tick / 6 - index * 0.005 - gap / 30
      return [rider.id, { distance, rank: index + 1, gap, out: rider.out }]
    }),
  )
}

const mix = (a, b, t) => a + (b - a) * t
const clamp = (t) => Math.min(1, Math.max(0, t))
const smooth = (t) => t * t * (3 - 2 * t)

export function moveDots(map, before, after) {
  const path = map.querySelector('path')
  const length = path.getTotalLength()
  const dots = Array.from(map.querySelectorAll('circle'), (dot) => {
    const id = Number(dot.dataset.id)
    return { dot, from: before.get(id), to: after.get(id) }
  })
  return (progress) => {
    for (const { dot, from, to } of dots) {
      const lap = mix(from.distance, to.out ? from.distance + 0.045 : to.distance, progress)
      const distance = (lap - Math.floor(lap)) * length
      let { x, y } = path.getPointAtLength(distance)
      // Give a passing rider a little room alongside the other bike.
      if (!to.out && from.rank !== to.rank && progress > 0 && progress < 1) {
        const ahead = path.getPointAtLength((distance + 1) % length)
        const lift = Math.sign(from.rank - to.rank) * Math.sin(Math.PI * progress) * 3
        const dx = ahead.x - x
        x -= (ahead.y - y) * lift
        y += dx * lift
      }
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
      if (to.out) dot.style.opacity = String(1 - progress)
    }
  }
}

function moveRows(container, html, before, after) {
  const oldRows = [...container.querySelectorAll('.line')]
  container.innerHTML = html
  const table = container.querySelector('.table')
  const newRows = [...table.children]
  const ids = (rows) => rows.map((row) => Number(row.dataset.id))
  const oldIds = ids(oldRows),
    newIds = ids(newRows)
  // The tower shows the leader plus a window around the player. Keep departing
  // rows long enough to fade them out as new riders enter the window.
  const leaving = oldRows.filter((row) => !newIds.includes(Number(row.dataset.id)))
  table.append(...leaving)
  const rows = [...newRows, ...leaving].map((row) => {
    const id = Number(row.dataset.id)
    const start = oldIds.indexOf(id),
      end = newIds.indexOf(id)
    const from = before.get(id),
      to = after.get(id)
    // At the edges of the visible window, stagger the fade so two names never
    // compete for the same slot. A rider in the window slides by whole rows.
    const offset =
      start < 0
        ? edgeOffset(from.rank, oldIds, before)
        : end < 0
          ? edgeOffset(to.rank, newIds, after)
          : start - end
    if (end < 0) {
      row.classList.add('leaving')
      row.style.top = (100 * start) / oldRows.length + '%'
    }
    return {
      row,
      start,
      end,
      id,
      offset,
      number: row.querySelector('b'),
      time: row.querySelector('strong'),
    }
  })
  return (t, order) => {
    for (const { row, start, end, id, offset, number, time } of rows) {
      const step = end < 0 ? smooth(clamp(t * 2)) : start < 0 ? smooth(clamp(t * 2 - 1)) : t
      const y = offset * (end < 0 ? step : 1 - step)
      row.style.transform = 'translateY(' + 100 * y + '%)'
      if (end < 0 || start < 0) row.style.opacity = String(end < 0 ? 1 - step : step)
      const { rank, out, gap: seconds } = order.get(id)
      const label = String(rank).padStart(2, '0')
      if (number.textContent !== label) number.textContent = label
      const gap = out ? 'ABD' : '+' + seconds.toFixed(2)
      if (time.textContent !== gap) time.textContent = gap
    }
  }
}

// Rank the interpolated gaps together. Rounding each rider's position
// independently would briefly show two riders in the same place during a pass.
export function runningOrder(before, after, t) {
  const field = Array.from(before, ([id, from]) => {
    const to = after.get(id)
    const { rank, out } = t < 0.5 ? from : to
    return { id, rank, out, gap: mix(from.gap, to.gap, t) }
  })
  field.sort((a, b) => {
    if (a.out || b.out) return a.out && b.out ? a.rank - b.rank : a.out ? 1 : -1
    return a.gap - b.gap || a.rank - b.rank
  })
  const lead = field[0].gap
  return new Map(field.map(({ id, out, gap }, i) => [id, { rank: i + 1, out, gap: gap - lead }]))
}

function edgeOffset(rank, ids, positions) {
  const middle = positions.get(ids[Math.floor(ids.length / 2)]).rank
  return Math.sign(rank - middle) * 0.55
}

// The race engine has already resolved and saved this input. This clock
// only presents that result and never rolls another die.
export function presentTurn({ screen, before, after, tower, playerId, label, duration, reduced, done }) {
  const dots = moveDots(screen.querySelector('.map'), before, after)
  const rows = moveRows(screen.querySelector('.monitor > div'), tower, before, after)
  const position = screen.querySelector('.stats b')
  const status = screen.querySelector('.throw') || screen.querySelector('.decision')
  if (status.classList.contains('decision')) status.style.height = status.offsetHeight + 'px'
  const bar = document.createElement('i')
  status.classList.add('moving')
  status.textContent = label
  status.append(bar)
  screen.dataset.motion = 'running'
  const start = performance.now()
  function update(now) {
    const t = reduced.matches ? 1 : clamp((now - start) / duration)
    const progress = smooth(t)
    const pass = smooth(clamp((t - 0.18) / 0.64))
    dots(progress)
    const order = runningOrder(before, after, pass)
    rows(pass, order)
    const { rank, out } = order.get(playerId)
    const text = (out ? 'ABD' : 'P' + rank) + ' / ' + after.size
    if (position.textContent !== text) position.textContent = text
    bar.style.transform = 'scaleX(' + progress + ')'
    if (t < 1) requestAnimationFrame(update)
    else done()
  }
  update(start)
}
