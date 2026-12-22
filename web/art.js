// Original pixel sprites, drawn on an integer grid. No network assets.
const ink = '#100e29',
  white = '#fff3d4',
  gold = '#ffcf49'
function tools(c) {
  function box(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function disk(x, y, r, color) {
    for (let i = -r; i <= r; i++) {
      const n = Math.floor(Math.sqrt(r * r - i * i))
      box(x - n, y + i, n * 2 + 1, 1, color)
    }
  }
  function path(color, ...p) {
    const ys = p.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const xs = []
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length
        if (p[i + 1] > y !== p[j + 1] > y)
          xs.push(Math.round(p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1])))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) box(xs[i], y, xs[i + 1] - xs[i], 1, color)
    }
  }
  return { box, disk, path }
}

function bike(c, color, frame) {
  const { box, disk, path } = tools(c)
  const steel = '#8889b5',
    shade = '#432756',
    light = '#ffc6ad'
  box(6, 87, 136, 3, ink)
  for (const x of [30, 119]) {
    disk(x, 68, 20, ink)
    disk(x, 68, 16, '#433967')
    disk(x, 68, 14, color)
    disk(x, 68, 12, ink)
    for (let i = 0; i < 6; i++)
      for (let r = 1; r < 13; r++)
        box(
          x + Math.cos(i * 1.047 + frame * 0.28) * r - 1,
          68 + Math.sin(i * 1.047 + frame * 0.28) * r - 1,
          3,
          3,
          '#635a8d',
        )
    disk(x, 68, 8, steel)
    disk(x, 68, 6, shade)
    disk(x, 68, 3, gold)
    box(x - 6, 50, 12, 1, steel)
    box(x - 9, 51, 4, 1, steel)
  }
  path(
    ink,
    0,
    29,
    39,
    35,
    59,
    42,
    76,
    27,
    105,
    24,
    122,
    31,
    129,
    46,
    99,
    51,
    85,
    80,
    54,
    79,
    37,
    48,
    8,
    42,
  )
  path(color, 4, 31, 39, 37, 57, 46, 41, 49, 10, 40)
  path(white, 6, 31, 38, 37, 29, 39, 8, 35)
  path(shade, 13, 39, 42, 43, 50, 49, 38, 46)
  path(steel, 30, 66, 69, 55, 72, 65, 28, 71)
  path(ink, 34, 67, 65, 60, 55, 65)
  path(ink, 10, 52, 54, 63, 59, 73, 16, 63)
  path(steel, 13, 54, 51, 64, 54, 70, 19, 62)
  path(white, 15, 54, 45, 62, 18, 57)
  path(gold, 102, 37, 107, 35, 121, 68, 117, 69)
  path(shade, 100, 38, 103, 39, 117, 68, 114, 68)
  path(color, 101, 56, 109, 48, 126, 47, 135, 54, 117, 50)
  path(color, 57, 43, 78, 28, 94, 29, 105, 46, 84, 78, 59, 76)
  path('#9a2c54', 58, 65, 93, 55, 84, 77, 59, 76)
  path(white, 61, 72, 93, 54, 100, 48, 88, 67, 82, 73)
  path(ink, 74, 60, 80, 50, 101, 45, 94, 51)
  path(ink, 72, 74, 87, 68, 83, 75)
  path('#554479', 100, 24, 109, 17, 125, 32, 104, 35)
  path('#76f5ec', 108, 18, 121, 30, 114, 27)
  path(color, 91, 36, 108, 27, 123, 32, 127, 44, 99, 47, 87, 56)
  path(white, 109, 32, 121, 33, 125, 39, 109, 37)
  path(ink, 104, 40, 126, 39, 125, 42, 114, 44)
  path(
    ink,
    57,
    39,
    48,
    32,
    42,
    28,
    43,
    19,
    55,
    15,
    68,
    5,
    85,
    4,
    98,
    17,
    88,
    35,
    103,
    35,
    104,
    42,
    80,
    46,
    72,
    41,
    61,
    47,
    73,
    54,
    61,
    65,
    46,
    61,
    49,
    54,
    55,
    53,
    43,
    43,
    43,
    35,
  )
  path(color, 45, 25, 57, 18, 68, 8, 83, 7, 85, 15, 65, 26, 54, 35)
  path(white, 47, 23, 59, 17, 68, 8, 77, 7, 65, 16, 56, 22)
  path(shade, 48, 30, 69, 23, 78, 16, 84, 28, 69, 32, 60, 41)
  path(color, 44, 32, 54, 36, 68, 53, 58, 56, 45, 43)
  path(white, 45, 35, 53, 39, 61, 51, 49, 42)
  path(steel, 52, 58, 66, 54, 60, 62, 47, 60)
  path(color, 76, 17, 86, 24, 78, 35, 92, 37, 89, 43, 71, 40, 68, 34)
  path(white, 75, 20, 79, 23, 73, 35, 84, 39, 72, 37, 71, 32)
  box(94, 37, 7, 3, steel)
  // Helmet, visor and specular highlights
  disk(92, 13, 14, ink)
  disk(92, 13, 12, color)
  path(white, 81, 12, 84, 5, 93, 1, 100, 5, 90, 6, 86, 13)
  path(ink, 89, 11, 104, 8, 108, 17, 97, 23, 91, 18)
  path('#25b4d7', 92, 12, 104, 10, 105, 16, 98, 20)
  path('#95ffff', 93, 12, 101, 11, 97, 16)
  box(86, 15, 3, 3, ink)
  box(96, 23, 7, 1, light)
}

function palm(c, x, y, h) {
  const { box, path } = tools(c)
  for (let i = 0; i < h; i++) box(x + (i / h) ** 2 * 5, y + i, 3, 1, ink)
  for (const d of [-1, 1]) {
    path(ink, x, y, x + 12 * d, y - 7, x + 21 * d, y - 4, x + 10 * d, y - 3, x, y + 2)
    path(ink, x, y, x + 13 * d, y + 1, x + 18 * d, y + 10, x + 8 * d, y + 4, x, y + 2)
    path(ink, x, y, x + 3 * d, y - 10, x + 10 * d, y - 14, x + 6 * d, y - 5, x, y + 2)
  }
}

export function paint(canvas, color, frame = 0, wet = false, effect = '', progress = 0) {
  const c = canvas.getContext('2d')
  const { box, path, disk } = tools(c)
  const w = 256
  const sky = wet
    ? ['#29234d', '#454675', '#676793', '#9596b0']
    : ['#432584', '#9b388e', '#eb527c', '#ff9260']
  sky.forEach((v, i) => box(0, i * 21, w, 21, v))
  for (let i = 0; i < 55; i++) box((17 + i * 73) % 256, (i * 29) % 40, 1, 1, '#ffb3da')
  disk(189, 55, 37, wet ? '#b4cbe0' : '#ffdc75')
  for (let i = 0; i < 7; i++) box(150, 51 + i * 5, 78, 1 + Math.floor(i / 3), sky[2])
  for (let i = 0; i < 13; i++) {
    const x = ((i * 89 + 360 - (frame % 320)) % 320) - 38,
      y = 18 + ((i * 19) % 49)
    box(x, y, 17 + ((i * 13) % 36), 2, sky[3])
    box(x + 9, y - 2, 12, 2, sky[3])
  }
  for (let j = 0; j < 2; j++)
    for (let x = 0; x < w; x++) {
      const y =
        69 +
        10 * j +
        Math.round(
          6 * Math.sin(x * 0.063 + j * 4 + frame * 0.013) +
            4 * Math.cos(x * 0.17 + j) +
            2 * Math.sin(x * 0.094),
        )
      box(x, y, 1, 96 - y, j ? '#332458' : '#7a3778')
    }
  for (let i = 0; i < 65; i++) {
    const x = (i * 47 + 512 - (frame % 256) * 2) % 256,
      y = 88 - ((i * 7) % 11)
    box(x, y, 7, 94 - y, '#241940')
    box(x + 2, y + 2, 2, 1, '#fc9680')
  }
  for (const [x, y] of [
    [22, 59],
    [43, 73],
    [244, 45],
    [230, 70],
  ])
    palm(c, (x + 320 - ((frame * 2) % 320)) % 320, y, 96 - y)
  box(0, 94, w, 66, '#302548')
  box(0, 94, w, 4, '#aaa0bb')
  box(0, 95, w, 2, '#645483')
  for (let i = 0; i < 16; i++)
    box((i * 16 + 256 - ((frame * 6) % 256)) % 256, 99, 12, 3, i % 2 ? white : '#fc5362')
  for (let i = 0; i < 41; i++)
    box(
      ((i * 63 + 320 - ((frame * 12) % 320)) % 320) - 25,
      105 + ((i * 17) % 54),
      8 + (i % 6) * 5,
      1,
      i % 3 ? '#47355e' : '#62507b',
    )
  box(0, 144, w, 2, '#cb91ac')
  for (let i = 0; i < 10; i++)
    box(((i * 32 + 320 - ((frame * 16) % 320)) % 320) - 32, 146, 23, 4, '#f1bdac')
  const pulse = Math.sin(progress * Math.PI)
  const passing = effect === 'pass' || effect === 'lost'
  const boost = effect === 'pass' || effect === 'boost'
  if (passing) {
    // The rival rides in the far lane and crosses the player in the direction of the pass.
    const t = effect === 'pass' ? 1 - progress : progress
    c.save()
    c.translate(Math.round(-110 + 380 * t), 54)
    c.scale(0.72, 0.72)
    bike(c, color === '#33e7d4' ? '#ff4a60' : '#33e7d4', frame)
    c.restore()
  }
  if (effect === 'pit') {
    const x = Math.round(260 - 365 * progress)
    box(x, 42, 110, 66, ink)
    box(x + 3, 45, 104, 12, gold)
    for (let i = 0; i < 5; i++) box(x + 5 + i * 21, 60, 16, 45, '#655486')
    box(x, 105, 110, 3, white)
  }
  const shift = boost
    ? 22
    : effect === 'pit'
      ? -48
      : effect === 'slide'
        ? -18
        : effect === 'lost'
          ? -14
          : 0
  c.save()
  c.translate(
    60 + Math.round(shift * pulse),
    49 + (frame % 2) + Math.round((passing ? 6 : effect === 'bank' ? 4 : 0) * pulse),
  )
  if (effect === 'slide') {
    c.translate(119, 87)
    c.rotate(0.075 * pulse)
    c.translate(-119, -87)
    for (let i = 0; i < 9; i++)
      disk(14 - i * 8 + (frame % 4), 84 - i * 2, Math.floor((2 + i) * pulse), '#c3b9cf')
    for (let i = 0; i < 6; i++) box(22 - i * 6, 88 - ((frame * i) % 7), 4, 1, gold)
  }
  if (boost)
    for (let i = 0; i < 8; i++)
      box(-20 - ((frame * 6 + i * 7) % 60), 35 + i * 6, 12 + Math.round(25 * pulse), 1, gold)
  bike(c, color, frame)
  c.restore()
  if (effect === 'pit') {
    for (const x of [90, 179]) {
      const y = Math.round(117 - 18 * pulse)
      disk(x, y, 13, ink)
      disk(x, y, 10, '#33e7d4')
      box(x - 6, y - 2, 12, 4, ink)
      box(x - 2, y - 6, 4, 12, ink)
    }
  }
  if (wet)
    for (let i = 0; i < 90; i++) {
      const x = (i * 63 + 256 - ((frame * 8) % 256)) % 256,
        y = (i * 41 + frame * 8) % 160
      path('#a6d9fc', x, y, x + 1, y, x - 3, y + 6, x - 4, y + 6)
    }
}
