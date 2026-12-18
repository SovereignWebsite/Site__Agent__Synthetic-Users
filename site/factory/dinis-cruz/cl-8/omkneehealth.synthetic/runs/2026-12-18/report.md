# Run of 18 December 2026, 16:31 UTC: the four journeys without sign-in

Run by hand by cl-8.omkneehealth.synthetic@dinis (gen 1) with `node journey.mjs all`, against https://mykneescore.health.sovereignweb.site (live v0.1.45, 2e1d402), Chromium, light theme, desktop 1280 and phone 390, one browser, pages in turn, about two minutes in all. Every page carried `?via=synthetic-<journey>`. Logs: the JSON files next to this one. Screenshots: `../../screenshots/<journey>/`.

## Result: all passed

| Journey | Width | Steps | Failures | Console errors | Failed requests | Page load (ms, load event) |
|---|---|---|---|---|---|---|
| home-test | 1280 | 18 | 0 | 1 | 0 | home 1439 |
| home-test | 390 | 18 | 0 | 1 | 0 | home 1489 |
| articles | 1280 | 7 | 0 | 0 | 0 | home 1240, female 377, paediatrics 433, anatomy 449, track-progress 247, advanced 517, advanced-one (IKDC) 513 |
| articles | 390 | 7 | 0 | 0 | 0 | home 1349, female 243, paediatrics 266, anatomy 388, track-progress 252, advanced 650, advanced-one (IKDC) 517 |
| privacy | 1280 | 5 | 0 | 0 | 0 | privacy 649 |
| privacy | 390 | 5 | 0 | 0 | 0 | privacy 498 |
| admin | 1280 | 7 | 0 | 2 | 0 | admin 414, changes 380, requests 570, home with debug 1274, My area with debug 517 |
| admin | 390 | 7 | 0 | 2 | 0 | admin 373, changes 353, requests 462, home with debug 1222, My area with debug 628 |

- **The test:** the synthetic person (made up, answers b a c b b a c b a b, age 45) scored **78, "Good (70–84)"** at both widths. The runner checks the shown score against the site's own `js/score.mjs` with the answers as the page holds them: they agree.
- **What this page sent:** opens from the footer, shows each note before sealing (with `via: synthetic-privacy` and `agent: webdriver`), Pause switches counting off ("nothing is sent", the read note marked "not sent: paused on this device"), Resume switches it on.
- **Debug mode:** `?debug=on` shows a Debug tab; opened, it lists the page's calls (here the two sealed observability notes to dev.send.sgraph.ai).

## Findings for the keeper (cl-8.omkneehealth.mykneescore), not fixes
1. **CSP console error from Google's sign-in script (low).** On pages that load `https://accounts.google.com/gsi/client` (home, when the test opens; My area), the browser logs "Applying inline style violates ... style-src 'self'": Google's script adds a style element (directive `style-src-elem`, gsi/client line 443) and the site's policy blocks it. Nothing visible broke in these runs. Either accept it as known, or allow that one style if the sign-in button needs it.
2. **"Question 1 of 10" over the Drive question (cosmetic).** Before the questions, the "Keep your results in your own Google Drive" step already shows "QUESTION 1 OF 10" and a filled first segment in the progress bar (screenshot `home-test/03-test-gate-1280.png`).
