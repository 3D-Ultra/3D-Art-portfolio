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
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} — ${req.failure()?.errorText}`))

  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1700)

  check('Loader dismissed', (await page.locator('text=Loading experience').count()) === 0)
  check('Hero headline', (await page.locator('h1').innerText()).includes('IMAGINATION'))
  check('Hero subtitle', await page.getByText('3D Artist / Digital Creator / Visual Storyteller').first().isVisible())
  check('Hero name prominent', (await page.locator('#top').innerText()).includes('NILANSHU'))
  await page.screenshot({ path: `${OUT}/desktop-hero.png` })

  // Scroll through the page to trigger lazy-loaded images
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 80))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(1400)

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

  // Lightbox
  const galleryButton = page.getByRole('button', { name: /Expand image/i }).first()
  await galleryButton.scrollIntoViewIfNeeded()
  await page.waitForTimeout(1100) // allow clip reveal to finish
  await galleryButton.click()
  await page.waitForTimeout(350)
  check('Image lightbox opens', (await page.getByRole('dialog', { name: 'Expanded project image' }).count()) === 1)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(200)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(350)
  check('Image lightbox closes', (await page.getByRole('dialog', { name: 'Expanded project image' }).count()) === 0)

  // Previous / next project navigation
  const before = await page.locator('main h1').textContent()
  await page.getByRole('button', { name: /Next Project/i }).click()
  await page.waitForTimeout(700)
  const after = await page.locator('main h1').textContent()
  check('Next project navigation', before !== after, `${before} → ${after}`)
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
