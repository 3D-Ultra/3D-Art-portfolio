import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const URL = process.env.TEST_URL ?? 'http://localhost:5173/'
const OUT = 'test-screenshots'
mkdirSync(OUT, { recursive: true })

const errors = []
const failedRequests = []
const results = []

function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
})

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText ?? ''
    // Browsers cancel in-flight image requests when an SPA filter or route
    // transition unmounts them — that is normal, not a broken asset.
    if (reason === 'net::ERR_ABORTED') return
    failedRequests.push(`${req.url()} — ${reason}`)
  })

  await page.goto(URL, { waitUntil: 'networkidle' })
  let loaderDismissed = true
  try {
    await page.locator('text=Loading experience').waitFor({ state: 'detached', timeout: 8000 })
  } catch {
    loaderDismissed = false
  }
  await page.waitForTimeout(1900)

  check('Loader dismissed', loaderDismissed)
  check('Hero headline', (await page.locator('h1').innerText()).includes('IMAGINATION'))
  check('Hero subtitle', await page.getByText('3D Artist / Visual Creator').first().isVisible())
  check('Hero name prominent', (await page.locator('#top').innerText()).includes('NILANSHU'))
  check('Explore in 3D section present', (await page.locator('#explore-3d').count()) === 1)
  await page.screenshot({ path: `${OUT}/desktop-hero.png` })

  // Visit each lazy-loaded section and wait for its artwork to finish loading
  // before moving on (live CDN connections can be much slower than localhost).
  for (const id of ['about', 'work', 'showreel']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await page.evaluate(async () => {
      const deadline = Date.now() + 20000
      while (Date.now() < deadline) {
        const inView = Array.from(document.images).filter((img) => {
          const rect = img.getBoundingClientRect()
          return rect.bottom > -300 && rect.top < window.innerHeight + 300
        })
        if (inView.length && inView.every((img) => img.complete && img.naturalWidth > 0)) break
        await new Promise((r) => setTimeout(r, 200))
      }
    })
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(700)

  const imgReport = await page.evaluate(() =>
    Array.from(document.images).map((img) => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
    })),
  )
  const broken = imgReport.filter((i) => !i.complete || i.naturalWidth === 0)
  check('All images loaded', broken.length === 0, `${imgReport.length} images, ${broken.length} broken`)
  if (broken.length) console.log('Broken:', broken)

  // Navigation items
  for (const [label, id] of [
    ['About', 'about'],
    ['3D', 'explore-3d'],
    ['Work', 'work'],
    ['Showreel', 'showreel'],
    ['Skills', 'skills'],
    ['Process', 'process'],
  ]) {
    await page.locator('header').getByRole('button', { name: label, exact: true }).click()
    await page.waitForTimeout(450)
    const hash = await page.evaluate(() => window.location.hash)
    const visible = await page.locator(`#${id}`).isVisible()
    check(`Nav → ${label}`, hash === `#${id}` && visible, hash)
  }

  // Category filters
  const expected = {
    All: 8,
    '3D Modelling': 2,
    'Character Art': 1,
    'Environment Design': 2,
    Animation: 1,
    'Product Visualization': 1,
    VFX: 1,
  }
  for (const [category, count] of Object.entries(expected)) {
    await page.locator('#work [role="group"]').getByRole('button', { name: new RegExp(`^${category}\\b`) }).click()
    await page.waitForTimeout(750)
    const actual = await page.locator('#work article').count()
    check(`Filter → ${category}`, actual === count, `${actual}/${count}`)
  }
  await page.screenshot({ path: `${OUT}/desktop-gallery.png` })

  // Let the filtered gallery's artwork finish downloading before navigating away,
  // otherwise slow live connections report benign ERR_ABORTED requests.
  await page.evaluate(async () => {
    const deadline = Date.now() + 15000
    while (Date.now() < deadline) {
      const imgs = Array.from(document.querySelectorAll('#work article img'))
      if (imgs.length && imgs.every((img) => img.complete)) break
      await new Promise((r) => setTimeout(r, 200))
    }
  })

  // Project detail page
  await page.locator('#work article button').first().click()
  await page.waitForTimeout(700)
  const detailHash = await page.evaluate(() => window.location.hash)
  const detailTitle = await page.locator('main h1').textContent()
  check('Project detail route', detailHash.startsWith('#/project/'), `${detailHash} · ${detailTitle}`)
  check('Case study sections', (await page.getByText('Visual Breakdown').count()) > 0 && (await page.getByText('Animation.').count()) > 0)
  await page.screenshot({ path: `${OUT}/desktop-project-detail.png` })

  // Refresh on detail route (GitHub Pages critical)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  check('Detail page survives refresh', (await page.locator('main h1').textContent()) === detailTitle)

  // On slower live networks the cover/gallery images may still be streaming in
  // after `networkidle`; wait for them so later navigation doesn't abort them.
  await page.evaluate(async () => {
    const deadline = Date.now() + 15000
    while (Date.now() < deadline) {
      // Ignore off-screen lazy images that haven't started loading yet.
      const pending = Array.from(document.images).filter((img) => !img.complete && img.loading !== 'lazy')
      if (!pending.length) break
      await new Promise((r) => setTimeout(r, 200))
    }
  })

  // Lightbox
  const galleryButton = page.getByRole('button', { name: /Expand image/i }).first()
  await galleryButton.scrollIntoViewIfNeeded()
  await page.waitForTimeout(1100) // allow clip reveal to finish
  // Let the newly visible image finish downloading before opening/closing the lightbox.
  await page.evaluate(async () => {
    const deadline = Date.now() + 15000
    while (Date.now() < deadline) {
      const pending = Array.from(document.images).filter((img) => {
        if (img.complete) return false
        const rect = img.getBoundingClientRect()
        const inView = rect.bottom > 0 && rect.top < window.innerHeight
        return img.loading !== 'lazy' || inView
      })
      if (!pending.length) break
      await new Promise((r) => setTimeout(r, 200))
    }
  })
  await galleryButton.click()
  await page.waitForTimeout(350)
  check('Image lightbox opens', (await page.getByRole('dialog', { name: 'Expanded project image' }).count()) === 1)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(200)
  await page.evaluate(async () => {
    const deadline = Date.now() + 15000
    while (Date.now() < deadline) {
      const imgs = Array.from(document.querySelectorAll('[role="dialog"] img'))
      if (imgs.length && imgs.every((img) => img.complete)) break
      await new Promise((r) => setTimeout(r, 200))
    }
  })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(350)
  check('Image lightbox closes', (await page.getByRole('dialog', { name: 'Expanded project image' }).count()) === 0)

  // Previous / next project navigation
  const before = await page.locator('main h1').textContent()
  await page.getByRole('button', { name: /Next Project/i }).click()
  await page.waitForTimeout(700)
  const after = await page.locator('main h1').textContent()
  check('Next project navigation', before !== after, `${before} → ${after}`)
  await page.evaluate(async () => {
    const deadline = Date.now() + 15000
    while (Date.now() < deadline) {
      const pending = Array.from(document.images).filter((img) => !img.complete && img.loading !== 'lazy')
      if (!pending.length) break
      await new Promise((r) => setTimeout(r, 200))
    }
  })
  await page.getByRole('button', { name: /Back to Work/i }).first().click()
  await page.waitForTimeout(700)
  check('Back to Work returns home', (await page.locator('#hero, #top').count()) > 0)

  // Showreel modal
  await page.locator('#showreel').getByRole('button', { name: /showreel placeholder|Play showreel/i }).click()
  await page.waitForTimeout(350)
  check('Showreel modal opens', (await page.locator('#showreel-modal-title').count()) === 1)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(650)
  check('Showreel modal closes', (await page.locator('[role="dialog"]').count()) === 0)

  // Process interaction
  await page.locator('#process [role="tab"]').nth(3).click()
  await page.waitForTimeout(300)
  check('Process tab switches', (await page.locator('#process [role="tab"]').nth(3).getAttribute('aria-selected')) === 'true')

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/desktop-full.png`, fullPage: true })

  await page.evaluate(() => window.scrollTo(0, 2000))
  await page.waitForTimeout(300)
  check('Back-to-top visible', await page.getByRole('button', { name: 'Back to top', exact: true }).isVisible())

  // 404 route
  await page.goto(`${URL}#/404`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  check('404 page rendered', await page.getByText(/This world hasn/i).isVisible())

  // Mobile viewport
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  const mpage = await mobile.newPage()
  mpage.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`mobile console: ${msg.text()}`)
  })
  mpage.on('pageerror', (err) => errors.push(`mobile pageerror: ${err.message}`))
  await mpage.goto(URL, { waitUntil: 'networkidle' })
  await mpage.waitForTimeout(1400)
  await mpage.screenshot({ path: `${OUT}/mobile-hero.png` })

  const overflow = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  check('Mobile horizontal overflow', !overflow)

  await mpage.getByRole('button', { name: 'Open navigation menu' }).click()
  await mpage.waitForTimeout(350)
  check('Mobile menu opens', await mpage.locator('#mobile-menu').isVisible())
  await mpage.screenshot({ path: `${OUT}/mobile-menu.png` })
  await mpage.getByRole('button', { name: 'Close navigation menu' }).click()
  await mpage.waitForTimeout(300)

  await mpage.goto(`${URL}#/project/the-threshold`, { waitUntil: 'networkidle' })
  await mpage.waitForTimeout(1300)
  check('Mobile project detail', (await mpage.locator('main h1').textContent()) === 'The Threshold')
  const detailOverflow = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  check('Mobile detail horizontal overflow', !detailOverflow)
  await mpage.screenshot({ path: `${OUT}/mobile-project-detail.png` })

  await mpage.goto(URL, { waitUntil: 'networkidle' })
  await mpage.waitForTimeout(1200)
  await mpage.evaluate(() => window.scrollTo(0, 0))
  await mpage.screenshot({ path: `${OUT}/mobile-full.png`, fullPage: true })

  // Reduced motion
  const reducedCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const rpage = await reducedCtx.newPage()
  rpage.on('pageerror', (err) => errors.push(`reduced-motion pageerror: ${err.message}`))
  await rpage.goto(URL, { waitUntil: 'networkidle' })
  await rpage.waitForTimeout(400)
  check('Reduced motion loader skipped', (await rpage.locator('text=Loading experience').count()) === 0)
  check('Reduced motion cursor disabled', (await rpage.locator('.custom-cursor').count()) === 0)

  check('No console/page errors', errors.length === 0, errors.join(' | '))
  check('No failed requests', failedRequests.length === 0, failedRequests.join(' | '))
} finally {
  await browser.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`)
if (failed.length) process.exitCode = 1
