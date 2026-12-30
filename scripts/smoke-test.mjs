import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const URL = process.env.TEST_URL ?? 'http://localhost:5173/'
const OUT = 'test-screenshots'
mkdirSync(OUT, { recursive: true })

const errors = []
const failedRequests = []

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
  await page.waitForTimeout(1800) // allow short loader to complete

  const loaderGone = (await page.locator('text=Loading experience').count()) === 0
  console.log('Loader dismissed:', loaderGone)

  // Screenshot desktop hero
  await page.screenshot({ path: `${OUT}/desktop-hero.png` })

  // Scroll through page to trigger lazy-loaded images (instant, bypassing smooth scroll)
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 90))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(900)

  // Check all images loaded
  const imgReport = await page.evaluate(() =>
    Array.from(document.images).map((img) => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
    })),
  )
  const broken = imgReport.filter((i) => !i.complete || i.naturalWidth === 0)
  console.log(`Images checked: ${imgReport.length}, broken: ${broken.length}`)
  if (broken.length) console.log('Broken:', broken)

  // Filter test
  const allCount = await page.locator('#work article').count()
  await page.locator('#work [role="group"]').getByRole('button', { name: /Animation/i }).click()
  await page.waitForTimeout(800)
  const animCount = await page.locator('#work article').count()
  console.log(`Filter: All=${allCount}, Animation=${animCount}`)
  await page.locator('#work [role="group"]').getByRole('button', { name: /All Projects/i }).click()
  await page.waitForTimeout(800)

  // Project modal
  await page.locator('#work article button').first().click()
  await page.waitForTimeout(400)
  const modalTitle = await page.locator('#project-modal-title').textContent()
  const galleryCount = await page.locator('[role="dialog"] button[aria-label="Next image"]').count()
  console.log('Project modal opened:', modalTitle, 'gallery controls:', galleryCount)
  await page.screenshot({ path: `${OUT}/desktop-project-modal.png` })
  if (galleryCount > 0) {
    await page.getByRole('button', { name: 'Next image' }).click()
    await page.waitForTimeout(300)
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(600)
  console.log('Project modal closed by Escape:', (await page.locator('[role="dialog"]').count()) === 0)

  // Showreel modal
  await page.getByRole('button', { name: /Open showreel placeholder preview/i }).click()
  await page.waitForTimeout(350)
  console.log('Showreel modal:', await page.locator('#showreel-modal-title').textContent())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // Process interaction
  await page.locator('#process [role="tab"]').nth(3).click()
  await page.waitForTimeout(300)
  console.log('Process active tab:', await page.locator('#process [role="tab"]').nth(3).getAttribute('aria-selected'))

  // Full page screenshot desktop
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/desktop-full.png`, fullPage: true })

  // Back to top
  await page.evaluate(() => window.scrollTo(0, 2000))
  await page.waitForTimeout(300)
  console.log('Back-to-top visible:', await page.getByRole('button', { name: 'Back to top' }).isVisible())

  // 404 route
  await page.goto(`${URL}#/404`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  console.log('404 page rendered:', await page.getByText(/This world hasn/i).isVisible())
  await page.screenshot({ path: `${OUT}/404.png` })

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
  await mpage.waitForTimeout(1300)
  await mpage.screenshot({ path: `${OUT}/mobile-hero.png` })

  const overflow = await mpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  console.log('Mobile horizontal overflow:', overflow)

  await mpage.getByRole('button', { name: 'Open navigation menu' }).click()
  await mpage.waitForTimeout(350)
  console.log('Mobile menu open:', await mpage.locator('#mobile-menu').isVisible())
  await mpage.screenshot({ path: `${OUT}/mobile-menu.png` })
  await mpage.getByRole('button', { name: 'Close navigation menu' }).click()
  await mpage.waitForTimeout(300)

  await mpage.evaluate(() => window.scrollTo(0, 0))
  await mpage.screenshot({ path: `${OUT}/mobile-full.png`, fullPage: true })

  // Reduced motion check
  const reducedCtx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  })
  const rpage = await reducedCtx.newPage()
  rpage.on('pageerror', (err) => errors.push(`reduced-motion pageerror: ${err.message}`))
  await rpage.goto(URL, { waitUntil: 'networkidle' })
  await rpage.waitForTimeout(400)
  console.log('Reduced motion loader skipped:', (await rpage.locator('text=Loading experience').count()) === 0)
  console.log('Reduced motion cursor disabled:', (await rpage.locator('.custom-cursor').count()) === 0)

  console.log('Console/page errors:', errors.length, errors)
  console.log('Failed requests:', failedRequests.length, failedRequests)
} finally {
  await browser.close()
}
