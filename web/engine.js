import { entries, tracks, colors } from './data.js'

export const points = {
  Sprint: [12, 9, 7, 6, 5, 4, 3, 2, 1],
  GP: [25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
}
export const modes = ['Assurer', 'Équilibre', 'Attaquer']
export const pitCost = 95 // hundredths of a second
export const weatherChoice = (race) => ['Pluie', 'Éclaircie', 'Pneus inadaptés'].includes(race.choice)
export const player = (s) => s.riders.find((r) => r.id === s.id)
export const track = (s) => tracks[s.round]
export const byId = (s, id) => s.riders.find((r) => r.id === id)
const fresh = () => ({ points: 0, finishes: [] })
function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0
  return s.seed / 4294967296
}
const die = (s) => 1 + Math.floor(random(s) * 6)
export function career({ id, name, color = 0 }, seed = Date.now()) {
  const riders = entries.map(([id, name, team], i) => ({
    id,
    name,
    team,
    color: i % colors.length,
    skills: [0, 1, 2].map((n) => Number((i + n) % 3 === 0)),
    ...fresh(),
  }))
  if (name) {
    if (!name.trim() || !Number.isInteger(id) || id < 1 || id > 99 || riders.some((r) => r.id === id))
      throw Error('Numéro indisponible')
    riders.push({
      id,
      name: name.trim().slice(0, 20),
      team: 'Indépendant',
      color,
      skills: [0, 0, 0],
      ...fresh(),
    })
  }
  if (!riders.some((r) => r.id === id)) throw Error('Pilote inconnu')
  const team = riders.find((r) => r.id === id).team
  const rival = riders.find((r) => r.id !== id && r.team === team) ?? riders[id % entries.length]
  return {
    version: 1,
    year: 2026,
    round: 0,
    seed,
    id,
    riders,
    phase: 'garage',
    history: [],
    results: [],
    rival: rival.id,
    duel: [0, 0],
    xp: 0,
  }
}

// Practice sends ten riders directly to Q2. Both qualifying sessions use two timed runs.
export function qualify(s) {
  if (s.phase !== 'garage') return
  const order = s.riders
    .map((r) => ({ id: r.id, pace: random(s) * 9 + r.skills[track(s).style] * 0.25 }))
    .sort((a, b) => b.pace - a.pace)
    .map((r) => r.id)
  s.q = { direct: order.slice(0, 10), rest: [], times: {}, attempt: 0 }
  s.phase = 'Q1'
  if (s.q.direct.includes(s.id)) {
    timedRun(s, 1)
    timedRun(s, 1)
  }
}
export function timedRun(s, mode) {
  if (!['Q1', 'Q2'].includes(s.phase)) return
  const q = s.q,
    first = s.phase === 'Q1'
  const group = s.riders.filter((r) => q.direct.includes(r.id) !== first)
  for (const r of group) {
    const risk = r.id === s.id ? mode : Math.floor(random(s) * 3)
    const roll = die(s)
    const time =
      90000 +
      Math.floor(360 * random(s)) -
      r.skills[track(s).style] * 48 +
      [
        [550, 410, 300, 225, 160, 80],
        [900, 550, 340, 180, 60, -90],
        [1700, 980, 540, 100, -70, -230],
      ][risk][roll - 1]
    q.times[r.id] = Math.min(q.times[r.id] ?? Infinity, time)
    if (r.id === s.id) q.last = { roll, time }
  }
  q.attempt++
  const order = group.sort((a, b) => q.times[a.id] - q.times[b.id]).map((r) => r.id)
  q.place = order.indexOf(s.id) + 1
  if (q.attempt < 2) return
  if (first) {
    q.rest = order.slice(2)
    q.direct.push(...order.slice(0, 2))
    s.phase = 'Q2'
    q.times = {}
    q.attempt = 0
    if (q.rest.includes(s.id)) {
      timedRun(s, 1)
      timedRun(s, 1)
    }
  } else {
    s.grid = [...order, ...q.rest]
    s.phase = 'grid'
  }
}

export function startRace(s) {
  if (!['grid', 'sprintResult'].includes(s.phase)) return
  const kind = s.phase === 'grid' ? 'Sprint' : 'GP'
  s.phase = 'race'
  s.race = {
    kind,
    tick: 0,
    total: kind === 'GP' ? 90 : 42,
    wet: false,
    choice: 'Départ',
    mode: 1,
    field: s.grid.map((id, i) => ({
      id,
      pace: -i * 10,
      wear: 0,
      roll: 0,
      event: 'En grille',
      wet: false,
    })),
    news: 'Feux rouges…',
    log: [],
  }
}

function sortField(field) {
  field.sort((a, b) => {
    if (a.out && b.out) return b.out - a.out
    if (a.out || b.out) return a.out ? 1 : -1
    return b.pace - a.pace
  })
}
function service(race, rider) {
  rider.wet = race.wet
  rider.pace -= pitCost
  rider.wear = 0
}

export function canPit(s) {
  if (s.phase !== 'race' || !s.race.tick) return false
  const rider = s.race.field.find((f) => f.id === s.id)
  return !rider.out && (rider.wear > 0 || rider.wet !== s.race.wet)
}

// An arcade stop may also be taken on a dry track. No extra sector or die is consumed.
export function pitStop(s) {
  if (!canPit(s)) return false
  const race = s.race
  const rider = race.field.find((f) => f.id === s.id)
  const old = race.field.indexOf(rider)
  service(race, rider)
  if (weatherChoice(race)) resolveWeather(s)
  sortField(race.field)
  race.delta = old - race.field.indexOf(rider)
  race.news = 'Stands · pneus ' + (rider.wet ? 'pluie' : 'slicks') + ' neufs'
  race.log.unshift({ tick: race.tick, text: race.news })
  race.log.length = Math.min(4, race.log.length)
  return true
}

function resolveWeather(s) {
  const race = s.race
  for (const f of race.field) {
    if (f.id !== s.id && !f.out && f.wet !== race.wet && random(s) < 0.75) service(race, f)
  }
  race.choice = null
}

export function choose(s, mode) {
  const race = s.race
  if (s.phase !== 'race' || !race.choice) return
  if (weatherChoice(race)) {
    if (mode === 1 && canPit(s)) return pitStop(s)
    resolveWeather(s)
    sortField(race.field)
  } else race.mode = mode
  race.choice = null
}

export function rollSector(s) {
  if (s.phase !== 'race' || weatherChoice(s.race)) return
  if (s.race.choice) choose(s, s.race.mode)
  advance(s)
}

export function finishAfterRetirement(s) {
  if (s.phase !== 'race' || !s.race.field.find((f) => f.id === s.id).out) return
  while (s.phase === 'race') {
    if (s.race.choice) choose(s, 1)
    advance(s)
  }
}

const effects = [
  [-12, -5, 0, 4, 7, 9],
  [-28, -9, 0, 8, 14, 22],
  [-58, -20, 1, 14, 30, 46],
]
const events = [
  'Trajectoire large',
  'Freinage tardif',
  'Tour propre',
  'Bonne sortie',
  'Aspiration',
  'Dépassement éclair',
]
function move(s, f, index, mode) {
  const race = s.race
  const roll = die(s)
  f.roll = roll
  f.event = events[roll - 1]
  const near = index > 0 && race.field[index - 1].pace - f.pace < 45
  const skill = byId(s, f.id).skills[track(s).style]
  let gain = effects[mode][roll - 1] + skill * 0.45 + random(s) * 2
  if (roll === 5 && !near) f.event = 'Trajectoire idéale'
  if (roll === 6 && !near) f.event = 'Secteur record'
  if (near && roll >= 5) gain += track(s).style === 1 ? 10 : 4
  f.wear = Math.min(100, f.wear + [0.36, 0.91, 1.55][mode])
  if (f.wear > 78) gain -= (f.wear - 78) * 0.42
  if (f.wet !== race.wet) {
    gain -= 10
    f.event = 'Pneus inadaptés'
  }
  if (roll === 1 && mode === 2) {
    f.event = 'Glissade rattrapée'
    if (random(s) < 0.005) {
      f.out = race.tick
      f.event = 'Abandon mécanique'
    }
  }
  return gain
}
export function advance(s) {
  const race = s.race
  if (s.phase !== 'race' || race.choice) return
  const old = race.field.findIndex((f) => f.id === s.id)
  const me = race.field[old]
  race.tick++
  // Compute gains before mutating positions so every die resolves against the same field.
  const gains = race.field.map((f, i) => {
    if (f.out) return 0
    const ai = random(s)
    const risk = ai < 0.24 ? 0 : ai < 0.74 ? 1 : 2
    return move(s, f, i, f.id === s.id ? race.mode : risk)
  })
  race.field.forEach((f, i) => {
    f.pace += gains[i]
  })
  sortField(race.field)
  const pos = race.field.indexOf(me)
  const leader = byId(s, race.field[0].id)
  const gain = old - pos
  race.delta = gain
  if (me.event === 'Dépassement éclair' && gain <= 0) me.event = 'Relance parfaite'
  race.news =
    me.out && me.out !== race.tick
      ? 'En tête · ' + leader.name
      : me.event + (gain ? ' · ' + (gain > 0 ? '+' : '') + gain + ' pl.' : '')
  race.log.unshift({ tick: race.tick, text: race.news, roll: me.roll })
  race.log.length = Math.min(4, race.log.length)
  if (race.tick === race.total) return finish(s)
  if (!race.wet && race.tick < race.total - 15 && random(s) < 0.005) {
    race.wet = true
    race.choice = 'Pluie'
  } else if (race.wet && random(s) < 0.05) {
    race.wet = false
    race.choice = 'Éclaircie'
  } else if (race.tick % 12 === 0 && race.field.some((f) => !f.out && f.wet !== race.wet)) {
    race.choice = 'Pneus inadaptés'
    if (me.wet === race.wet) choose(s, 0)
  }
  if (!race.choice && race.tick === race.total - 6) race.choice = 'Dernier tour'
  else if (!race.choice && race.tick % 15 === 0) race.choice = me.wear > 60 ? 'Usure des pneus' : 'Duel'
  if (me.out && race.choice) choose(s, 1)
}

function finish(s) {
  const race = s.race
  race.field.forEach((f, i) => {
    const rider = byId(s, f.id)
    f.award = f.out ? 0 : (points[race.kind][i] ?? 0)
    rider.points += f.award
    if (race.kind === 'GP') rider.finishes.push(f.out ? 99 : i + 1)
  })
  if (race.kind === 'Sprint') {
    s.phase = 'sprintResult'
    return
  }
  const pos = (id) => race.field.findIndex((f) => f.id === id)
  const mine = race.field[pos(s.id)]
  s.results.push({
    winner: race.field[0].id,
    place: mine.out ? null : pos(s.id) + 1,
    points: mine.award,
  })
  if (!mine.out || !race.field[pos(s.rival)].out) s.duel[Number(pos(s.id) > pos(s.rival))]++
  s.xp += mine.out ? 0 : 1
  s.phase = 'gpResult'
}

export function standings(s) {
  // Compare best GP finishes first, then the most recent result. Sprints only add points.
  return [...s.riders].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    const x = [...a.finishes].sort((a, b) => a - b),
      y = [...b.finishes].sort((a, b) => a - b)
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]
    for (let i = x.length - 1; i >= 0; i--)
      if (a.finishes[i] !== b.finishes[i]) return a.finishes[i] - b.finishes[i]
    return a.id - b.id
  })
}
export function train(s, i) {
  if (s.phase === 'garage' && s.xp >= 2 && player(s).skills[i] < 4) {
    s.xp -= 2
    player(s).skills[i]++
  }
}
export function next(s) {
  if (s.phase !== 'gpResult') return
  delete s.race
  delete s.q
  delete s.grid
  if (s.round + 1 < tracks.length) {
    s.round++
    s.phase = 'garage'
  } else {
    const ranking = standings(s)
    const place = ranking.indexOf(player(s)) + 1
    s.history.push({
      year: s.year,
      champion: ranking[0].name,
      place,
      points: player(s).points,
      results: s.results,
    })
    const offers = ranking.filter((r) => r.id !== s.id && r.team !== player(s).team)
    const index = Math.max(0, place - 1 - Number(s.duel[0] > s.duel[1]) * 4)
    s.offer = offers[Math.min(index, offers.length - 1)].id
    s.phase = 'season'
  }
}
export function newSeason(s, accept) {
  if (s.phase !== 'season') return
  const other = byId(s, s.offer)
  if (accept) [player(s).team, other.team] = [other.team, player(s).team]
  s.rival = s.offer
  s.duel = [0, 0]
  s.riders.forEach((r) => Object.assign(r, fresh()))
  s.year++
  s.results = []
  s.round = 0
  s.phase = 'garage'
}
