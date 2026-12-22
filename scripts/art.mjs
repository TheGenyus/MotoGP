import { mkdirSync, writeFileSync } from 'node:fs'
import QRCode from 'qrcode'
import { PNG } from 'pngjs'

mkdirSync('docs', { recursive: true })
mkdirSync('web', { recursive: true })
await QRCode.toFile('docs/installer.png', 'https://thegenyus.github.io/MotoGP/', {
  errorCorrectionLevel: 'Q',
  margin: 4,
  scale: 16,
})
await QRCode.toFile(
  'docs/android.png',
  'https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk',
  {
    errorCorrectionLevel: 'Q',
    margin: 4,
    scale: 12,
  },
)

// Slanted starting lights against a race-red tile.
for (const size of [180, 192, 512]) {
  const img = new PNG({ width: size, height: size })
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = y / size,
        u = x / size + (v - 0.5) * 0.36
      const stripe = [0.205, 0.425, 0.645].findIndex(
        (a, i) => u >= a && u < a + 0.15 && v >= 0.38 - i * 0.05 && v < 0.72 - i * 0.05,
      )
      const rgb = stripe < 0 ? [237, 48, 38] : stripe === 0 ? [23, 23, 26] : [255, 249, 230]
      img.data.set([...rgb, 255], (y * size + x) * 4)
    }
  writeFileSync('web/icon-' + size + '.png', PNG.sync.write(img))
}
