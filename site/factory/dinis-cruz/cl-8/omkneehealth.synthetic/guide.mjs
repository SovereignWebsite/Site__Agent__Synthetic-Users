// guide.mjs: "How to use My Knee Score", the user guide made as a side effect of the synthetic user's runs.
//
//   node guide.mjs                       writes guide/how-to-use-my-knee-score.md here (the draft, with ../screenshots)
//   node guide.mjs --site <site dir>     also writes <site>/how-to-use.html, <site>/css/help.css and the screenshots it
//                                        uses to <site>/assets/help/, for a review branch of Site__Health__MyKneeScore
//
// Run journey.mjs first (all, then signed-in): the guide uses the latest screenshots. The words follow the site's own
// pages (privacy.html, the test, My area); nothing here changes a score or what it means. Information, not medical advice.
// Made by cl-8.omkneehealth.synthetic@dinis (gen 1), 18 Dec 2026.
import { mkdirSync, writeFileSync, copyFileSync, existsSync, readFileSync, readdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d }
const site = opt('site')

// A screenshot: [journey, file, alt text]. "test" marks the signed-in ones made with the Google stand-in.
const S = (journey, file, alt) => ({ journey, file, alt, test: journey === 'signed-in' })

const SECTIONS = [
  { id: 'what', title: 'What My Knee Score is', body: [
    'My Knee Score puts a number on how your knee is doing: ten questions about pain, movement and daily life give one score out of 100, with a short suggestion of what to do next. Take it again every two to four weeks and you can see whether your knee is getting better.',
    'It is information, not medical advice. A score is not a diagnosis and does not replace advice from a doctor or physiotherapist.',
    'The test is free and needs no account. Everything runs in your browser. If you choose to save a result, it goes to a spreadsheet in your own Google Drive, never to us.',
  ], shots: [S('home-test', '01-home-1280.png', 'The home page of My Knee Score, with Start the test and an example result.')] },

  { id: 'test', title: 'Taking the test', body: [
    'Press **Start the test** on the home page (or in the menu at the top).',
    'First the site asks, optionally, whether you want to keep your results in your own Google Drive. Choose **Continue with Google** to sign in and save each result, or **Continue without saving** to take the test straight away. You can still save at the end.',
  ], shots: [S('home-test', '03-test-gate-1280.png', 'Before the questions: Keep your results in your own Google Drive, with Continue with Google and Continue without saving.')] },

  { id: 'questions', title: 'The ten questions', body: [
    'Each question has five answers. Choose the one closest to how your knee has been; the test moves on to the next question by itself. **Back** returns to the question before, and **Exit** closes the test.',
    'After the ten questions, "A little about you" asks your age and whether you are male or female. Both are optional and not scored. Then press **See my results**.',
    'At the top right of the test, **Options** sets the date of the test and can show the answers from your test before or after.',
  ], shots: [S('home-test', '04-test-q1-1280.png', 'Question 1 of 10: How comfortable is your knee during usual activities? with five answers.'),
             S('home-test', '06-test-about-1280.png', 'A little about you: age and sex, both optional and not scored.')] },

  { id: 'score', title: 'Reading your score', body: [
    'Your score is out of 100, with its band and a short suggestion for that band. The bands are **Optimal** (85 to 100), **Good** (70 to 84), **Fair** (60 to 69) and **Pay attention** (0 to 59).',
    '"How your score breaks down" shows each of the ten areas (comfort, stiffness, swelling, stability, walking, stairs, kneeling, mechanical symptoms, activity level and overall function) out of 100, so you can see which areas pull the score down.',
    'The site suggests noting the date and score and retesting in two to four weeks. The tool does not replace a medical assessment.',
  ], shots: [S('home-test', '07-test-result-1280.png', 'The result: a score of 78 out of 100, Good (70 to 84), with the breakdown by area. Made-up answers.')] },

  { id: 'keep', title: 'Keeping a result without signing in', body: [
    'Under the result, **Keep your results** offers three ways: **Continue with Google and save** (see the next section); **Download PDF**, with your name on it if you type one; or **Send**, which opens your own email app with your results, ready to send to yourself. The PDF and the email are made on your device; nothing you type is saved or sent to us.',
    '**Retake the test** starts again; **Return to the site** closes the result.',
  ], shots: [S('home-test', '08-test-result-detail-1280.png', 'Keep your results: Continue with Google and save, Download PDF, and email them to yourself.')] },

  { id: 'articles', title: 'The articles and the advanced scores', body: [
    'The menu at the top leads to four articles: **Female Knee Score**, **Paediatrics**, **Track progress** (with the score guide) and **Knee anatomy**.',
    '**Advanced scores** is a hub of further knee questionnaires, such as the IKDC form, KOOS and the Lysholm score, for more detail than the ten-question test.',
  ], shots: [S('articles', '05-track-progress-1280.png', 'The Track progress article.'),
             S('articles', '06-advanced-1280.png', 'The Advanced scores hub, listing the further questionnaires.')] },

  { id: 'drive', title: 'Saving to your own Google Drive', body: [
    'Sign in with Google before the questions, after the result, or with **Sign in** at the top right. Google asks once for your name, email address and picture, and for access to only the files this site makes in your Drive and its own hidden app data folder. It cannot see your other files.',
    'Each result is added to a spreadsheet called "My Knee Score results" in your own Drive, one row per result. Each answer is encrypted in your browser before it is saved. Once saved, the result shows "Saved to your Google Drive." with your earlier scores beside it.',
    'The site keeps you signed in on this browser for up to an hour. On a shared computer, sign out when you finish: **Sign out** is in the menu under your name at the top right.',
  ], shots: [S('signed-in', '03-signin-result-1280.png', 'Test data: after signing in, the result is saved to Google Drive and the earlier saved scores are listed.'),
             S('signed-in', '04-account-menu-1280.png', 'Test data: the menu under your name at the top right: My scores, Your profile, Sign out.')] },

  { id: 'my-area', title: 'My area: your knee over time', body: [
    '**My area** (top right, or "See all my scores, with the trend") reads your saved results back from your Drive, in your browser. It shows your latest score and its band, how it changed since the time before, and a trend chart with the window for your next test.',
    '**Your results** lists every result; open one to see its full report with your answers. **See the full report** opens the latest.',
  ], shots: [S('signed-in', '05-my-area-1280.png', 'Test data: My area, latest score 78 on 18 Dec 2026, with the trend of the earlier results.'),
             S('signed-in', '07-my-area-report-1280.png', 'Test data: the full report of one result, with the breakdown and the answers.')] },

  { id: 'paper', title: 'Adding a score from before', body: [
    '**Add a score from before** under Your results adds a past result in one of two ways: answer the ten questions for that date, or type in the score from a paper test (a whole number from 0 to 100, the date, and an optional note). Paper scores are kept in their own spreadsheet, "My Knee Score paper scores", with no answers, and show in your list and trend marked "typed from paper".',
  ], shots: [S('signed-in', '08-paper-add-1280.png', 'Test data: Add a past score, typed in from a paper test, with the date, the score and a note.')] },

  { id: 'data', title: 'Your profile and your data', body: [
    '**Your data, CSV and sign out** at the foot of My area says which Google account you are signed in with and how many results are saved. From there you can fill in **Your profile** ("about you": which knee, year of birth, sex and a note, each optional; kept encrypted in "My Knee Score about you" in your Drive), **Download as CSV**, **Show the raw table**, or **Sign out**.',
    'To delete a result, open it in Your results, choose Edit, then Delete this result. To remove your profile, open Your profile and choose Remove my profile. You can also delete the spreadsheets in Google Drive. The privacy page says how to remove the site\'s key too.',
  ], shots: [S('signed-in', '11-your-data-1280.png', 'Test data: Your data, CSV and sign out, with the profile line, Download as CSV, Show the raw table and Sign out.')] },

  { id: 'privacy', title: 'Privacy and what each page sends', body: [
    'No cookies, no advertising, no cross-site tracking. Each page sends a small visit count, with no name, email or account, sealed in your browser to an encrypted vault. The **Privacy** page (linked at the foot of every page) explains what is kept and where, and how to delete it.',
    '**What this page sent**, at the foot of every page, shows each note exactly as it was before it was sealed and sent. **Pause** turns counting off on this device (nothing is sent) and **Resume** turns it back on.',
  ], shots: [S('privacy', '03-sent-open-1280.png', 'What this page sent: the page view note as it was before sealing, and the note sent on leaving.'),
             S('privacy', '04-sent-pause-390.png', 'On a phone, with counting paused: nothing is sent, and the leaving note is marked not sent.')] },

  { id: 'debug', title: 'Requests to Google and debug mode', body: [
    'For the curious, **Requests to Google** (linked from the privacy page) shows how long each request to Google took when My area loaded. It stays in your browser and is never sent. **Clear** removes it.',
    'Its **Debug mode** button adds a panel on the right of My area and the test showing every call the page makes, with your results after decryption, kept in the page only and with tokens masked. A link ending in `?debug=on` turns it on for that page only. **Save** writes what the panel shows to a file on your device, in clear, so keep that file safe.',
  ], shots: [S('admin', '03-admin-requests-1280.png', 'Requests to Google, with Refresh, Save as JSON, Clear and Debug mode.'),
             S('admin', '05-debug-panel-1280.png', 'Debug mode: the panel on the right lists each call the page made.')] },
]

const ABOUT = (when) => `These screenshots were taken by the site's synthetic user, an automated browser run by hand, on ${when}, at desktop width unless marked. Its answers are made up. Screens marked "Test data" were taken with a stand-in for Google on a copy of the site: the name "Fictional Tester" and its results are made up, and no real account was used.`

// ---- collect the shots used and the run date ----
const used = SECTIONS.flatMap(s => s.shots)
for (const s of used) if (!existsSync(join(here, 'screenshots', s.journey, s.file))) { console.error(`missing screenshot ${s.journey}/${s.file}: run journey.mjs first`); process.exit(2) }
const runs = ['home-test', 'signed-in'].map(j => { try { return JSON.parse(readFileSync(latestRun(j))) } catch { return null } })
const when = runs[0] ? new Date(runs[0].started).toUTCString().replace(/^\w+, /, '').replace(/ \d\d:\d\d:\d\d GMT$/, '') : 'the date of the latest run'
const md = (t) => t
const html = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>')
const imgName = s => `${s.journey}-${s.file}`

// ---- Markdown draft in this area ----
let out = `# How to use My Knee Score\n\nA guide for people using https://mykneescore.health.sovereignweb.site. Information, not medical advice.\n\n`
out += SECTIONS.map(s => `- [${s.title}](#${s.id})`).join('\n') + '\n\n'
for (const s of SECTIONS) {
  out += `<a id="${s.id}"></a>\n## ${s.title}\n\n` + s.body.map(md).join('\n\n') + '\n\n'
  for (const sh of s.shots) out += `![${sh.alt}](../screenshots/${sh.journey}/${sh.file})\n\n`
}
out += `## About these screenshots\n\n${ABOUT(when)}\n\nDraft by cl-8.omkneehealth.synthetic@dinis, made by guide.mjs from the runs in ../runs/. Proposed to the site's keeper, who chooses where it lives in the site.\n`
mkdirSync(join(here, 'guide'), { recursive: true })
writeFileSync(join(here, 'guide', 'how-to-use-my-knee-score.md'), out)
console.log(`guide/how-to-use-my-knee-score.md: ${SECTIONS.length} sections, ${used.length} screenshots`)

// ---- the page for the site (review branch) ----
if (site) {
  const root = site.replace(/\/?$/, '/')
  // Once the page is in the site, keep its own head and footer (the keeper's edits: footer date, links); else start from terms.html
  const existing = join(root, 'how-to-use.html')
  const terms = readFileSync(existsSync(existing) ? existing : join(root, 'terms.html'), 'utf8')
  const desc = 'How to use My Knee Score: taking the test, reading your score, saving to your own Google Drive, My area, privacy and debug mode, step by step with screenshots.'
  const title = 'How to use My Knee Score'
  let head = terms.slice(0, terms.indexOf('<main id="top">'))
    .replace(/<title>[^<]*<\/title>/, `<title>${title} | My Knee Score</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title} | My Knee Score`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${title} | My Knee Score`)
    .replace(/terms\.html"/g, 'how-to-use.html"')
    .replace(/<link href="css\/account\.css" rel="stylesheet">(\n<link href="css\/help\.css" rel="stylesheet">)?/, '<link href="css/account.css" rel="stylesheet">\n<link href="css/help.css" rel="stylesheet">')
  const foot = terms.slice(terms.indexOf('</main>'))
  let body = `<main id="top">

  <section class="a-hero">
    <div class="wrap">
      <p class="eyebrow">Help</p>
      <h1>How to use My Knee Score.</h1>
      <p class="lede">Step by step, with screenshots. Information, not medical advice. Your data stays in your own Google account: see <a href="privacy.html">Privacy</a>.</p>
    </div>
  </section>

  <section class="block help">
    <div class="wrap">
      <nav class="help-toc" aria-label="On this page"><ol>
${SECTIONS.map(s => `        <li><a href="#${s.id}">${html(s.title)}</a></li>`).join('\n')}
      </ol></nav>
`
  for (const s of SECTIONS) {
    body += `\n      <section class="help-step" id="${s.id}" aria-labelledby="${s.id}-h">
        <h2 id="${s.id}-h">${html(s.title)}</h2>
${s.body.map(p => `        <p>${html(p)}</p>`).join('\n')}
${s.shots.map(sh => { const w = /-390\.png$/.test(sh.file) ? 390 : 1280, h = w === 390 ? 844 : 900
      return `        <figure class="help-shot${w === 390 ? ' help-phone' : ''}"><img src="assets/help/${imgName(sh)}" width="${w}" height="${h}" alt="${html(sh.alt)}" loading="lazy"><figcaption>${html(sh.alt)}</figcaption></figure>` }).join('\n')}
      </section>
`
  }
  body += `
      <p class="help-about">${html(ABOUT(when))}</p>
    </div>
  </section>

  <div class="disclaimer">
    <div class="wrap">
      <strong>Important.</strong> These scores are for education and self-tracking. A score is not a diagnosis and does not replace advice from a doctor or physiotherapist.
    </div>
  </div>

`
  writeFileSync(join(root, 'how-to-use.html'), head + body + foot)
  writeFileSync(join(root, 'css', 'help.css'), `/* How to use My Knee Score (how-to-use.html): screenshots and contents. */
.help-toc ol { margin: 0 0 2rem; padding-left: 1.4rem; line-height: 1.9; }
.help-step { margin: 0 0 3rem; scroll-margin-top: 5rem; }
.help-step h2 { margin-bottom: 0.6rem; }
.help-shot { margin: 1.2rem 0 0; }
.help-shot img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 10px; }
.help-phone img { max-width: 390px; }
.help-shot figcaption { font-size: 0.9rem; margin-top: 0.4rem; opacity: 0.85; }
.help-about { font-size: 0.9rem; opacity: 0.85; }
`)
  mkdirSync(join(root, 'assets', 'help'), { recursive: true })
  for (const s of used) copyFileSync(join(here, 'screenshots', s.journey, s.file), join(root, 'assets', 'help', imgName(s)))
  console.log(`${root}how-to-use.html, css/help.css and ${used.length} screenshots in assets/help/`)
}

function latestRun(j) {
  for (const d of readdirSync(join(here, 'runs')).sort().reverse()) {
    const f = readdirSync(join(here, 'runs', d)).filter(x => x.startsWith(j + '-') && x.endsWith('.json')).sort().pop()
    if (f) return join(here, 'runs', d, f)
  }
  throw new Error('no run of ' + j)
}
