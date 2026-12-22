import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const files = [
  'index.html',
  'app.js',
  'game.css',
  'data.js',
  'engine.js',
  'art.js',
  'motion.js',
  'app.webmanifest',
  'arcade.woff2',
  'font-license.txt',
  'icon-192.png',
  'icon-512.png',
  'icon-180.png',
]
const hash = createHash('sha256')
mkdirSync('dist', { recursive: true })
for (const file of files) {
  const data = readFileSync('web/' + file)
  hash.update(data)
  writeFileSync('dist/' + file, data)
}
const sw = readFileSync('scripts/sw.js', 'utf8')
const revision = process.env.GITHUB_SHA || hash.update(sw).digest('hex')
if (!/^[a-f0-9]{40,64}$/.test(revision)) throw Error('Invalid revision')
writeFileSync('dist/version.json', JSON.stringify({ revision }))
writeFileSync(
  'dist/sw.js',
  sw
    .replace('__REV__', revision)
    .replace(/['"]__ASSETS__['"]/, JSON.stringify([...files, 'version.json'])),
)
console.log('Web build:', revision)
