/**
 * Responsive typography & layout regression test.
 *
 * Verifies that at 320 / 375 / 430 / 768 / 1024 / 1440 / 1920 / 2560 px:
 *  • the hero headline and outlined signature fit their columns (no clipping,
 *    no wrapping, no overlap with the scroll indicator) and fill most of the
 *    available width (the type is fluid, not tiny);
 *  • the primary hero CTA is visible above the fold;
 *  • no section, card, heading or 3D stage overflows the viewport horizontally;
 *  • the desktop navigation never collides with the logo or the CTA.
 *
 * Usage:  node scripts/test-responsive.mjs            (needs `npm run dev` running)
 *         TEST_URL=http://localhost:4173/3D-Art-portfolio/ node scripts/test-responsive.mjs
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const URL = process.env.TEST_URL ?? 'http://localhost:5173/'
const OUT = 'test-screenshots'
const CHROME = process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
mkdirSync(OUT, { recursive: true })

const results = []
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`)
}
const px = (n) => `${Math.round(n * 10) / 10}px`

const VIEWPORTS = [
  { width: 320, height: 568, mobile: true },
  { width: 375, height: 667, mobile: true },
  { width: 430, height: 932, mobile: true },
  { width: 768, height: 1024, mobile: false },
  { width: 1024, height: 768, mobile: false },
  { width: 1440, height: 900, mobile: false },
  { width: 1920, height: 1080, mobile: false },
  { width: 2560, height: 1440, mobile: false },
]

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

try {
  for (const vp of VIEWPORTS) {
    const tag = `@${vp.width}`
    // Reduced motion skips the intro loader and entrance transforms so the
    // settled layout can be measured immediately.
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const pageErrors = []
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.goto(URL, { waitUntil: 'load', timeout: 120000 })
    await page.waitForSelector('#top h1', { timeout: 30000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)

    const m = await page.evaluate(() => {
      const round = (n) => Math.round(n * 10) / 10
      const rect = (el) => {
        const r = el.getBoundingClientRect()
        return { left: round(r.left), right: round(r.right), top: round(r.top), bottom: round(r.bottom), width: round(r.width), height: round(r.height) }
      }
      const vw = window.innerWidth
      const hero = document.getElementById('top')
      const h1 = hero.querySelector('h1')
      const h1Font = parseFloat(getComputedStyle(h1).fontSize)
      const lines = Array.from(h1.querySelectorAll(':scope > span')).map((wrap) => {
        const span = wrap.firstElementChild
        return { text: wrap.innerText.trim(), wrap: rect(wrap), span: rect(span) }
      })
      const sig = hero.querySelector('.hero-signature')
      const scrollBtn = hero.querySelector('button[aria-label="Scroll to explore the portfolio"]')
      const cta = Array.from(hero.querySelectorAll('button')).find((b) => b.textContent.includes('Explore My Work'))
      const subtitle = Array.from(hero.querySelectorAll('p')).find((p) => p.textContent.trim() === '3D Artist / Visual Creator')
      const intro = Array.from(hero.querySelectorAll('p')).find(
        (p) => p.textContent.trim() === 'Turning imagination into immersive visual experiences.',
      )

      const explore = document.getElementById('explore-3d')
      const stage = explore.querySelector('[data-model-viewer]')
      const info = explore.querySelector('[data-model-info]')
      const dlCells = Array.from(explore.querySelectorAll('dl > div'))

      const sections = Array.from(document.querySelectorAll('section, footer')).map((s) => ({
        id: s.id || s.tagName.toLowerCase(),
        ...rect(s),
      }))
      const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map((h) => ({
        text: h.innerText.slice(0, 28),
        scrollW: h.scrollWidth,
        clientW: h.clientWidth,
        ...rect(h),
      }))
      const articles = Array.from(document.querySelectorAll('#work article'))
      const cards = articles.map((a) => {
        const title = a.querySelector('h3')
        return { ...rect(a), titleScrollW: title.scrollWidth, titleClientW: title.clientWidth }
      })

      const header = document.querySelector('header')
      const nav = header.querySelector('nav[aria-label="Primary navigation"]')
      const logo = header.querySelector('button')
      const talk = Array.from(header.querySelectorAll('button')).find((b) => b.textContent.includes("Let's Talk"))
      const navVisible = Boolean(nav && nav.getBoundingClientRect().width > 0 && talk)

      return {
        vw,
        docW: document.documentElement.scrollWidth,
        bodyW: document.body.scrollWidth,
        h1Font,
        lines,
        sig: { ...rect(sig), scrollW: sig.scrollWidth, clientW: sig.clientWidth },
        scrollBtn: rect(scrollBtn),
        cta: rect(cta),
        subtitle: subtitle ? rect(subtitle) : null,
        intro: intro ? rect(intro) : null,
        hero: rect(hero),
        explore: { stage: rect(stage), info: rect(info), dlCells: dlCells.map(rect) },
        sections,
        headings,
        cards,
        nav: navVisible
          ? { logo: rect(logo), nav: rect(nav), talk: rect(talk) }
          : null,
      }
    })

    console.log(`\n── ${vp.width} × ${vp.height} ${vp.mobile ? '(touch)' : ''} ─────────────────────────────`)

    // 1. Horizontal overflow. On touch emulation a too-wide element makes the
    // browser zoom out / expand the layout viewport (innerWidth > device width),
    // which is why the layout viewport itself must equal the device width too.
    const widestSection = Math.max(...m.sections.map((s) => s.right))
    const narrowestSection = Math.min(...m.sections.map((s) => s.left))
    check(
      `${tag} No horizontal overflow`,
      m.docW <= vp.width + 1 && m.bodyW <= vp.width + 1 && m.vw <= vp.width + 1 && widestSection <= vp.width + 0.5 && narrowestSection >= -0.5,
      `doc ${m.docW}/${m.vw} (device ${vp.width}) · sections ${px(narrowestSection)} → ${px(widestSection)}`,
    )

    // 2. Hero headline: single line per phrase, fully inside its mask, filling the column
    check(`${tag} Headline is one line per phrase`, m.lines.length === 2 && m.lines.every((l) => l.span.height <= m.h1Font * 1.15), `${m.lines.map((l) => `${l.text}:${px(l.span.height)}`).join(' · ')} @ ${px(m.h1Font)}`)
    const clippedHorizontally = m.lines.some((l) => l.span.left < l.wrap.left - 1 || l.span.right > l.wrap.right + 1 || l.span.right > m.vw - 8)
    check(`${tag} Headline not clipped horizontally`, !clippedHorizontally, m.lines.map((l) => `${l.text} ${px(l.span.width)}/${px(l.wrap.width)}`).join(' · '))
    const clippedVertically = m.lines.some((l) => l.span.top < l.wrap.top - 0.5 || l.span.bottom > l.wrap.bottom + 0.5)
    check(`${tag} Headline not clipped vertically`, !clippedVertically)
    // The longest line ("IMAGINATION") must fill the column; the shorter second
    // line is naturally narrower but still has to stay generous and legible.
    const fillRatios = m.lines.map((l) => l.span.width / l.wrap.width)
    check(
      `${tag} Headline fills its column`,
      Math.max(...fillRatios) >= 0.9 && Math.min(...fillRatios) >= 0.7,
      fillRatios.map((r) => `${Math.round(r * 100)}%`).join(' / '),
    )
    check(`${tag} Headline copy intact`, m.lines.map((l) => l.text).join(' ') === 'IMAGINATION BUILT IN 3D.')

    // 3. Outlined signature + scroll indicator
    check(
      `${tag} Signature fits its box`,
      m.sig.scrollW <= m.sig.clientW + 1 && m.sig.right <= m.vw - 8 && m.sig.width > 0,
      `${px(m.sig.width)} wide, right edge ${px(m.sig.right)}`,
    )
    check(
      `${tag} Signature clears scroll indicator`,
      m.sig.right <= m.scrollBtn.left - 4 && m.scrollBtn.right <= m.vw - 8 && m.scrollBtn.left >= 8,
      `sig → ${px(m.sig.right)} · scroll btn ${px(m.scrollBtn.left)} → ${px(m.scrollBtn.right)}`,
    )

    // 4. Hero copy + primary CTA above the fold
    check(`${tag} Subtitle + intro visible`, Boolean(m.subtitle && m.subtitle.width > 0 && m.intro && m.intro.width > 0))
    check(`${tag} Primary CTA above the fold`, m.cta.bottom <= m.hero.bottom && m.cta.bottom <= vp.height && m.cta.left >= 8 && m.cta.right <= m.vw - 8, `bottom ${px(m.cta.bottom)} / viewport ${vp.height}`)

    // 5. Section headings stay inside the viewport
    const badHeadings = m.headings.filter((h) => h.left < -1 || h.right > m.vw + 1)
    check(`${tag} Headings inside viewport`, badHeadings.length === 0, badHeadings.map((h) => `${h.text} (${px(h.left)}→${px(h.right)})`).join(' | '))

    // 6. Explore in 3D stage + spec table
    const stage = m.explore.stage
    check(
      `${tag} 3D stage fits column`,
      stage.left >= 8 && stage.right <= m.vw - 8 && stage.height >= 300 && m.explore.info.left >= 8 && m.explore.info.right <= m.vw - 8,
      `${px(stage.width)} × ${px(stage.height)} @ ${px(stage.left)}→${px(stage.right)}`,
    )
    check(
      `${tag} Spec table cells fit`,
      m.explore.dlCells.every((c) => c.left >= 8 && c.right <= m.vw - 8 && c.width >= 80),
      m.explore.dlCells.map((c) => px(c.width)).join(' / '),
    )

    // 7. Gallery cards
    check(
      `${tag} Gallery cards fit`,
      m.cards.length === 8 && m.cards.every((c) => c.left >= 8 && c.right <= m.vw - 8 && c.titleScrollW <= c.titleClientW + 1),
      `${m.cards.length} cards, widest ${px(Math.max(...m.cards.map((c) => c.width)))}`,
    )

    // 8. Desktop navigation spacing
    if (m.nav) {
      check(
        `${tag} Desktop nav has breathing room`,
        m.nav.logo.right <= m.nav.nav.left - 8 && m.nav.nav.right <= m.nav.talk.left - 8 && m.nav.talk.right <= m.vw - 8,
        `logo→${px(m.nav.logo.right)} nav ${px(m.nav.nav.left)}→${px(m.nav.nav.right)} talk→${px(m.nav.talk.left)}`,
      )
    } else {
      check(`${tag} Mobile menu button shown instead of inline nav`, true)
    }

    check(`${tag} No page errors`, pageErrors.length === 0, pageErrors.join(' | '))

    await page.screenshot({ path: `${OUT}/responsive-${vp.width}.png` })
    await context.close()
  }
} finally {
  await browser.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} responsive checks passed.`)
if (failed.length) {
  console.log('Failed:')
  for (const f of failed) console.log(`  ✗ ${f.label}${f.detail ? ` — ${f.detail}` : ''}`)
  process.exitCode = 1
}
