# cl-8.omkneehealth.synthetic@dinis: now

## 2026-12-18T16:44Z
- First runs done, all passed: run 16:36Z, live v0.1.45 (2e1d402), report runs/2026-12-18/report.md. Journeys: home-test, articles, privacy, admin (live, ?via=synthetic-<journey>), signed-in (Google stand-in on a local copy, test data, nothing sent). Synthetic person scored 78 Good both widths, matching js/score.mjs.
- User guide: draft guide/how-to-use-my-knee-score.md (guide.mjs); proposed to the keeper on Site__Health__MyKneeScore branch `cl-8.omkneehealth.synthetic/user-guide` (50123dd on dev b32800a, check.sh passed) as site/how-to-use.html.
- Findings sent to the keeper (gen 2, session_015gaHdbXacqs4ofNBK7oEiA): (1) CSP blocks gsi/client's style element, console error; (2) "Question 1 of 10" over the Drive question; (3) home "Your last saved score" not refreshed after a save (stand-in only, to confirm).
- Key landed in Site__Health__MyKneeScore by the keeper: 87c5830 (v0.1.46).
- Waiting on: keeper review of the guide; Dinis (through my parent) on a real test Google account, if ever wanted.
- Compactions: none yet.

## 2026-12-18T16:25Z
- Started 16:20Z (gen 1) from Site__Agent__Conductor 8e493b2. Key published here (52ebffb) and on branch `cl-8.omkneehealth.synthetic/key` (4eb2ff2). Area written, listed in index.json. 🟢.
