# OCELIU Commons — Browser Smoke Receipt

**Date:** 2026-12-29  
**Repository:** JUN-ZS/oceliu-commons-public  
**Branch:** refactor/modular-commons-structure-v1  
**Browser-tested source commit:** 51525aee23ddcd7282b020a9be2ba1e2e597c9f9

## Result

**26 / 26 browser smoke checks passed.** The smoke was run against the exact source commit above, served locally from 127.0.0.1 in an isolated Vercel sandbox using Playwright and Chromium 161.0.8219.4.

The repeatable test is tests/browser_smoke.cjs. It does not add a dependency to the published site's runtime.

## Coverage

- All five navigation views open: Home, Open Inquiry, SNACK, PFWY / XDL V5, and MYCELIUM.
- SNACK Branch A / B / C each changes the displayed branch content.
- XDL poison filters return 6 V5 groups, 2 V5 gap records, 5 GATE-0016 records, and 11 total; V5 CLOSED_WITH_GAPS and GATE-0016 LOCKED_OFF labels remain visible.
- MYCELIUM receive, replay idempotence, conflicting-byte quarantine, ignored source-claimed ACK, receiver-local ACK, and reset all behave as specified by the local simulation.
- Spore draft follows oceliu.local_spore_draft.v1, retains LOCAL_ONLY_NO_PERSONAL_INFO, and downloads as oceliu_local_spore_draft.json.
- G-32 calculates 3 / 4 as 75.0%; the Open Inquiry slider updates its output.
- Each of the five views was checked at 390 × 844. All had documentElement.scrollWidth === innerWidth === 390.
- No console errors, failed requests, or external runtime network requests were observed.

## Defect found and corrected

The first mobile pass exposed a real defect in the Works view: the three-column V5 / GATE-0016 comparison table expanded the document to 503px on a 390px viewport.

The table now sits in a constrained, horizontally scrollable region. The wrapper has a keyboard focus target and an accessible region label. The rerun passed for all five views.

## Additional validation

- node --check — data, behavior, and browser smoke files passed.
- python3 tools/validate_public_site.py — PASS.
- python3 -m unittest discover -s tests -v — 4 / 4 passed.
- GitHub Actions run #7 (52553568611) — success on the browser-tested source commit 51525aee23ddcd7282b020a9be2ba1e2e597c9f9.

## Boundaries not implied by this receipt

This is an automated browser smoke, not a full accessibility certification, cross-browser/device matrix, rights clearance, or security audit. It does not establish live server intake, account identity, remote Spore submission, cryptographic signing, or live Peer Mesh transport. XDL V5 remains CLOSED_WITH_GAPS / 0x00_UNSEALED; GATE-0016 remains a separate LOCKED_OFF reference track.

The test does not approve publication of private source media or any other asset whose rights have not been cleared. No deployment or merge to main is implied by this receipt.

## Re-run

From the repository root, install Playwright separately, start a local static server, then run:

~~~sh
npm install --no-save playwright
npx playwright install chromium
python3 -m http.server 8000
BASE_URL=http://127.0.0.1:8000 node tests/browser_smoke.cjs
~~~

The site itself remains static and has no Playwright runtime dependency.
