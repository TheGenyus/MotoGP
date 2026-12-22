import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// Produce a single offline document with no module imports, server or service worker.
const js = await build({
  entryPoints: ['web/app.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: ['chrome100', 'safari16'],
  minify: true,
  legalComments: 'none',
})
const source = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const font = readFileSync('web/arcade.woff2').toString('base64')
const css = source('web/game.css').replace('./arcade.woff2', 'data:font/woff2;base64,' + font)
const page = source('web/index.html')
  .replace('<html lang="fr">', '<html lang="fr" data-bundled>')
  .replace(/    <link .*\n/g, '')
  .replace(
    '</head>',
    () => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:">
    <style>${css}</style></head>`,
  )
  .replace(
    '<script type="module" src="./app.js"></script>',
    () => '<script>' + js.outputFiles[0].text + '</script>',
  )
if (
  !page.includes('data-bundled') ||
  !page.includes('<script>') ||
  /<script[^>]+src=|<link /.test(page)
) {
  throw Error('The mobile game must be self-contained')
}
mkdirSync('.work/mobile', { recursive: true })
writeFileSync('.work/mobile/index.html', page)
writeFileSync('.work/mobile/font-license.txt', source('web/font-license.txt'))
