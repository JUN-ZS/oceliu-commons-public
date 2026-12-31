# OCELIU Commons — Open Inquiry Public Edition

**一份零食，打開整個 Commons。**

一個去身份化、零外部 CDN、可離線閱讀的靜態作品入口。此版本保留原有五個互動視圖，同時把樣式、互動邏輯及結構化資料拆開，讓子模組可以獨立閱讀和維護，而不必引入 bundler、伺服器或第三方 CDN。

## 五個互動視圖

1. **首頁／Open Inquiry Portal**：3D 語義軌道及開放問題入口。
2. **SNACK／零食入口**：Branch A/B/C、2.5D 三層閱讀及七種 BYTE TWIST。
3. **PFWY／《心斷連》V5**：五代演化、六組 V5 原生毒草、五組 GATE-0016 分軌護欄及 20×10 秒中性時間軸。
4. **MYCELIUM／Spore**：本機接收端對帳模擬及本機 JSON 草稿匯出。
5. **非定性公式沙盒**：C/P/S/H 條件演算、G-32 採納率及五層保險反問。

## Repository structure

- index.html — 網站入口
- assets/css/oceliu-commons.css — 視覺樣式
- assets/js/oceliu-data.js — 節點、分支、毒草及保險結構資料
- assets/js/oceliu-commons.js — 互動行為
- data/MODULE_INDEX.json — 模組登記
- modules/ — SNACKS、XDL V5、MYCELIUM、OPEN INQUIRY
- schemas/ — 本機 Spore 輸出契約
- docs/ — 架構、證據、私隱與模組地圖
- tools/ + tests/ — 離線驗證與測試
- archive/ — 保留的歷史材料及舊收據

See docs/MODULE_MAP.md and docs/ARCHITECTURE.md.

## PFWY V5 evidence boundary

V5 MV and GATE-0016/WAVE2-16P are separate tracks. V5 remains disclosed as **CLOSED_WITH_GAPS / 0x00_UNSEALED**; the GATE-0016 still-plate track remains **LOCKED_OFF**. A later track's repair rule must not be described as retroactively implemented in the V5 master. See modules/PFWY/XIN_DUAN_LIAN_V5/README.md.

## Local use and privacy

- Open index.html directly or serve the repository as static files. No build step or external runtime dependency is required.
- Timeline notes are held in the current browser page session and may disappear on reload.
- A Spore JSON draft is generated in the browser. It is not uploaded; the visitor chooses whether to copy or download it.
- This site does not provide account login, server intake, cloud persistence, live Peer Mesh transport, identity verification or remote signing.
- Do not enter personal identifiers, credentials, private Drive links or private source media into public drafts.

The old standalone file oceliu_commons_v5 (1).html is retained unchanged as a historical snapshot; the modular index.html is the active entry point.

## Validation

Run the validator and tests with Python 3.12+ and Node 22+:

    node --check assets/js/oceliu-data.js
    node --check assets/js/oceliu-commons.js
    python tools/validate_public_site.py
    python -m unittest discover -s tests -v

GitHub Actions runs the same structural, local-reference, schema, privacy-pattern and JavaScript syntax checks. These checks do not replace an interactive browser acceptance test or a rights review.

For a repeatable headless interaction smoke (Playwright + Chromium), covering the five views, 3D node/canvas input, the 20-segment XDL reading map, and seven viewport widths from 320px to 1440px. The latest run passed 74 / 74 checks, including the MYCELIUM legacy-fragment anchor; no dependency is added to the site's runtime.

Linux / macOS:

    npm install --prefix /tmp/oceliu-playwright playwright
    /tmp/oceliu-playwright/node_modules/.bin/playwright install chromium
    python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/oceliu-http.log 2>&1 &
    NODE_PATH=/tmp/oceliu-playwright/node_modules BASE_URL=http://127.0.0.1:8000 node tests/browser_smoke.cjs

Windows PowerShell:

    npm install --prefix "$env:TEMP\oceliu-playwright" playwright
    npx --prefix "$env:TEMP\oceliu-playwright" playwright install chromium
    $env:NODE_PATH = "$env:TEMP\oceliu-playwright\node_modules"
    $env:BASE_URL = "http://127.0.0.1:8000"
    python -m http.server 8000
    # In a second PowerShell window:
    node tests/browser_smoke.cjs

See docs/BROWSER_ACCEPTANCE.md for the exact tested commit, full coverage, and limits.

Detailed XDL V5 records are split into TECHNICAL_FORMULAS.md (six formula cards) and POISON_GROUPS.md (all 11 track-labelled groups).

## Public YouTube Release & AI Spec

- Full 13:20 release (PFWY V148.07 10-min explainer + ending 《心斷連》V5 200s MV): https://www.youtube.com/watch?v=OxpUMsUd6Vs
- Direct jump to `10:00` 《心斷連》V5 MV (matches `#view-works` 20×10s timeline): https://www.youtube.com/watch?v=OxpUMsUd6Vs&t=600s
- Plain-text AI / crawler / auditor specification: `/llms.txt` (`https://oceliu-commons-static.vercel.app/llms.txt`)
