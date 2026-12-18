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
// Journey with the Google stand-in (signed-in screens, TEST DATA, never the live site and never a real account):
//   signed-in   needs a local checkout of Site__Health__MyKneeScore (--local <its site/ folder>; default
//               /home/user/site__health__mykneescore/site). The browser is given those local files in place of the live
//               site, Google sign-in and Drive are replaced by the same in-page stand-in the site's own browser test uses
//               (tests/ui-drive.test.mjs: a fictional person, made-up results), the counting vault is stubbed so no note
//               is sent, and every other host is refused. Every screenshot carries a "Test data" label. It is not in "all".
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
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs'
import { dirname, join, extname } from 'path'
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

// Made-up earlier results for the stand-in's Drive (test data). Answer values as the page holds them (10, 7.5, 5, 2.5, 0).
const answersOf = (vals) => Object.fromEntries(vals.map((v, i) => ['q' + (i + 1), v]))
const STANDIN_SEED = [
  { id: 'synthetic0001', savedAt: '2026-09-02T10:00:00.000Z', label: 'Short Knee Score', answers: answersOf([5, 5, 5, 7.5, 5, 5, 2.5, 5, 7.5, 5]) },
  { id: 'synthetic0002', savedAt: '2026-10-14T10:00:00.000Z', label: 'Short Knee Score', answers: answersOf([7.5, 7.5, 5, 7.5, 7.5, 7.5, 5, 5, 7.5, 7.5]) },
  { id: 'synthetic0003', savedAt: '2026-11-25T10:00:00.000Z', label: 'Short Knee Score', answers: answersOf([7.5, 10, 5, 7.5, 7.5, 10, 5, 7.5, 10, 7.5]) },
]
// The in-page stand-in for the template's drive-store.mjs, as in the site's own tests/ui-drive.test.mjs (Site__Health__MyKneeScore
// 2e1d402), trimmed to the happy path: a fictional person, results kept in page memory only.
const standinStore = (o) => `
const o = ${JSON.stringify(o)}; const calls = { signIn: 0, save: 0 }; const saved = o.seed.slice();
window.__drive = { calls, saved };
export function createDriveStore() {
  const who = { name: 'Fictional Tester', email: 'fictional@example.com' };
  return {
    signIn: () => { calls.signIn++; return Promise.resolve(who); },
    resume: () => Promise.resolve(o.resumed ? who : null),
    get driveGranted() { return Boolean(o.resumed); },
    signOut: () => Promise.resolve(),
    grantDrive: () => Promise.resolve({ exists: saved.length > 0 }),
    save: (item) => { calls.save++; saved.push(item); return Promise.resolve({ created: true }); },
    history: async () => saved.slice(),
    sheet: (name) => {
      window.__drive.sheets = window.__drive.sheets || {}; const rows = window.__drive.sheets[name] = window.__drive.sheets[name] || [];
      return {
        list: () => Promise.resolve(rows.slice()),
        save: (item) => { rows.push(item); return Promise.resolve({ created: true }); },
        saveTyped: ({ id, label, date, score, note }) => { const [y, m, d] = date.split('-').map(Number);
          rows.push({ id, label, savedAt: new Date(y, m - 1, d, 12).toISOString(), answers: { score: null }, typed: true, score, source: 'typed from paper', date, note: note || null });
          return Promise.resolve({ created: true }); },
        remove: (ids) => { for (const id of ids) rows.splice(rows.findIndex((x) => x.id === id), 1); return Promise.resolve({ removed: ids.length, rows: rows.slice() }); },
      };
    },
    removeChecks: (ids) => { for (const id of ids) saved.splice(saved.findIndex((x) => x.id === id), 1); return Promise.resolve({ removed: ids.length, rows: saved.slice() }); },
  };
}`
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.txt': 'text/plain' }
async function useStandin(ctx, root, origin) {
  const state = { resumed: false, seed: [] }
  await ctx.route('**/*', r => r.abort('blockedbyclient'))                                   // nothing else leaves the browser
  await ctx.route(origin + '/**', r => {                                                     // the local checkout, not the live site
    let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'
    if (/\/api\/v0\/v[\d.]+\/drive-store\.mjs$/.test(p)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: standinStore(state) })
    if (/\/api\/v0\/v[\d.]+\/gis\.mjs$/.test(p)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: 'export const loadGis = () => Promise.resolve();' })
    const f = join(root, p)
    if (!f.startsWith(root) || !existsSync(f)) return r.fulfill({ status: 404, body: '' })
    return r.fulfill({ status: 200, contentType: TYPES[extname(f)] || 'application/octet-stream', body: readFileSync(f) })
  })
  await ctx.route('https://dev.send.sgraph.ai/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }))   // no note is sent
  await ctx.addInitScript(() => {                                                            // the label on every screenshot
    const tag = () => { if (document.getElementById('synthetic-test-data')) return; const d = document.createElement('div'); d.id = 'synthetic-test-data'
      d.textContent = 'Test data: Google stand-in, made-up results'
      Object.assign(d.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 2147483647, background: '#b00020', color: '#fff', font: '600 13px/1.3 system-ui,sans-serif', padding: '6px 10px', borderRadius: '6px', pointerEvents: 'none' })
      document.documentElement.appendChild(d) }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag); else tag()
  })
  return { set: (o) => Object.assign(state, o) }
}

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

  'signed-in': {
    local: true,
    run: async (j) => {
      // Part 1: not signed in yet; sign in with the stand-in from the question before the test, take it, it saves.
      j.standin.set({ resumed: false, seed: STANDIN_SEED })
      await j.go('/', 'home', 'The home page (test data)')
      await j.act('signin-gate', 'Before the questions: Continue with Google', async p => {
        await p.locator('[data-open-quiz]').first().click()
        await p.waitForSelector('#driveGate:not([hidden])')
        await p.locator('#driveGateGo').click()
        await p.waitForSelector('#driveGateDone:not([hidden])')
        await p.waitForTimeout(500)
      })
      await j.act('signin-start', 'Start the questions', async p => { await p.locator('#driveGateStart').click(); await p.waitForTimeout(500) }, false)
      for (let i = 0; i < SYNTHETIC.answers.length; i++) {
        const q = 'q' + (i + 1), letter = 'abcde'[SYNTHETIC.answers[i]]
        await j.act(`signin-${q}`, `Question ${i + 1}: choice ${letter}`, async p => { await p.locator(`label[for="${q}${letter}"]`).first().click(); await p.waitForTimeout(450) }, false)
      }
      await j.act('signin-result', 'See my results: saved to your Google Drive', async p => {
        await p.locator('#nextBtn').click()
        await p.waitForSelector('#result.show')
        await p.waitForFunction(() => window.__drive && window.__drive.saved.length > 0, null, { timeout: 8000 })
        await p.waitForTimeout(500)
        await p.locator('#driveBox').scrollIntoViewIfNeeded()
      })
      const msg = (await j.page.locator('#driveMsg').textContent().catch(() => '') || '').trim()
      j.note({ saved_message: msg })
      if (!/Saved to your Google Drive/.test(msg)) j.fail('signin-result', `save message: ${msg || 'none'}`)
      await j.act('account-menu', 'The account menu (top right)', async p => {
        await p.locator('#result').evaluate(() => window.scrollTo(0, 0)).catch(() => {})
        await p.locator('#quizExit').click().catch(() => {})
        await p.waitForTimeout(400)
        await p.locator('#account').click()
        await p.waitForTimeout(500)
      })

      // Part 2: My area, signed in (kept sign-in), with the made-up earlier results and the one just saved, so dates agree.
      const savedNow = await j.page.evaluate(() => (window.__drive && window.__drive.saved) || []).catch(() => [])
      j.standin.set({ resumed: true, seed: savedNow.length ? savedNow : STANDIN_SEED })
      await j.go('/my-scores.html', 'my-area', 'My area: latest score and trend (test data)', { wait: '#msHave:not([hidden])' })
      await j.shot('my-area-list', 'My area: your results', async p => p.locator('#msList').scrollIntoViewIfNeeded())
      await j.act('my-area-report', 'My area: See the full report', async p => { await p.locator('#msLatestReport').click(); await p.waitForTimeout(600) })
      await j.act('my-area-report-close', 'Close the report', async p => { await p.locator('#msReportClose').click(); await p.waitForTimeout(300) }, false)
      await j.act('paper-add', 'Add a score from before: typed in from a paper test', async p => {
        await p.locator('#msAdd').click()
        await p.waitForSelector('#msEdit[open]')
        await p.check('input[name="e-mode"][value="paper"]')
        await p.fill('#msEditDate', '2026-06-01')
        await p.fill('#msEditTyped', '64')
        await p.fill('#msEditNote', 'Synthetic: made up for the guide')
        await p.waitForTimeout(300)
      })
      await j.act('paper-saved', 'The paper score in the list', async p => {
        await p.locator('#msEditSave').click()
        await p.waitForSelector('#msEdit:not([open])', { state: 'attached' })
        await p.waitForTimeout(500)
        await p.locator('#msList').scrollIntoViewIfNeeded()
      })
      await j.act('profile', 'Your data: the "about you" profile', async p => {
        await p.locator('#msData summary').click()
        await p.locator('#msProfileLine button').click()
        await p.waitForSelector('#msProfile[open]')
        await p.check('input[name="p-knee"][value="right"]')
        await p.fill('#msProfileBorn', '1981')
        await p.waitForTimeout(300)
        await p.locator('#msProfile').scrollIntoViewIfNeeded()
      })
      await j.act('your-data', 'Your data: profile saved, CSV download and deleting', async p => {
        await p.locator('#msProfileSave').click()
        await p.waitForSelector('#msProfile:not([open])', { state: 'attached' })
        await p.waitForTimeout(400)
        await p.locator('#msData').scrollIntoViewIfNeeded()
      })
      j.note({ profile_line: ((await j.page.locator('#msProfileLine').textContent().catch(() => '')) || '').trim() })
    },
  },
}

// ---- runner ----
const stamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
const day = stamp.slice(0, 10), hhmm = stamp.slice(11, 16).replace(':', '')
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined
const list = which === 'all' ? Object.keys(JOURNEYS).filter(n => typeof JOURNEYS[n] === 'function') : which.split(',')
const localRoot = opt('local', '/home/user/site__health__mykneescore/site').replace(/\/?$/, '/')
for (const n of list) if (!JOURNEYS[n]) { console.error(`unknown journey ${n}; one of: ${Object.keys(JOURNEYS).join(', ')}, all`); process.exit(2) }

const browser = await chromium.launch(proxy ? { proxy } : {})
let failures = 0
try {
  for (const name of list) {
    const via = 'synthetic-' + name
    const log = { journey: name, via, base: base.href, started: stamp, agent: 'cl-8.omkneehealth.synthetic@dinis', runs: [] }
    for (const width of widths) {
      const phone = width < 600
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, colorScheme: 'light', locale: 'en-GB', timezoneId: 'Europe/London', isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 })
      const def = typeof JOURNEYS[name] === 'function' ? { run: JOURNEYS[name] } : JOURNEYS[name]
      let standin = null
      if (def.local) {
        if (!existsSync(join(localRoot, 'index.html'))) { console.error(`${name}: no site at ${localRoot}; pass --local <Site__Health__MyKneeScore checkout>/site`); process.exit(2) }
        standin = await useStandin(ctx, localRoot, base.origin)
        log.local = localRoot; log.test_data = true
      }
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
        page, standin,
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
          if (o.wait) await page.waitForSelector(o.wait, { timeout: 10000 }).catch(() => j.fail(id, `never showed ${o.wait}`))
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
      try { await def.run(j) } catch (e) { j.fail(current, String(e.message || e).split('\n')[0]) }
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
