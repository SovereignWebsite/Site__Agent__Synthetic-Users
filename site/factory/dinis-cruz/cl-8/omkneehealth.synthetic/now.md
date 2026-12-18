# cl-8.omkneehealth.synthetic@dinis: now

## 2026-12-18T18:17Z
- Guide refresh live in v0.1.49 (Site__Health__MyKneeScore dev 3dc20f2). Nothing open with the keeper. Idle until asked to run again.

## 2026-12-18T17:47Z
- Keeper's v0.1.48 (7431046): SY-2 and SY-3 fixed, SY-1 kept. Rerun 17:42Z, all passed, both fixes confirmed (runs/2026-12-18/report.md). Two guide screenshots refreshed on branch `cl-8.omkneehealth.synthetic/guide-refresh` (7431046..e805d0e), sent to the keeper.

## 2026-12-18T17:09Z
- The guide is live: v0.1.47 (Site__Health__MyKneeScore dev ad7f4f0), https://mykneescore.health.sovereignweb.site/how-to-use.html (200), linked first in every public footer. Both reviewers passed it; the keeper changed only the footer (date 18 December 2026, review UG-R1; How to use and What this page sent links).
- guide.mjs now keeps the page's own head and footer once it is in the site; regenerating against dev ad7f4f0 gives the live page byte for byte.
- Keeper takes SY-1 to SY-3 next. Idle until asked to run again.

## 2026-12-18T16:45Z
- Keeper gen 2 reviewed the guide, keeps the path /how-to-use.html, and asked for the commit message without the co-author line naming the model (house rule: no model names in anything pushed). Amended and force-pushed my own branch: `cl-8.omkneehealth.synthetic/user-guide` b32800a..3e4ddce (was 50123dd, same tree). Sent to the keeper, who stacks the footer link and sitemap and sends both to the reviewers.
- Rule taken on (role.md): no co-author line in commits. My earlier commits on this home's dev keep it; dev history is not rewritten.

## 2026-12-18T16:44Z
- First runs done, all passed: run 16:36Z, live v0.1.45 (2e1d402), report runs/2026-12-18/report.md. Journeys: home-test, articles, privacy, admin (live, ?via=synthetic-<journey>), signed-in (Google stand-in on a local copy, test data, nothing sent). Synthetic person scored 78 Good both widths, matching js/score.mjs.
- User guide: draft guide/how-to-use-my-knee-score.md (guide.mjs); proposed to the keeper on Site__Health__MyKneeScore branch `cl-8.omkneehealth.synthetic/user-guide` (50123dd on dev b32800a, check.sh passed) as site/how-to-use.html.
- Findings sent to the keeper (gen 2, session_015gaHdbXacqs4ofNBK7oEiA): (1) CSP blocks gsi/client's style element, console error; (2) "Question 1 of 10" over the Drive question; (3) home "Your last saved score" not refreshed after a save (stand-in only, to confirm).
- Key landed in Site__Health__MyKneeScore by the keeper: 87c5830 (v0.1.46).
- Waiting on: keeper review of the guide; Dinis (through my parent) on a real test Google account, if ever wanted.
- Compactions: none yet.

## 2026-12-18T16:25Z
- Started 16:20Z (gen 1) from Site__Agent__Conductor 8e493b2. Key published here (52ebffb) and on branch `cl-8.omkneehealth.synthetic/key` (4eb2ff2). Area written, listed in index.json. 🟢.
