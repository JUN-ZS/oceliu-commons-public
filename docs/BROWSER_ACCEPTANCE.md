# OCELIU Commons — Browser Smoke Receipt

**Date:** 2026-12-29  
**Repository:** JUN-ZS/oceliu-commons-public  
**Branch:** refactor/modular-commons-structure-v1  
**Browser-tested source commit:** 3973110d6f0536da670556c3937249fd1e41a310

## Result

**74 / 74 Node Playwright browser smoke checks passed.** The test ran against the exact source commit above, served locally from 127.0.0.1 in an isolated Vercel sandbox using Playwright and Chromium 161.0.8219.4.

The repeatable test is tests/browser_smoke.cjs. It does not add a dependency to the published site's runtime.

## Coverage

- All five navigation views open: Home, Open Inquiry, SNACK, PFWY / XDL V5, and MYCELIUM.
- All ten 3D relationship node pills are present; selecting a node changes the active state and readout.
- The orbital canvas has non-empty rendered pixels and receives real browser pointer-drag events.
- The brand home control responds to both Enter and Space.
- SNACK Branch A / B / C each changes the displayed branch content.
- XDL poison filters return 6 V5 groups, 2 V5 gap records, 5 GATE-0016 records, and 11 total; V5 CLOSED_WITH_GAPS and GATE-0016 LOCKED_OFF labels remain visible.
- The XDL comparison table can receive keyboard focus.
- The former Network Base #reconciliation deep link is migrated to the canonical MYCELIUM anchor (#mycelium); the anchor exists in the public SPA and the route is covered by the browser smoke.
- The 200-second XDL reading map has 20 selectable ten-second segments. S20 can receive a typed COUNTER_READ; the note stays associated with that segment and is rendered as text rather than executable HTML.
- MYCELIUM receive, replay idempotence, conflicting-byte quarantine, ignored source-claimed ACK, receiver-local ACK, and reset behave as specified by the local simulation.
- Spore draft follows oceliu.local_spore_draft.v1, retains LOCAL_ONLY_NO_PERSONAL_INFO, and downloads as oceliu_local_spore_draft.json.
- G-32 calculates 3 / 4 as 75.0%; the Open Inquiry slider updates its output.
- Five direct SPA hash entry routes and browser Back history were checked.
- Responsive layout was checked at seven viewport widths (320, 360, 390, 430, 768, 1024 and 1440px) across all five views: **35 / 35 checks passed** with no document or body horizontal overflow.
- No console errors, failed requests, or external requests initiated by the page were observed.

## Defects found and corrected

1. The Works view's three-column V5 / GATE-0016 comparison table initially expanded the document to 503px on a 390px viewport. It is now contained in a constrained, horizontally scrollable region with a keyboard focus target and accessible region label.
2. The brand home control had role=button and tabindex=0 but only a mouse click handler. Enter and Space handlers have been added and tested.
3. At 320px, one-column CSS grid fallbacks using 1fr retained intrinsic min-content width. The narrow breakpoints now use minmax(0, 1fr).
4. Long FAIL identifiers inside evidence badges could force a flex item wider than its card. Badges now allow shrinking and emergency wrapping with min-width: 0, max-width: 100% and overflow-wrap: anywhere.

These defects were found by browser tests, not inferred only from static source inspection. The final 74-check rerun passed after the original four responsive / keyboard fixes and the MYCELIUM legacy-fragment anchor migration.

## Additional validation

- node --check — data, behavior, and browser smoke files passed.
- python3 tools/validate_public_site.py — PASS.
- python3 -m unittest discover -s tests -v — 4 / 4 passed.
- Python Playwright responsive regression: **25 / 25** viewport × view checks passed, plus five direct hash routes and browser Back.
- Node Playwright browser smoke: **74 / 74** checks passed on the exact browser-tested source commit above.
- GitHub Actions #72 (52571504166) and #73 (52571514322) — both SUCCESS on exact source HEAD `3973110d6f0536da670556c3937249fd1e41a310`; both `validate` and `browser-smoke` jobs passed. The browser job ran the 25 / 25 Python responsive suite and 74 / 74 Node Playwright suite.
- An independent local rerun on the same checkout HEAD passed `verify_option_b_contract.py` and Node Playwright 74 / 74, with zero page errors, failed requests and external requests.
- `verify_option_b_contract.py` validates the nine legacy route declarations plus the three observed route declarations, their version, the SPA pathname resolver mappings, and the static Network Base / release-manifest route types. It does **not** make HTTP requests to Vercel or prove that the exported host rewrites return HTTP 200; that separate route-adapter / Site-only Exporter gate remains outstanding.
- Runtime CSS / JavaScript asset URLs are root-absolute (`/assets/...`) so legacy deep-path rewrites load the same pinned modules instead of resolving under the old path.

## Boundaries not implied by this receipt

This is an automated Chromium browser smoke across viewport widths, not a full accessibility certification, multi-browser/device matrix, rights clearance, or security audit. Pointer-drag acceptance confirms the canvas receives pointer-move input; it is not a formal 3D visual regression test. The timeline test confirms in-page segment association only; it does not imply remote submission or durable storage after reload.

The tests do not establish live server intake, account identity, remote Spore submission, cryptographic signing, or live Peer Mesh transport. XDL V5 remains CLOSED_WITH_GAPS / 0x00_UNSEALED; GATE-0016 remains a separate LOCKED_OFF reference track.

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
