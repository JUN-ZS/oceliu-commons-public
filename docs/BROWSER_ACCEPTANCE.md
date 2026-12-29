# OCELIU Commons — Browser Smoke Receipt

**Date:** 2026-12-29  
**Repository:** JUN-ZS/oceliu-commons-public  
**Branch:** refactor/modular-commons-structure-v1  
**Browser-tested source commit:** 6caad03ab6fbb40c776756b39bef4447e107a0c4

## Result

**29 / 29 browser smoke checks passed.** The test ran against the exact source commit above, served locally from 127.0.0.1 in an isolated Vercel sandbox using Playwright and Chromium 161.0.8219.4.

The repeatable test is tests/browser_smoke.cjs. It does not add a dependency to the published site's runtime.

## Coverage

- All five navigation views open: Home, Open Inquiry, SNACK, PFWY / XDL V5, and MYCELIUM.
- The brand home control responds to both Enter and Space.
- SNACK Branch A / B / C each changes the displayed branch content.
- XDL poison filters return 6 V5 groups, 2 V5 gap records, 5 GATE-0016 records, and 11 total; V5 CLOSED_WITH_GAPS and GATE-0016 LOCKED_OFF labels remain visible.
- The XDL comparison table can receive keyboard focus.
- MYCELIUM receive, replay idempotence, conflicting-byte quarantine, ignored source-claimed ACK, receiver-local ACK, and reset behave as specified by the local simulation.
- Spore draft follows oceliu.local_spore_draft.v1, retains LOCAL_ONLY_NO_PERSONAL_INFO, and downloads as oceliu_local_spore_draft.json.
- G-32 calculates 3 / 4 as 75.0%; the Open Inquiry slider updates its output.
- Each view was checked at 390 × 844. All five had documentElement.scrollWidth === innerWidth === 390.
- No console errors, failed requests, or external requests initiated by the page were observed.

## Defects found and corrected

1. The Works view's three-column V5 / GATE-0016 comparison table initially expanded the document to 503px on a 390px viewport. It is now contained in a constrained, horizontally scrollable region with a keyboard focus target and accessible region label.
2. The brand home control had role=button and tabindex=0 but only a mouse click handler. Enter and Space handlers have been added and tested.

Both defects were found by browser tests, not inferred from static source inspection.

## Additional validation

- node --check — data, behavior, and browser smoke files passed.
- python3 tools/validate_public_site.py — PASS.
- python3 -m unittest discover -s tests -v — 4 / 4 passed.
- GitHub Actions run #10 (52553984580) — success on browser-tested source commit 6caad03ab6fbb40c776756b39bef4447e107a0c4. This is the repository's static / syntax / Python test workflow; it does not run Playwright. The browser smoke was run separately in the isolated sandbox.

## Boundaries not implied by this receipt

This is an automated browser smoke, not a full accessibility certification, cross-browser/device matrix, rights clearance, or security audit. It does not establish live server intake, account identity, remote Spore submission, cryptographic signing, or live Peer Mesh transport. XDL V5 remains CLOSED_WITH_GAPS / 0x00_UNSEALED; GATE-0016 remains a separate LOCKED_OFF reference track.

The test does not approve publication of private source media or any other asset whose rights have not been cleared. No deployment or merge to main is implied by this receipt.

## Re-run

From the repository root, install Playwright separately, start a local static server, then run:

~~~sh
npm install --prefix /tmp/oceliu-playwright playwright
/tmp/oceliu-playwright/node_modules/.bin/playwright install chromium
python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/oceliu-http.log 2>&1 &
NODE_PATH=/tmp/oceliu-playwright/node_modules BASE_URL=http://127.0.0.1:8000 node tests/browser_smoke.cjs
~~~

The site itself remains static and has no Playwright runtime dependency.
