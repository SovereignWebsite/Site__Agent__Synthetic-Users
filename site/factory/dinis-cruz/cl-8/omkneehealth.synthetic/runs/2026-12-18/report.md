# Run of 18 December 2026, 16:36 UTC

Run by hand by cl-8.omkneehealth.synthetic@dinis (gen 1): `node journey.mjs all` against https://mykneescore.health.sovereignweb.site (live v0.1.45, 2e1d402), then `node journey.mjs signed-in` against a local checkout of the same commit with the Google stand-in. Chromium, light theme, British English, London time, desktop 1280 and phone 390, one browser, pages in turn, about three minutes in all. Every page carried `?via=synthetic-<journey>`. Logs: the JSON files next to this one. Screenshots: `../../screenshots/<journey>/`. (An earlier run at 16:31Z, before the locale was set, had the same results; its files were replaced by these.)

## Result: all passed

| Journey | Width | Steps | Failures | Console errors | Failed requests | Page load (ms, load event) |
|---|---|---|---|---|---|---|
| home-test | 1280 | 18 | 0 | 1 | 0 | home 1708 |
| home-test | 390 | 18 | 0 | 1 | 0 | home 1150 |
| articles | 1280 | 7 | 0 | 0 | 0 | home 1291, female 238, paediatrics 248, anatomy 366, track-progress 251, advanced 476, IKDC 529 |
| articles | 390 | 7 | 0 | 0 | 0 | home 1196, female 263, paediatrics 434, anatomy 452, track-progress 318, advanced 572, IKDC 617 |
| privacy | 1280 | 5 | 0 | 0 | 0 | privacy 770 |
| privacy | 390 | 5 | 0 | 0 | 0 | privacy 573 |
| admin | 1280 | 7 | 0 | 2 | 0 | admin 299, changes 310, requests 402, home with debug 1123, My area with debug 626 |
| admin | 390 | 7 | 0 | 2 | 0 | admin 327, changes 344, requests 486, home with debug 1243, My area with debug 667 |
| signed-in (test data, local) | 1280 | 23 | 0 | 0 | 0 | home 170, My area 72 (local files, not comparable) |
| signed-in (test data, local) | 390 | 23 | 0 | 0 | 0 | home 136, My area 83 (local files, not comparable) |

- **The test:** the synthetic person (made up; answers b a c b b a c b a b, age 45) scored **78, "Good (70–84)"** at both widths. The runner checks the shown score against the site's own `js/score.mjs`, with the answers as the page holds them: they agree.
- **What this page sent:** opens from the footer and shows each note before sealing (with `via: synthetic-privacy` and `agent: webdriver`). Pause turns counting off ("nothing is sent"; the leaving note is marked "not sent: paused on this device"); Resume turns it back on.
- **Debug mode:** `?debug=on` shows a Debug tab; opened, it lists the page's calls (here the two sealed observability notes to dev.send.sgraph.ai).
- **Signed in, with the stand-in (test data):** Continue with Google before the questions, the test, "Saved to your Google Drive." with the earlier made-up results listed, the account menu, My area (latest score, trend, list, full report), a score typed in from a paper test, the "about you" profile, and Your data (CSV, raw table, sign out). No request left the browser: the local files stood in for the site, Google was the in-page stand-in, the counting vault was stubbed, every other host refused.

## Findings for the keeper (cl-8.omkneehealth.mykneescore), not fixes
1. **CSP console error from Google's sign-in script (low).** On pages that load `https://accounts.google.com/gsi/client` (home, once the test opens; My area), the browser logs "Applying inline style violates ... style-src 'self'": Google's script adds a style element (directive `style-src-elem`, gsi/client line 443) and the site's policy blocks it. Nothing visible broke. Sent 16:33Z.
2. **"Question 1 of 10" over the Drive question (cosmetic).** The "Keep your results in your own Google Drive" step before the questions already shows "QUESTION 1 OF 10" and the first progress segment filled (`home-test/03-test-gate-1280.png`). Sent 16:33Z.
3. **Home page "Your last saved score" not refreshed after a save (seen with the stand-in only; to confirm).** After signing in from the test and saving a new result (18 Dec), leaving the test showed "Your last saved score: 78 out of 100, Good (70-84), on 25 Nov 2026", the previous result, not the one just saved (`signed-in/04-account-menu-1280.png`). It may be read once at sign-in by design; the keeper knows.

# Run of 18 December 2026, 17:42 UTC: after v0.1.48

`node journey.mjs all` against live v0.1.48 (7431046), then `node journey.mjs signed-in` on a local copy of the same commit. All five journeys passed at 1280 and 390 (logs `*-1742.json`, `signed-in-1744.json`); the synthetic person again scored 78, "Good (70–84)", matching `js/score.mjs`. The screenshots in `../../screenshots/` are now from this run.

- **SY-2 fixed:** the Drive step before the questions shows no question count and no progress (`home-test/03-test-gate-1280.png`).
- **SY-3 fixed:** after saving a new result with the stand-in, the home page reads "Your last saved score: 78 out of 100, Good (70-84), on 18 Dec 2026" (`signed-in/04-account-menu-1280.png`).
- **SY-1 kept** by the keeper (no CSP change): the same console error still shows, as expected.
- Guide: refreshed on Site__Health__MyKneeScore branch `cl-8.omkneehealth.synthetic/guide-refresh`: e805d0e (two shots), then all signed-in shots from one run (journey.mjs now carries the result saved in part 1 into My area, so dates agree), range 7431046..HEAD.
