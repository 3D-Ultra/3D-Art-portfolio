/**
 * Interactive 3D viewer end-to-end test.
 *
 * Exercises the real <model-viewer> stage on the home page:
 *   • lazy loading — no viewer code, GLB or HDR requested until the section nears
 *     the viewport, with the static poster visible in the meantime;
 *   • real model — the actual GLB + studio HDR are requested and reach "ready";
 *   • auto-rotate — on by default, actually advances the camera, pauses off-screen
 *     and on toggle, and defaults to off under prefers-reduced-motion;
 *   • orbit (mouse drag), touch orbit, zoom (wheel), reset camera;
 *   • fullscreen enter/exit (native API) and the fixed-position fallback;
 *   • graceful error state + retry when the model request fails.
 *
 * Usage:  node scripts/test-viewer.mjs            (needs `npm run dev` running)
 *         TEST_URL=http://localhost:4173/3D-Art-portfolio/ node scripts/test-viewer.mjs
 */
import { chromium } from 'playwright-core'

const URL = process.env.TEST_URL ?? 'http://localhost:5173/'
const CHROME = process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const READY_TIMEOUT = 120_000

const results = []
function check(label, ok, detail = '') {
  results.push({ label, ok: Boolean(ok), detail })
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`)
}
const deg = (rad) => `${((rad * 180) / Math.PI).toFixed(1)}°`

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

/**
 * Reads the camera state. `theta/phi/radius` come from getCameraOrbit() (the user
 * orbit driven by drag / zoom / reset), while `yaw` is the turntable rotation
 * driven by auto-rotate — model-viewer keeps the two separate on purpose.
 */
const orbit = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('[data-model-viewer] model-viewer')
    if (!el) return null
    const o = el.getCameraOrbit()
    return { theta: o.theta, phi: o.phi, radius: o.radius, yaw: el.turntableRotation }
  })

const settle = (page, ms = 900) => page.waitForTimeout(ms)

async function scrollToExplore(page) {
  await page.evaluate(() => {
    const el = document.getElementById('explore-3d')
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: 'instant' })
  })
}

async function waitReady(page) {
  await page.waitForFunction(
    () => document.querySelector('[data-model-viewer]')?.getAttribute('data-state') === 'ready',
    null,
    { timeout: READY_TIMEOUT },
  )
  // Let the poster / loading pill exit transitions finish before asserting.
  await page.locator('[data-viewer-poster]').waitFor({ state: 'detached', timeout: 6000 }).catch(() => {})
  await page.locator('[data-viewer-loading]').waitFor({ state: 'detached', timeout: 6000 }).catch(() => {})
}

/** Wait until the turntable is actually turning (auto-rotate starts after auto-rotate-delay). */
async function waitTurning(page, timeout = 8000) {
  const start = await orbit(page)
  if (!start) return null
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    await page.waitForTimeout(250)
    const now = await orbit(page)
    if (now && Math.abs(now.yaw - start.yaw) > 0.05) return { start, now }
  }
  return { start, now: await orbit(page) }
}

/* ── 1. Default desktop experience (normal motion) ───────────────────────── */
{
  console.log('\n── Desktop / normal motion ─────────────────────────────')
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errors = []
  const requests = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('request', (req) => requests.push(req.url()))

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.locator('text=Loading experience').waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {})
  await page.waitForSelector('#top h1')
  await settle(page, 800)

  const modelRequestsBefore = () => requests.filter((u) => /guitar\.glb|studio-warm\.hdr|model-viewer/i.test(u))

  // Lazy: nothing 3D-related has been requested while the hero is on screen.
  check('Viewer library, GLB and HDR not requested at the top of the page', modelRequestsBefore().length === 0, modelRequestsBefore().map((u) => u.split('/').pop()).join(', '))
  check(
    'No <model-viewer> element mounted before scrolling',
    (await page.locator('model-viewer').count()) === 0,
  )
  check('Static poster shown before load', (await page.locator('[data-viewer-poster] picture img').count()) === 1)
  check('Stage reports idle state', (await page.locator('[data-model-viewer]').getAttribute('data-state')) === 'idle')

  // Scroll the stage into view → lazy import + fetch begin.
  await scrollToExplore(page)
  await page.waitForFunction(() => Boolean(document.querySelector('[data-model-viewer] model-viewer')), null, {
    timeout: 60_000,
  })
  await waitReady(page)

  const reqs = modelRequestsBefore()
  check('Real GLB requested', reqs.some((u) => /guitar\.glb$/i.test(u)), reqs.find((u) => /guitar\.glb$/i.test(u))?.split('/').pop())
  check('Studio HDR environment requested', reqs.some((u) => /studio-warm\.hdr$/i.test(u)), reqs.find((u) => /studio-warm\.hdr$/i.test(u))?.split('/').pop())
  check('model-viewer library lazy chunk loaded', reqs.some((u) => /model-viewer/i.test(u)))
  check('Stage ready', (await page.locator('[data-model-viewer]').getAttribute('data-state')) === 'ready')
  check('Poster removed after load', (await page.locator('[data-viewer-poster]').count()) === 0)
  check('Loading pill dismissed', (await page.locator('[data-viewer-loading]').count()) === 0)

  const attrs = await page.evaluate(() => {
    const el = document.querySelector('[data-model-viewer] model-viewer')
    return {
      src: el.getAttribute('src'),
      env: el.getAttribute('environment-image'),
      controls: el.hasAttribute('camera-controls'),
      tone: el.getAttribute('tone-mapping'),
      exposure: el.getAttribute('exposure'),
      shadow: el.getAttribute('shadow-intensity'),
      autoRotate: el.hasAttribute('auto-rotate'),
      cameraOrbit: el.getAttribute('camera-orbit'),
      minOrbit: el.getAttribute('min-camera-orbit'),
      maxOrbit: el.getAttribute('max-camera-orbit'),
      touchAction: el.getAttribute('touch-action'),
      interactionPrompt: el.getAttribute('interaction-prompt'),
      disablePan: el.hasAttribute('disable-pan'),
      alt: el.getAttribute('alt'),
    }
  })
  check('Viewer configured from model data', attrs.src?.endsWith('/models/guitar.glb') && attrs.env?.endsWith('/models/environments/studio-warm.hdr') && attrs.tone === 'aces' && attrs.exposure === '1.25', `src ${attrs.src} · env ${attrs.env} · exposure ${attrs.exposure}`)
  check('Camera controls enabled + orbit limits set', attrs.controls && attrs.cameraOrbit === '24deg 79deg 112%' && Boolean(attrs.minOrbit && attrs.maxOrbit), `${attrs.cameraOrbit} · ${attrs.minOrbit} → ${attrs.maxOrbit}`)
  check('Gestures tuned for mobile scrolling', attrs.touchAction === 'pan-y' && attrs.interactionPrompt === 'none' && attrs.disablePan, `touch-action=${attrs.touchAction}`)
  check('Accessible description set', Boolean(attrs.alt && attrs.alt.length > 20))

  /* Auto-rotate */
  check('Auto-rotate active on screen', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'on')
  check('Auto-rotate attribute set on element', attrs.autoRotate)
  const spin = await waitTurning(page)
  check('Turntable actually advances the camera', spin && Math.abs(spin.now.yaw - spin.start.yaw) > 0.08, spin ? `yaw ${deg(spin.start.yaw)} → ${deg(spin.now.yaw)}` : 'no orbit')

  // Pause via control
  await page.getByRole('button', { name: 'Pause auto-rotate' }).click()
  check('Auto-rotate can be paused', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'off')
  await settle(page, 900)
  const p1 = await orbit(page)
  await settle(page, 900)
  const p2 = await orbit(page)
  check('Paused turntable stays still', p1 && p2 && Math.abs(p2.yaw - p1.yaw) < 0.02, `yaw ${deg(p1.yaw)} → ${deg(p2.yaw)}`)

  // Resume again
  await page.getByRole('button', { name: 'Resume auto-rotate' }).click()
  check('Auto-rotate can be resumed', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'on')
  const resumedSpin = await waitTurning(page, 5000)
  check('Turntable turns again after resume', resumedSpin && Math.abs(resumedSpin.now.yaw - resumedSpin.start.yaw) > 0.05, resumedSpin ? `yaw ${deg(resumedSpin.start.yaw)} → ${deg(resumedSpin.now.yaw)}` : 'no orbit')

  /* Off-screen pause (automatic, must not change the user's preference) */
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await settle(page, 900)
  const off = await page.evaluate(() => {
    const el = document.querySelector('[data-model-viewer]')
    const mv = el.querySelector('model-viewer')
    return {
      inView: el.getAttribute('data-in-view'),
      auto: el.getAttribute('data-auto-rotate'),
      attr: mv ? mv.hasAttribute('auto-rotate') : null,
    }
  })
  check('Turntable pauses when the stage is scrolled off-screen', off.inView === 'false' && off.auto === 'off' && off.attr === false, `inView=${off.inView} auto=${off.auto} attr=${off.attr}`)

  await scrollToExplore(page)
  await page.waitForFunction(() => document.querySelector('[data-model-viewer]')?.getAttribute('data-auto-rotate') === 'on', null, { timeout: 5000 }).catch(() => {})
  const resumed = await waitTurning(page)
  check(
    'Turntable resumes when scrolled back into view',
    (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'on' && resumed && Math.abs(resumed.now.yaw - resumed.start.yaw) > 0.05,
    resumed ? `yaw ${deg(resumed.start.yaw)} → ${deg(resumed.now.yaw)}` : '',
  )

  /* Mouse orbit, zoom, reset — pause the turntable first so only input moves the camera */
  await page.locator('[data-model-viewer] button[aria-label="Pause auto-rotate"]').evaluate((b) => b.click())
  check('Manual pause turns auto-rotate off', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'off')
  await scrollToExplore(page)
  await settle(page, 700)

  const stage = page.locator('[data-model-viewer]')
  const dragPoint = async () => {
    const box = await stage.boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height * 0.42 }
  }
  let pt = await dragPoint()

  const beforeDrag = await orbit(page)
  await page.mouse.move(pt.x - 80, pt.y)
  await page.mouse.down()
  await page.mouse.move(pt.x + 80, pt.y - 14, { steps: 16 })
  await page.mouse.up()
  await settle(page, 900)
  const afterDrag = await orbit(page)
  check(
    'Mouse drag orbits the model horizontally',
    beforeDrag && afterDrag && Math.abs(afterDrag.theta - beforeDrag.theta) > 0.15,
    `${deg(beforeDrag.theta)} → ${deg(afterDrag.theta)}`,
  )

  // Zoom with the wheel over the stage
  pt = await dragPoint()
  await page.mouse.move(pt.x, pt.y)
  const beforeZoom = await orbit(page)
  await page.mouse.wheel(0, -600)
  await settle(page, 900)
  const afterZoomIn = await orbit(page)
  await page.mouse.wheel(0, 900)
  await settle(page, 900)
  const afterZoomOut = await orbit(page)
  check(
    'Wheel zooms the camera in and out',
    beforeZoom && afterZoomIn && afterZoomOut && Math.abs(afterZoomIn.radius - beforeZoom.radius) > 0.05 && afterZoomOut.radius > afterZoomIn.radius + 0.05,
    `r ${beforeZoom.radius.toFixed(2)} → in ${afterZoomIn.radius.toFixed(2)} → out ${afterZoomOut.radius.toFixed(2)}`,
  )

  // Reset camera back to default orbit
  const resetBtn = page.getByRole('button', { name: 'Reset camera view' })
  check('Reset button enabled once ready', await resetBtn.isEnabled())
  await resetBtn.click()
  await settle(page, 1100)
  const afterReset = await orbit(page)
  const target = (24 * Math.PI) / 180
  check(
    'Reset restores the default camera orbit',
    afterReset && Math.abs(afterReset.theta - target) < 0.06 && Math.abs(afterReset.phi - (79 * Math.PI) / 180) < 0.08,
    `theta ${deg(afterReset.theta)} (target 24°), phi ${deg(afterReset.phi)} (target 79°)`,
  )

  /* Fullscreen */
  const fsBtn = page.getByRole('button', { name: /fullscreen/i })
  await fsBtn.click()
  await settle(page, 600)
  const fsState = await page.evaluate(() => {
    const stage = document.querySelector('[data-model-viewer]')
    const r = stage.getBoundingClientRect()
    return {
      attr: stage.getAttribute('data-fullscreen'),
      pseudo: stage.getAttribute('data-pseudo-fullscreen'),
      native: document.fullscreenElement === stage,
      w: Math.round(r.width),
      h: Math.round(r.height),
      vw: window.innerWidth,
      vh: window.innerHeight,
    }
  })
  check('Fullscreen fills the viewport', fsState.attr === 'true' && fsState.w >= fsState.vw - 1 && fsState.h >= fsState.vh - 1, `native=${fsState.native} pseudo=${fsState.pseudo} ${fsState.w}×${fsState.h}`)
  await page.getByRole('button', { name: 'Exit fullscreen' }).click()
  await settle(page, 600)
  const fsExit = await page.evaluate(() => ({
    attr: document.querySelector('[data-model-viewer]').getAttribute('data-fullscreen'),
    native: Boolean(document.fullscreenElement),
  }))
  check('Exit fullscreen restores the stage', fsExit.attr === 'false' && !fsExit.native, `native=${fsExit.native}`)

  check('No page errors during interaction', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

/* ── 2. Mobile / touch orbit ─────────────────────────────────────────────── */
{
  console.log('\n── Mobile touch (390 × 844) ────────────────────────────')
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.locator('text=Loading experience').waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {})
  await page.waitForSelector('#top h1')
  await scrollToExplore(page)
  await waitReady(page)
  await page.getByRole('button', { name: 'Pause auto-rotate' }).click().catch(() => {})
  await settle(page, 900)

  const stage = page.locator('[data-model-viewer]')
  const box = await stage.boundingBox()
  check('Mobile stage sized for the column', box.width >= 320 && box.width <= 390 && box.height >= 360, `${Math.round(box.width)} × ${Math.round(box.height)}`)
  const hint = await stage.locator('p.label-mono').last().innerText()
  check('Touch-specific gesture hint shown', /drag/i.test(hint) && /pinch/i.test(hint), hint.replace(/\s+/g, ' '))

  const cdp = await context.newCDPSession(page)
  const x0 = box.x + box.width * 0.62
  const y0 = box.y + box.height * 0.48
  const before = await orbit(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] })
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x0 - i * 11, y: y0 - i * 1.5, id: 1 }],
    })
    await page.waitForTimeout(16)
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await settle(page, 900)
  const after = await orbit(page)
  check(
    'Touch swipe orbits the model horizontally',
    before && after && Math.abs(after.theta - before.theta) > 0.12,
    `${deg(before.theta)} → ${deg(after.theta)}`,
  )
  check('No horizontal page overflow on mobile', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
  check('No page errors on mobile', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

/* ── 3. prefers-reduced-motion ───────────────────────────────────────────── */
{
  console.log('\n── Reduced motion ──────────────────────────────────────')
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.waitForSelector('#top h1')
  await scrollToExplore(page)
  await waitReady(page)
  check('Auto-rotate defaults to off with reduced motion', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'off')
  const r1 = await orbit(page)
  await settle(page, 1100)
  const r2 = await orbit(page)
  check('Camera stays still by default', Math.abs(r2.yaw - r1.yaw) < 0.02, `yaw ${deg(r1.yaw)} → ${deg(r2.yaw)}`)
  await page.getByRole('button', { name: 'Resume auto-rotate' }).click()
  check('Explicit toggle still enables rotation', (await page.locator('[data-model-viewer]').getAttribute('data-auto-rotate')) === 'on')
  const spin = await waitTurning(page)
  check('Turntable turns after explicit enable', spin && Math.abs(spin.now.yaw - spin.start.yaw) > 0.04, spin ? `yaw ${deg(spin.start.yaw)} → ${deg(spin.now.yaw)}` : 'no orbit')
  await context.close()
}

/* ── 4. Graceful error + retry ───────────────────────────────────────────── */
{
  console.log('\n── Model failure + retry ───────────────────────────────')
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  let blockModel = true
  await page.route('**/guitar.glb', (route) => (blockModel ? route.abort('failed') : route.continue()))
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.waitForSelector('#top h1')
  await scrollToExplore(page)
  await page.waitForFunction(
    () => document.querySelector('[data-model-viewer]')?.getAttribute('data-state') === 'error',
    null,
    { timeout: 60_000 },
  )
  const err = await page.evaluate(() => {
    const stage = document.querySelector('[data-model-viewer]')
    const alert = stage.querySelector('[role="alert"]')
    return {
      visible: Boolean(alert && alert.getBoundingClientRect().width > 0),
      text: alert?.textContent ?? '',
      poster: Boolean(stage.querySelector('[data-viewer-poster] img')),
      loading: Boolean(stage.querySelector('[data-viewer-loading]')),
    }
  })
  check('Failure shows a clear fallback message', err.visible && /static preview|could not be loaded/i.test(err.text), err.text.replace(/\s+/g, ' ').slice(0, 90))
  check('Static poster remains as fallback', err.poster)
  check('Loading indicator hidden on failure', !err.loading)

  blockModel = false
  await page.getByRole('button', { name: 'Reload 3D viewer' }).click()
  await waitReady(page)
  const recovered = await page.evaluate(() => {
    const stage = document.querySelector('[data-model-viewer]')
    return { state: stage.getAttribute('data-state'), alert: Boolean(stage.querySelector('[role="alert"]')), poster: Boolean(stage.querySelector('[data-viewer-poster]')) }
  })
  check('Retry recovers into the live 3D model', recovered.state === 'ready' && !recovered.alert && !recovered.poster, JSON.stringify(recovered))
  await context.close()
}

/* ── 5. Fixed-position fullscreen fallback (native API unavailable) ──────── */
{
  console.log('\n── Fullscreen fallback ─────────────────────────────────')
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new Error('blocked for test'))
  })
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.waitForSelector('#top h1')
  await page.evaluate(() => document.documentElement.requestFullscreen === undefined || true)
  await scrollToExplore(page)
  await waitReady(page)
  await page.getByRole('button', { name: 'Enter fullscreen' }).click()
  await settle(page, 500)
  const pseudo = await page.evaluate(() => {
    const stage = document.querySelector('[data-model-viewer]')
    const r = stage.getBoundingClientRect()
    return {
      pseudo: stage.getAttribute('data-pseudo-fullscreen'),
      full: stage.getAttribute('data-fullscreen'),
      position: getComputedStyle(stage).position,
      w: Math.round(r.width),
      h: Math.round(r.height),
      vw: window.innerWidth,
      vh: window.innerHeight,
      bodyOverflow: getComputedStyle(document.body).overflow,
    }
  })
  check(
    'Fallback fullscreen covers the viewport with fixed positioning',
    pseudo.pseudo === 'true' && pseudo.full === 'true' && pseudo.position === 'fixed' && pseudo.w === pseudo.vw && pseudo.h === pseudo.vh && pseudo.bodyOverflow === 'hidden',
    JSON.stringify(pseudo),
  )
  await page.keyboard.press('Escape')
  await settle(page, 400)
  const exited = await page.evaluate(() => {
    const stage = document.querySelector('[data-model-viewer]')
    return {
      pseudo: stage.getAttribute('data-pseudo-fullscreen'),
      full: stage.getAttribute('data-fullscreen'),
      bodyOverflow: getComputedStyle(document.body).overflow,
    }
  })
  check('Escape exits fallback fullscreen and unlocks scrolling', exited.pseudo === 'false' && exited.full === 'false' && exited.bodyOverflow !== 'hidden', JSON.stringify(exited))
  await context.close()
}

await browser.close()

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} viewer checks passed.`)
if (failed.length) {
  console.log('Failed:')
  for (const f of failed) console.log(`  ✗ ${f.label}${f.detail ? ` — ${f.detail}` : ''}`)
  process.exitCode = 1
}
