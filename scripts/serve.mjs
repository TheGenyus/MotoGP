import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}

export function serve(folder) {
  return createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    const file = path.endsWith('/') ? 'index.html' : path.slice(1).replace(/^MotoGP\//, '')
    try {
      if (!/^[\w.-]+$/.test(file) || !types[extname(file)]) throw Error()
      const bytes = await readFile(resolve(folder, file))
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' })
      res.end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  })
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT || 4173)
  serve('web').listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
}
