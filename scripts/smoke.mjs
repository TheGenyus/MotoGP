import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { serve } from './serve.mjs'

mkdirSync('.work', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const server = serve('dist').listen(0, '127.0.0.1')
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const url = 'http://127.0.0.1:' + server.address().port + '/MotoGP/'
  const click = (a) => page.locator('[data-act="' + a + '"]').click()
  const shot = async (n) => {
    await page.evaluate(() => document.fonts.ready)
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'horizontal overflow ' + n,
    )
    await page.screenshot({ path: '.work/' + n + '.png', fullPage: true })
  }
  await page.goto(url)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await shot('home')
  await click('create')
  await page.fill('input[name=rider]', 'Axel <33>')
  await page.locator('input[value="1"]').check()
  await shot('pilot')
  await page.locator('form button').click()
  await shot('garage')
  await click('qualify')
  await shot('qualify')
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('apexdice.career.0')))
  const throwOnce = async () => {
    await click('roll')
    await page.waitForFunction(() => !document.querySelector('#game').inert)
  }
  assert.ok((await page.title()).includes('Roll & Race'))
  for (let i = 0; i < 4 && (await page.locator('[data-act="roll"]').count()); i++) {
    await click('pace-1')
    await throwOnce()
  }
  await click('continue')
  await shot('race')
  await page.setViewportSize({ width: 740, height: 360 })
  await shot('landscape')
  const frame = () => page.locator('canvas').evaluate((c) => c.toDataURL())
  const start = await frame()
  await page.waitForTimeout(300)
  assert.notEqual(await frame(), start, 'rider animation stopped at the start')
  await click('pace-0')
  const marker = () =>
    page
      .locator('.map circle[data-id="1"]')
      .evaluate((dot) => [dot.getAttribute('cx'), dot.getAttribute('cy')])
  const gridPosition = await marker()
  await page.waitForTimeout(3350)
  assert.equal((await state()).race.tick, 0)
  assert.deepEqual(await marker(), gridPosition)
  await click('roll')
  await page.locator('.cube').waitFor()
  await page.evaluate(() => document.querySelector('[data-act="roll"]').click())
  await page.waitForTimeout(170)
  await page.screenshot({ path: '.work/dice.png' })
  await page.waitForSelector('.race[data-motion="running"]')
  await page.waitForTimeout(400)
  const midSector = await marker()
  assert.notDeepEqual(midSector, gridPosition)
  assert.ok(await page.locator('#game').evaluate((el) => el.inert))
  await page.evaluate(() => document.querySelector('[data-act="roll"]').click())
  await shot('in-motion')
  await page.waitForFunction(() => !document.querySelector('#game').inert)
  const settled = await marker()
  assert.notDeepEqual(settled, midSector)
  await page.waitForTimeout(300)
  assert.deepEqual(await marker(), settled)
  assert.equal((await state()).race.tick, 1)
  await click('pit')
  await click('close')
  const before = await state()
  const mine = (s) => s.race.field.find((f) => f.id === s.id)
  await click('pit')
  await click('service')
  await page.waitForTimeout(440)
  await shot('stop')
  await page.waitForFunction(() => !document.querySelector('#game').inert)
  const saved = await state()
  assert.equal(saved.race.tick, 1)
  assert.equal(mine(saved).wear, 0)
  assert.equal(mine(saved).pace, mine(before).pace - 95)
  await click('field')
  await page.waitForTimeout(400)
  assert.deepEqual(await state(), saved)
  await click('close')
  await page.context().setOffline(true)
  await page.reload()
  await click('load-0')
  assert.deepEqual(await state(), saved)
  await page.context().setOffline(false)
  await click('home')
  await click('create')
  await click('existing')
  await page.selectOption('select', '20')
  await page.locator('form button').click()
  await click('home')
  assert.equal(await page.locator('.resume').count(), 2)
  await click('load-0')
  assert.equal((await state()).riders.length, 23)
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('small')
  // Reduced motion removes the animation delay. Every sector still needs a click.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (let race = 0; race < 2; race++) {
    await page.evaluate(() => {
      for (let n = 0; n < 200; n++) {
        const action = document.querySelector('[data-act="stay"],[data-act="finish"],[data-act="roll"]')
        if (!action) break
        action.click()
      }
    })
    assert.equal((await state()).phase, race === 0 ? 'sprintResult' : 'gpResult')
    await click('continue')
  }
  assert.equal((await state()).round, 1)
  assert.equal((await state()).phase, 'garage')
  await click('rank')
  assert.equal(await page.locator('#panel .line').count(), 23)
  await click('close')
  assert.deepEqual(errors, [])
  console.log(
    'Phone layouts, sector motion, double taps, pit stop, offline reload, two careers and a full weekend passed.',
  )
} finally {
  await browser.close()
  server.close()
}
