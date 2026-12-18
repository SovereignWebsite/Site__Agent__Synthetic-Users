// journey.mjs: the synthetic user of My Knee Score, run by hand.
//
//   node journey.mjs <journey|all> [--width 1280|390] [--base https://mykneescore.health.sovereignweb.site]
//
// Journeys (no sign-in):
//   home-test   a visitor reads the home page, takes the Short Knee Score test with a fixed, made-up set of answers
//               (labelled synthetic below), and sees the score
//   articles    the four articles and the advanced hub, with one advanced questionnaire opened
//   privacy     the privacy page, "What this page sent" and Pause
//   admin       the admin pages, the Requests to Google page and debug mode (?debug=on)
//
// Every page is opened with ?via=synthetic-<journey>, so the site's visit counting keeps these visits apart from people's
// (Site__Template__Observability tools/obs_lib.py v1.5 classes them as "synthetic"). One browser, one page at a time, in
// turn, light theme, desktop 1280 and phone 390 unless --width is given. Each run writes a log (pages, timings, console
// errors, failed requests, failures) to runs/<date>/<journey>-<time>.json and screenshots to
// screenshots/<journey>/<nn>-<step>-<width>.png, next to this file. It signs in to nothing and types no real data.
// Made by cl-8.omkneehealth.synthetic@dinis (gen 1), 18 Dec 2026, from tools/obs_walk.mjs (Site__Template__Observability
// 2440344). Basis: Dinis Cruz, 18 Dec 2026 16:19:23Z: "a synthetic user agent for this MKS website, which we can run
// manually for now, and should also produce as a site effect the user documentation and screenshots for the site".
import { createRequire } from 'module'
import { mkdirSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const { chromium } = createRequire(import.meta.url)('playwright')

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d }
const base = new URL(opt('base', 'https://mykneescore.health.sovereignweb.site/'))
const widths = opt('width') ? [+opt('width')] : [1280, 390]
const which = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a) && !/^https?:/.test(a)) || 'all'

// The synthetic person. Made up; not a real person's answers. Index into each question's five choices (0 = a, best).
const SYNTHETIC = { label: 'synthetic test person A (made up)', answers: [1, 0, 2, 1, 1, 0, 2, 1, 0, 1], age: '45' }

const JOURNEYS = {
  'home-test': async (j) => {
    await j.go('/', 'home', 'The home page')
    await j.shot('home-how', 'How it works', async p => p.locator('#how').scrollIntoViewIfNeeded())
    await j.act('test-start', 'Start the test', async p => {
      await p.locator('[data-open-quiz]').first().click()
      await p.waitForTimeout(600)
    }, false)
    const gate = j.page.locator('#driveGate')
    if (await gate.isVisible().catch(() => false)) {
      await j.shot('test-gate', 'Keep your results in your own Google Drive (asked before the questions)')
      await j.act('test-gate-skip', 'Continue without saving', async p => { await p.locator('#driveGateSkip').click(); await p.waitForTimeout(600) }, false)
    }
    for (let i = 0; i < SYNTHETIC.answers.length; i++) {
      const q = 'q' + (i + 1), letter = 'abcde'[SYNTHETIC.answers[i]]
      const shoot = i === 0 || i === SYNTHETIC.answers.length - 1
      await j.act(`test-${q}`, `Question ${i + 1}: choice ${letter}`, async p => {
        await p.locator(`label[for="${q}${letter}"]`).first().click()
        await p.waitForTimeout(700)
      }, shoot, shoot ? 'before' : false)
    }
    await j.act('test-about', 'About you (optional): age only', async p => {
      await p.locator('#aboutAge').fill(SYNTHETIC.age)
    })
    await j.act('test-result', 'See my results', async p => {
      await p.locator('#nextBtn').click()
      await p.waitForTimeout(1200)
    })
    const score = (await j.page.locator('#scoreNum').first().textContent().catch(() => '') || '').trim()
    const band = (await j.page.locator('#bandName').first().textContent().catch(() => '') || '').trim()
    // Check the shown score against the site's own scoring module (js/score.mjs), with the answers as the page holds them
    const expected = await j.page.evaluate(async () => {
      const m = await import(new URL('js/score.mjs', document.baseURI).href)
      const a = {}; for (let i = 1; i <= 10; i++) { const c = document.querySelector(`input[name="q${i}"]:checked`); a['q' + i] = c ? c.value : NaN }
      const s = m.scoreOf(a); return { score: String(s), band: m.bandOf(s).name }
    }).catch(e => ({ error: String(e.message || e) }))
    j.note({ synthetic_person: SYNTHETIC.label, score, band, expected })
    if (!/^\d+$/.test(score)) j.fail('test-result', 'no score shown')
    else if (expected.score !== score || expected.band !== band) j.fail('test-result', `shown ${score} ${band}, js/score.mjs gives ${JSON.stringify(expected)}`)
    await j.shot('test-result-detail', 'The result, scrolled to the per-question detail', async p => {
      await p.locator('#doneBtn').scrollIntoViewIfNeeded().catch(() => {})
    })
  },

  articles: async (j) => {
    await j.go('/', 'home', 'The home page, where the articles are linked')
    for (const [path, id, label] of [
      ['/female-knee-score.html', 'female', 'Article: Female Knee Score'],
      ['/paediatrics.html', 'paediatrics', 'Article: Paediatrics'],
      ['/anatomy.html', 'anatomy', 'Article: Knee anatomy'],
      ['/track-progress.html', 'track-progress', 'Article: Track progress and the score guide'],
      ['/advanced/index.html', 'advanced', 'The advanced hub: further questionnaires'],
    ]) await j.go(path, id, label, { read: true })
    const first = await j.page.$$eval('main a[href]', as => as.map(a => new URL(a.href).pathname)       // the hub's own questionnaires
      .filter(p => /\/advanced\/[a-z0-9-]+\.html$/.test(p) && !/\/index\.html$/.test(p))[0]).catch(() => null)
    if (first) await j.go(first, 'advanced-one', 'One advanced questionnaire', { read: true })
    else j.fail('advanced-one', 'no questionnaire link found in the advanced hub')
  },

  privacy: async (j) => {
    await j.go('/privacy.html', 'privacy', 'The privacy page')
    await j.shot('privacy-counting', 'Privacy: counting visits', async p => p.locator('#counting').scrollIntoViewIfNeeded())
    await j.act('sent-open', 'What this page sent (footer)', async p => {
      await p.getByRole('button', { name: 'What this page sent' }).first().click()
      await p.waitForTimeout(800)
    })
    const pause = j.page.getByRole('button', { name: /^Pause/ }).first()
    if (await pause.isVisible().catch(() => false)) {
      await j.act('sent-pause', 'Pause counting', async () => { await pause.click(); await j.page.waitForTimeout(600) })
      const resume = j.page.getByRole('button', { name: /Resume|Turn on|Start/ }).first()
      if (await resume.isVisible().catch(() => false)) await j.act('sent-resume', 'Counting on again', async () => { await resume.click(); await j.page.waitForTimeout(600) })
      else j.note({ resume: 'no resume button seen after Pause' })
    } else j.fail('sent-pause', 'no Pause button in the What this page sent panel')
  },

  admin: async (j) => {
    await j.go('/admin/', 'admin', 'Admin: how this site was made')
    await j.go('/admin/changes/', 'admin-changes', 'Admin: change control (release notes)')
    await j.go('/admin/requests.html', 'admin-requests', 'Admin: Requests to Google')
    await j.go('/', 'debug-home', 'Debug mode for one page load (?debug=on)', { query: { debug: 'on' } })
    await j.act('debug-test', 'Debug mode: start the test, the panel lists the calls', async p => {
      await p.locator('[data-open-quiz]').first().click()
      await p.waitForTimeout(800)
    }, false)
    await j.act('debug-panel', 'Debug mode: open the Debug panel', async p => {
      await p.getByRole('button', { name: /^Debug$/ }).first().click()
      await p.waitForTimeout(800)
    })
    await j.go('/my-scores.html', 'debug-my-area', 'Debug mode on My area, signed out', { query: { debug: 'on' } })
  },
}

// ---- runner ----
const stamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
const day = stamp.slice(0, 10), hhmm = stamp.slice(11, 16).replace(':', '')
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined
const list = which === 'all' ? Object.keys(JOURNEYS) : which.split(',')
for (const n of list) if (!JOURNEYS[n]) { console.error(`unknown journey ${n}; one of: ${Object.keys(JOURNEYS).join(', ')}, all`); process.exit(2) }

const browser = await chromium.launch(proxy ? { proxy } : {})
let failures = 0
try {
  for (const name of list) {
    const via = 'synthetic-' + name
    const log = { journey: name, via, base: base.href, started: stamp, agent: 'cl-8.omkneehealth.synthetic@dinis', runs: [] }
    for (const width of widths) {
      const phone = width < 600
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, colorScheme: 'light', isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 })
      await ctx.addInitScript(() => document.addEventListener('securitypolicyviolation', e =>       // where a CSP block comes from
        console.warn('CSPV ' + JSON.stringify({ directive: e.violatedDirective, source: (e.sourceFile || '').replace(/[?#].*$/, ''), line: e.lineNumber, column: e.columnNumber, sample: e.sample }))))
      const page = await ctx.newPage()
      const run = { width, steps: [], console_errors: [], csp_violations: [], page_errors: [], failed_requests: [], failures: [], notes: [] }
      let n = 0, current = 'start'
      page.on('console', m => { if (m.type() === 'warning' && m.text().startsWith('CSPV ')) run.csp_violations.push({ step: current, ...JSON.parse(m.text().slice(5)) }) })
      page.on('console', m => { if (m.type() === 'error') run.console_errors.push({ step: current, text: m.text().slice(0, 300) }) })
      page.on('pageerror', e => run.page_errors.push({ step: current, text: String(e.message || e).slice(0, 300) }))
      page.on('requestfailed', r => run.failed_requests.push({ step: current, url: clean(r.url()), error: (r.failure() || {}).errorText }))
      page.on('response', r => { if (r.status() >= 400) run.failed_requests.push({ step: current, url: clean(r.url()), status: r.status() }) })
      const dir = join(here, 'screenshots', name); mkdirSync(dir, { recursive: true })
      const file = id => join(dir, `${String(++n).padStart(2, '0')}-${id}-${width}.png`)
      const snap = async (id) => { const f = file(id); await page.screenshot({ path: f }); return f.slice(here.length + 1) }
      const j = {
        page,
        note: o => run.notes.push(o),
        fail: (id, why) => { run.failures.push({ step: id, why }); failures++ },
        async go(path, id, label, o = {}) {
          current = id
          const u = new URL(path.replace(/^\//, ''), base)
          for (const [k, v] of Object.entries(o.query || {})) u.searchParams.set(k, v)
          u.searchParams.set('via', via)                               // never open a page without the tag
          const t0 = Date.now()
          const r = await page.goto(u.href, { waitUntil: 'load', timeout: 30000 }).catch(e => ({ err: e }))
          const ms = Date.now() - t0
          const nav = await page.evaluate(() => { const e = performance.getEntriesByType('navigation')[0]; return e ? { ttfb: Math.round(e.responseStart), dom: Math.round(e.domContentLoadedEventEnd), load: Math.round(e.loadEventEnd) } : null }).catch(() => null)
          const status = r && r.status ? r.status() : 'error'
          const step = { id, label, path: u.pathname, query: u.search, status, ms, nav, title: await page.title().catch(() => '') }
          if (status !== 200) j.fail(id, `status ${status}`)
          await page.waitForTimeout(700)
          step.shot = await snap(id)
          if (o.read) {                                                  // read it: dwell and scroll, as obs_walk does
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).catch(() => {})
            await page.waitForTimeout(1200)
            await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {})
          }
          run.steps.push(step)
        },
        async act(id, label, fn, shoot = true, when = 'after') {
          current = id
          const t0 = Date.now(), step = { id, label }
          try {
            if (shoot && when === 'before') step.shot = await snap(id)
            await fn(page)
          } catch (e) { step.error = String(e.message || e).split('\n')[0].slice(0, 300); j.fail(id, step.error) }
          step.ms = Date.now() - t0
          if (shoot && when !== 'before') step.shot = await snap(id).catch(() => null)
          run.steps.push(step)
        },
        async shot(id, label, fn) { return j.act(id, label, async p => { if (fn) await fn(p); await p.waitForTimeout(400) }) },
      }
      try { await JOURNEYS[name](j) } catch (e) { j.fail(current, String(e.message || e).split('\n')[0]) }
      await page.goto('about:blank').catch(() => {})                   // leave the last page, so it sends its read note
      await page.waitForTimeout(1200)
      await ctx.close()
      log.runs.push(run)
      const bad = run.failures.length
      console.log(`${name} @${width}: ${run.steps.length} steps, ${bad ? bad + ' failure(s)' : 'passed'}, ${run.console_errors.length} console error(s), ${run.failed_requests.length} failed request(s)`)
      for (const f of run.failures) console.log(`  FAIL ${f.step}: ${f.why}`)
      for (const s of run.steps) console.log(`  ${String(s.ms).padStart(5)}ms ${s.status ? s.status + ' ' : ''}${s.id}${s.error ? ' ERROR ' + s.error : ''}`)
    }
    log.finished = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
    const rd = join(here, 'runs', day); mkdirSync(rd, { recursive: true })
    writeFileSync(join(rd, `${name}-${hhmm}.json`), JSON.stringify(log, null, 1) + '\n')
  }
} finally { await browser.close() }
process.exit(failures ? 1 : 0)

function clean(u) { try { const x = new URL(u); return x.origin + x.pathname } catch { return String(u).slice(0, 200) } }   // no query strings in logs
