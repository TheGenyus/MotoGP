import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import jsQR from 'jsqr'
import test from 'node:test'
import assert from 'node:assert/strict'

test('QR decodes to the stable HTTPS address', () => {
  const { data, width, height } = PNG.sync.read(readFileSync('docs/installer.png'))
  assert.equal(jsQR(data, width, height).data, 'https://thegenyus.github.io/MotoGP/')
})
test('Android QR points directly to the latest signed APK', () => {
  const { data, width, height } = PNG.sync.read(readFileSync('docs/android.png'))
  assert.equal(
    jsQR(data, width, height).data,
    'https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk',
  )
})
test('install icons are correct and scope is relative to the project', () => {
  const manifest = JSON.parse(readFileSync('web/app.webmanifest', 'utf8'))
  assert.equal(manifest.scope, './')
  assert.equal(manifest.start_url, './')
  for (const icon of manifest.icons) {
    const img = PNG.sync.read(readFileSync('web/' + icon.src))
    assert.equal(icon.sizes, img.width + 'x' + img.height)
  }
})
