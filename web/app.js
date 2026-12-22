import { entries, tracks, colors, styles } from './data.js'
import {
  career,
  player,
  byId,
  track,
  qualify,
  timedRun,
  startRace,
  choose,
  rollSector,
  pitStop,
  pitCost,
  canPit,
  weatherChoice,
  finishAfterRetirement,
  standings,
  train,
  next,
  newSeason,
  modes,
} from './engine.js'
import { paint } from './art.js'
import { fieldPositions, moveDots, presentTurn } from './motion.js'

const $ = (q) => document.querySelector(q)
const root = $('#game'),
  panel = $('#panel')
const bundled = document.documentElement.hasAttribute('data-bundled')
const esc = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const button = (act, label, cls = '') => `<button data-act="${act}" class="${cls}">${label}</button>`
// Preserve existing careers across the Roll & Race rename.
const key = (i) => 'apexdice.career.' + i
const slots = Array.from({ length: 6 }, (_, i) => {
  try {
    const data = JSON.parse(localStorage.getItem(key(i)))
    return !data || data.version === 1 ? data : false
  } catch {
    return false
  }
})
let s,
  slot,
  rolling = false,
  animation,
  effect = '',
  eventStart = 0,
  sound = false,
  audio,
  frame = 0
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pad = (n) => String(n).padStart(2, '0')
const me = () => player(s)
const name = (id) => esc(byId(s, id).name)
const pos = (id) => s.race.field.findIndex((f) => f.id === id) + 1
const raceMe = () => s.race.field[pos(s.id) - 1]
const dice = (n) =>
  `<span class="die" aria-label="Dé ${n}">${Array.from({ length: 9 }, (_, i) => '<i class="' + ([[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n].includes(i) ? 'pip' : '') + '"></i>').join('')}</span>`
const canvas = () =>
  '<canvas width="256" height="160" aria-label="Moto de course en pixel art"></canvas>'
function beep(freq = 520) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  const tone = audio.createOscillator(),
    gain = audio.createGain()
  tone.type = 'square'
  tone.frequency.value = freq
  gain.gain.setValueAtTime(0.025, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.13)
}
function save() {
  slots[slot] = s
  try {
    localStorage.setItem(key(slot), JSON.stringify(s))
  } catch {
    $('#warning').textContent = 'Sauvegarde impossible. Stockage indisponible ou plein.'
  }
}
function dialog(title, content) {
  panel.innerHTML = `<header><h2>${title}</h2>${button('close', 'Fermer', 'small')}</header>${content}`
  panel.showModal()
  panel.scrollTop = 0
}

function home() {
  const saves = slots
    .map((data, i) => {
      if (data === null) return ''
      return `<div class="slot">${data ? button('load-' + i, `<b>#${data.id} ${esc(player(data).name)}</b><small>${data.year} · ${tracks[data.round].name} · ${player(data).points} pts</small>`, 'resume') : 'Fichier illisible'}${button('remove-' + i, 'Effacer', 'small')}</div>`
    })
    .join('')
  return `<div class="home split">
    <section class="poster">${canvas()}<div class="logo"><span>ROLL <i>&amp;</i></span><span>RACE</span></div><b class="year">★ 2026 ★</b></section>
    <section class="menu"><div class="stripe"></div>
    <div class="eyebrow">CHAMPIONNAT MOTO <strong> / SOLO</strong></div>
    <h1>En piste !</h1>
    ${slots.includes(null) ? button('create', '<span>Nouvelle carrière</span> ▶', 'primary go') : '<p>Six carrières enregistrées.</p>'}
    ${saves ? '<div class="eyebrow">REPRENDRE</div>' + saves : '<p>22 circuits · 22 pilotes · 1 titre</p>'}
    <div class="row">${button('help', 'Comment jouer ?', 'small')}${bundled ? '' : button('install', 'Télécharger', 'small')}</div>
    <small>Jeu indépendant · Sauvegardes sur cet appareil</small>
    </section></div>`
}
function create(existing = false) {
  return `<div class="split"><section class="poster">${canvas()}<div class="tag">N° <span id="num">01</span></div></section>
    <section class="menu"><div class="row">${button('home', '◀ Retour', 'small')}<span class="eyebrow">FICHIER ${pad(slot + 1)}</span></div>
    <h1>Ton pilote</h1>
    <div class="row">${button('custom', 'Créer', existing ? '' : 'active')}${button('existing', 'Grille 2026', existing ? 'active' : '')}</div>
    <form id="new">${
      existing
        ? `<label>Pilote<select name="entry">${entries.map(([id, n, t]) => `<option value="${id}">#${id} · ${n} / ${t}</option>`).join('')}</select></label>`
        : `<label>Nom du pilote<input name="rider" required maxlength="20" placeholder="Ton nom" autocomplete="off"></label>
    <label>Numéro<select name="number">${Array.from({ length: 99 }, (_, i) => i + 1)
      .filter((n) => !entries.some((e) => e[0] === n))
      .map((n) => '<option>' + n + '</option>')
      .join('')}</select></label>
    <fieldset><legend>Couleur de la moto</legend>${colors.map((c, i) => `<label><input type="radio" name="color" value="${i}" ${i ? '' : 'checked'} aria-label="Couleur ${i + 1}" style="--c:${c}"></label>`).join('')}</fieldset>`
    }
    <button class="primary">Commencer ▶</button></form></section></div>`
}
function preview() {
  const data = new FormData($('#new'))
  const id = Number(data.get('entry') || data.get('number'))
  $('#num').textContent = pad(id)
  animate(
    colors[
      data.has('entry') ? entries.findIndex((e) => e[0] === id) % colors.length : data.get('color')
    ],
  )
}
root.onchange = () => {
  if ($('#new')) preview()
}
root.onsubmit = (e) => {
  e.preventDefault()
  const data = new FormData(e.target)
  if (data.has('rider') && !data.get('rider').trim())
    return dialog('Nom requis', '<p>Choisis un nom pour ton pilote.</p>')
  s = career({
    id: Number(data.get('entry') || data.get('number')),
    name: data.get('rider'),
    color: Number(data.get('color')),
  })
  render()
}

function map() {
  const r = s.phase === 'race' ? s.race : null
  const path = 'M' + track(s).points + ' Z'
  const field = r ? r.field.filter((f) => !f.out) : []
  const markers = field
    .slice()
    .reverse()
    .sort((a, b) => Number(a.id === s.id) - Number(b.id === s.id))
    .map((f) => {
      const self = f.id === s.id
      return `<circle data-id="${f.id}" r="${self ? 6 : 3.3}" fill="${self ? '#ffde4f' : colors[byId(s, f.id).color]}" stroke="${self ? '#fff' : '#100f25'}" stroke-width="1.5"><title>P${pos(f.id)} · ${name(f.id)}</title></circle>`
    })
    .join('')
  const [x, y] = track(s).points.split(' ')[0].split(',')
  return `<svg viewBox="0 0 200 110" class="map" role="img" aria-label="Tracé schématique de ${track(s).name}">
    <path d="${path}" fill="none" stroke="#887dbc" stroke-linejoin="round" stroke-width="9"/>
    <path d="${path}" fill="none" stroke="#201c40" stroke-linejoin="round" stroke-width="5"/>
    <path d="M${x},${y}v-12h9v6h-9" stroke="#fff" fill="#fff"/>${markers}</svg>`
}
function placeDots() {
  if (s?.phase !== 'race') return
  const positions = fieldPositions(s.race)
  moveDots($('.map'), positions, positions)(1)
}
function top() {
  return `<header class="top">${button('home', '◀ Menu', 'small')}<b>${track(s).name} <em>${pad(s.round + 1)}/22</em></b>${button('sound', sound ? 'Son +' : 'Son −', 'small')}</header>`
}
function table(rows, limit = false) {
  const index = rows.findIndex((r) => r[0] === s.id)
  return (
    '<div class="table">' +
    rows
      .map(([id, val], i) => {
        if (
          limit &&
          i !== 0 &&
          (i < Math.max(1, Math.min(rows.length - 5, index - 2)) ||
            i > Math.min(rows.length - 1, Math.max(5, index + 2)))
        )
          return ''
        const r = byId(s, id)
        return `<div data-id="${id}" class="line ${id === s.id ? 'self' : ''}"><b>${pad(i + 1)}</b><i style="background:${colors[r.color]}"></i><span>${esc(r.name)}</span><strong>${val}</strong></div>`
      })
      .join('') +
    '</div>'
  )
}
function tower(limit) {
  return table(
    s.race.field.map((f) => [
      f.id,
      f.out
        ? 'ABD'
        : limit
          ? '+' + ((s.race.field[0].pace - f.pace) / 100).toFixed(2)
          : 'Dé ' + f.roll + ' · ' + f.event,
    ]),
    limit,
  )
}
function garage() {
  const r = me()
  return `<div class="split"><section class="venue"><div class="eyebrow">SAISON ${s.year} · ${track(s).country.toUpperCase()}</div>
    <h1>${track(s).name}</h1>${map()}<span class="chip">Atout · ${styles[track(s).style]}</span></section>
    <section class="menu"><div class="eyebrow">#${r.id} · ${r.team} · ${r.points} PTS</div><h2>${esc(r.name)}</h2>
    <div class="rival">Rival · ${name(s.rival)} <strong>${s.duel.join(' – ')}</strong></div>
    ${button('qualify', 'Qualifications ▶', 'primary')}
    <div class="row">${button('rank', 'Classement')}${button('calendar', 'Calendrier')}</div>
    <div class="row">${button('train', 'Entraînement · ' + s.xp + ' XP')}${button('history', 'Palmarès')}</div>
    </section></div>`
}
function decisions(action, selected = -1) {
  return `<div class="modes">${modes.map((m, i) => button(action + '-' + i, m + '<small>' + ['Risque faible', 'Régulier', 'Risque fort'][i] + '</small>', selected === i ? 'active' : '')).join('')}</div>`
}
function rollButton() {
  return button('roll', '<span>Lancer le dé</span>', 'primary throw')
}
function qualifying() {
  const q = s.q
  return `<div class="split"><section class="venue">${map()}<span class="chip">${track(s).country}</span></section>
  <section class="menu"><div class="eyebrow">QUALIFICATIONS · ESSAI ${q.attempt + 1}/2</div>
  <h1>${s.phase}</h1><p>${s.phase === 'Q1' ? 'Termine dans les deux premiers pour rejoindre la Q2.' : 'Vise la pole parmi les douze meilleurs.'} Ton meilleur chrono compte pour les deux courses.</p>
  ${q.last ? `<div class="row">${dice(q.last.roll)}<b>Dernier essai · ${(q.last.time / 1000).toFixed(3)} s</b></div>` : ''}
  ${q.attempt ? '<strong>Position provisoire · P' + q.place + '</strong>' : ''}
  <p>Choisis ton rythme, puis lance le dé.</p>${decisions('pace', q.mode ?? 1)}${rollButton()}</section></div>`
}
function classification() {
  const grid = s.phase === 'grid'
  const rows = grid
    ? s.grid.map((id) => [id, '#' + id])
    : s.race.field.map((f) => [f.id, f.out ? 'ABD' : '+' + f.award + ' pts'])
  const i = rows.findIndex((r) => r[0] === s.id)
  const title = grid
    ? 'Grille de départ'
    : s.race.kind === 'Sprint'
      ? 'Sprint terminé'
      : 'Grand Prix terminé'
  const action = grid
    ? 'Lancer le Sprint'
    : s.phase === 'sprintResult'
      ? 'Lancer le GP'
      : s.round === 21
        ? 'Fin de saison'
        : 'GP suivant'
  return `<div class="split results"><section class="menu"><div class="eyebrow">${title}</div>
    <h1>${rows[i][1] === 'ABD' ? 'Abandon' : 'P' + (i + 1)} <em>${rows[i][1]}</em></h1>
    ${grid ? '<p>Dernier dé · ' + s.q.last.roll + ' / 6<br>Même grille pour le Sprint et le Grand Prix.</p>' : '<div class="stripe"></div><div class="feed">' + dice(raceMe().roll) + '<strong>' + esc(raceMe().event) + '</strong></div><p>Vainqueur · ' + name(rows[0][0]) + '</p>'}
    ${button('continue', action + ' ▶', 'primary')}${button('rank', 'Championnat')}</section>
    <section>${table(rows)}</section></div>`
}
const pitTime = (pitCost / 100).toFixed(2).replace('.', ',') + ' s'
function race() {
  const r = s.race,
    f = raceMe()
  const weather = weatherChoice(r)
  const tyre = f.wet ? 'pluie' : 'slicks'
  const rival = r.field[pos(s.id) - 2]
  const hint = {
    Départ: 'Choisis ton rythme, puis lance le dé.',
    Duel: rival
      ? 'Devant · ' + name(rival.id) + ' à ' + ((rival.pace - f.pace) / 100).toFixed(2) + ' s'
      : 'En tête · Défends ta place !',
    'Dernier tour': 'Dernier tour · Tente le tout pour le tout !',
    'Usure des pneus': 'Dès 78 % d’usure, tu perds du temps.',
  }
  const pit = canPit(s)
    ? button('pit', 'Stands', 'small pit')
    : '<button disabled class="small pit">Stands</button>'
  const actions = f.out
    ? button('finish', 'Voir l’arrivée ▶', 'primary')
    : weather
      ? `<div class="decision"><b>${r.choice}</b><p>Piste ${r.wet ? 'mouillée' : 'sèche'} · Pneus ${tyre}</p>
    <div class="row">${button('stay', 'Rester en piste')}${button('pit', 'Stands · ' + pitTime, 'active')}</div></div>`
      : `<p class="hint">${hint[r.choice] ?? 'Secteur ' + ((r.tick % 6) + 1) + '/6 · Pneus ' + tyre}</p>
    ${decisions('pace', r.mode)}
    <div class="rollbar">${rollButton()}${pit}</div>`
  return `<div class="race"><div class="row stats"><strong>${r.kind} · TOUR ${Math.min(r.total / 6, 1 + Math.floor(r.tick / 6))}/${r.total / 6}</strong><b>${f.out ? 'ABD' : 'P' + pos(s.id)} / ${s.riders.length}</b><span>${r.wet ? 'Pluie' : 'Sec'} · ${Math.round(f.wear)} % usés</span></div>
    <div class="racebody"><section class="monitor"><div>${tower(true)}</div><div>${map()}<small>● Toi en jaune</small></div></section>
    <section class="action"><div class="strip">${canvas()}</div>
    <div class="feed" aria-live="polite">${f.roll ? dice(f.roll) : '🔴'} <strong>${esc(r.news)}</strong></div>
    ${actions}
    <div class="row control">${button('rank', 'Points', 'small')}${button('field', 'Grille', 'small')}</div></section></div></div>`
}
function season() {
  const h = s.history.at(-1)
  return `<div class="menu"><div class="eyebrow">SAISON ${s.year} · P${h.place} · ${h.points} PTS</div><h1>${h.place === 1 ? 'Titre mondial !' : 'Fin de saison'}</h1>
  <p>Champion · ${esc(h.champion)}</p>${button('rank', 'Classement final')}
  <p>${byId(s, s.offer).team} propose un échange de guidon avec ${name(s.offer)}, ton rival de ${s.year + 1}.</p>
  ${button('season-1', 'Accepter le contrat', 'primary')}${button('season-0', 'Rester chez ' + me().team)}</div>`
}
// The bike keeps riding while the field waits for the next manual throw.
const sectorDuration = 1350
const pitDuration = 1100
function animate(color) {
  clearInterval(animation)
  const screen = $('canvas')
  if (!screen) return
  const draw = () => {
    const progress = Math.min(
      1,
      (performance.now() - eventStart) / (effect === 'pit' ? pitDuration : sectorDuration),
    )
    if (progress >= 1 || reduced.matches) effect = ''
    paint(screen, color, frame++, s?.race?.wet, effect, progress)
  }
  draw()
  if (!reduced.matches)
    animation = setInterval(() => {
      if (!document.hidden) draw()
    }, 60)
}
function readyForInput() {
  rolling = false
  root.inert = false
  effect = ''
  render()
  $('[data-act="roll"]')?.focus({ preventScroll: true })
}
function showTurn(before, kind, label) {
  if (reduced.matches) return readyForInput()
  // Persist the resolved turn before drawing so a reload cannot replay a roll.
  save()
  rolling = true
  root.inert = true
  effect = kind
  eventStart = performance.now()
  const screen = $('.race')
  const hint = screen.querySelector('.hint')
  if (hint)
    hint.textContent =
      kind === 'pit'
        ? 'Changement de pneus · ' + pitTime
        : 'Secteur ' + (((s.race.tick - 1) % 6) + 1) + '/6 · ' + modes[s.race.mode]
  const row = screen.querySelector('.feed')
  const result = kind === 'pit' ? '<span aria-hidden="true">⚙</span>' : dice(raceMe().roll)
  row.innerHTML = result + '<strong>' + esc(s.race.news) + '</strong>'
  presentTurn({
    screen,
    before,
    after: fieldPositions(s.race),
    tower: tower(true),
    playerId: s.id,
    label,
    duration: kind === 'pit' ? pitDuration : sectorDuration,
    reduced,
    done: readyForInput,
  })
}
function throwDie() {
  if (rolling || !['Q1', 'Q2', 'race'].includes(s.phase)) return
  const racing = s.phase === 'race'
  if (racing && (weatherChoice(s.race) || raceMe().out)) return
  rolling = true
  root.inert = true
  const btn = $('[data-act="roll"]')
  btn.innerHTML = '<span class="cube">' + [1, 6, 2, 5, 3, 4].map(dice).join('') + '</span>'
  btn.setAttribute('aria-label', 'Lancer en cours')
  const reveal = () => {
    if (racing) {
      const before = fieldPositions(s.race)
      rollSector(s)
      const f = raceMe()
      beep(190 + f.roll * 70)
      return showTurn(
        before,
        f.roll === 1
          ? 'slide'
          : s.race.delta > 0
            ? 'pass'
            : s.race.delta < 0
              ? 'lost'
              : f.roll >= 4
                ? 'boost'
                : 'bank',
        s.race.tick === s.race.total ? 'Arrivée' : 'En course…',
      )
    }
    timedRun(s, s.q.mode ?? 1)
    beep(190 + s.q.last.roll * 70)
    readyForInput()
  }
  if (reduced.matches) reveal()
  else setTimeout(reveal, 540)
}
function render() {
  clearInterval(animation)
  if (s) save()
  const view = {
    garage,
    Q1: qualifying,
    Q2: qualifying,
    grid: classification,
    sprintResult: classification,
    gpResult: classification,
    race,
    season,
  }
  root.innerHTML = s ? top() + view[s.phase]() : home()
  placeDots()
  animate(colors[s ? me().color : 0])
}
function creation(existing) {
  clearInterval(animation)
  root.innerHTML = create(existing)
  preview()
}
reduced.addEventListener('change', () => {
  if (!rolling) $('#new') ? preview() : render()
})
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-act]')
  if (!target || rolling) return
  const [a, v] = target.dataset.act.split('-'),
    i = Number(v)
  beep()
  if (a === 'close') return panel.close()
  if (a === 'create') {
    slot = slots.indexOf(null)
    return creation(false)
  }
  if (a === 'custom' || a === 'existing') return creation(a === 'existing')
  if (a === 'remove')
    return dialog(
      'Effacer ce fichier ?',
      `<p>La carrière ${pad(i + 1)} sera perdue définitivement.</p>${button('delete-' + i, 'Effacer définitivement')}`,
    )
  if (a === 'delete') {
    localStorage.removeItem(key(i))
    slots[i] = null
    panel.close()
  }
  if (a === 'home') {
    s = null
    effect = ''
  }
  if (a === 'load') {
    slot = i
    s = slots[i]
    effect = ''
  }
  if (a === 'sound') {
    sound = !sound
    if (sound) beep()
  }
  if (a === 'help')
    return dialog(
      'Comment jouer ?',
      `<p>Choisis ton pilote ou crée la 23ᵉ place. Les essais désignent dix qualifiés directs en Q2. Deux tours rapides par séance, puis Sprint et Grand Prix.</p>
    <p>Choisis ton rythme, puis touche « Lancer le dé ». Chaque lancer fait avancer tous les pilotes d’un secteur. Tu peux changer de rythme avant chaque lancer. Un 1 fait perdre du temps, un 6 donne une accélération. Attaquer augmente les écarts et use les pneus. À partir de 78 % d’usure, tu ralentis. Un 1 en attaque peut très rarement provoquer un abandon.</p>
    <p>Après le premier secteur, touche « Stands » pour monter des pneus neufs adaptés à la météo. Tu perds ${pitTime}. « Grille » montre tous les dés. Le premier marque 12 points au Sprint et 25 en GP. Bats ton rival le dimanche pour améliorer ton offre de contrat.</p>
    <p>Chaque GP terminé rapporte 1 XP. Dépense 2 XP pour améliorer un atout. La sauvegarde est automatique et locale.</p>`,
    )
  if (a === 'install')
    return dialog(
      'Télécharger',
      `<p><a href="https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk">Android · Télécharger l’APK signé</a></p>
      <p><a href="https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race-unsigned.ipa">iPhone · Télécharger l’IPA non signé</a></p>
      <p>L’IPA nécessite une signature et un profil Apple avant installation. Pour jouer tout de suite sur iPhone, utilise Safari puis Partager et Sur l’écran d’accueil.</p>
      <p>Les sauvegardes du navigateur et des applications sont séparées.</p>`,
    )
  if (a === 'qualify') qualify(s)
  if (a === 'pace') {
    const session = s.phase === 'race' ? s.race : s.q
    session.mode = i
    save()
    for (const b of document.querySelectorAll('.modes button')) {
      b.classList.toggle('active', b === target)
      b.setAttribute('aria-pressed', String(b === target))
    }
    return
  }
  if (a === 'roll') return throwDie()
  if (a === 'continue') {
    effect = ''
    if (s.phase === 'gpResult') next(s)
    else startRace(s)
  }
  if (a === 'finish') finishAfterRetirement(s)
  if (a === 'stay') {
    const before = fieldPositions(s.race)
    choose(s, 0)
    return showTurn(before, 'bank', 'En piste')
  }
  if (a === 'pit' && canPit(s))
    return dialog(
      'Arrêt aux stands',
      `<p>Pneus ${raceMe().wet ? 'pluie' : 'slicks'} · ${Math.round(raceMe().wear)} % d’usure.</p>
    <p>Monte des pneus ${s.race.wet ? 'pluie' : 'slicks'} neufs. L’arrêt coûte ${pitTime} et peut te faire perdre des places. Tu gardes ton lancer.</p>
    ${button('service', 'Confirmer · ' + pitTime, 'primary')}`,
    )
  if (a === 'service') {
    panel.close()
    const before = fieldPositions(s.race)
    if (pitStop(s)) return showTurn(before, 'pit', 'Aux stands')
  }
  if (a === 'field')
    return dialog(
      'Tous les pilotes',
      tower(false) +
        s.race.log
          .map(
            (l) =>
              '<p>Secteur ' + l.tick + (l.roll ? ' · Dé ' + l.roll : '') + ' · ' + esc(l.text) + '</p>',
          )
          .join(''),
    )
  if (a === 'rank')
    return dialog('Championnat ' + s.year, table(standings(s).map((r) => [r.id, r.points + ' pts'])))
  if (a === 'calendar')
    return dialog(
      'Calendrier',
      tracks
        .map(
          (t, i) =>
            `<p>${pad(i + 1)} · ${t.name} ${s.results[i] ? '· ' + (s.results[i].place ? 'P' + s.results[i].place : 'ABD') : s.round === i ? '◀' : ''}</p>`,
        )
        .join(''),
    )
  if (a === 'history')
    return dialog(
      'Palmarès',
      s.history
        .map((h) => `<p>${h.year} · P${h.place} · ${h.points} pts<br>Champion · ${esc(h.champion)}</p>`)
        .join('') || '<p>Termine ta première saison pour voir ton palmarès.</p>',
    )
  if (a === 'train')
    return dialog(
      'Entraînement',
      `<p>${s.xp} XP disponibles. 2 XP par niveau. Chaque atout améliore ton rythme sur les circuits associés.</p>` +
        styles
          .map((st, j) =>
            button(
              'skill-' + j,
              st + ' · ' + me().skills[j] + '/4' + (s.xp >= 2 && me().skills[j] < 4 ? ' +' : ''),
            ),
          )
          .join(''),
    )
  if (a === 'skill') {
    train(s, i)
    panel.close()
  }
  render()
  if (!['service', 'stay', 'sound'].includes(a)) window.scrollTo(0, 0)
})
render()
if (
  !bundled &&
  'serviceWorker' in navigator &&
  (location.hostname !== '127.0.0.1' || location.pathname.startsWith('/MotoGP/'))
) {
  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      const notice = () => {
        $('#warning').textContent =
          'Mise à jour prête. Ferme toutes les fenêtres du jeu puis relance-le.'
      }
      if (registration.waiting) notice()
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) notice()
        })
      })
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) registration.update().catch(() => {})
      })
    })
    .catch(() => {
      $('#warning').textContent = 'Mode hors ligne indisponible.'
    })
}
