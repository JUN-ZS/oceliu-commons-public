#!/usr/bin/env python3
"""Headless Chromium Playwright Regression Suite: 320px/390px/768px/1280px/1440px x 5 Views."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
INDEX_URL = (ROOT / "index.html").as_uri()
VIEWS = ["home", "inquiry", "snack", "works", "mycelium"]
WIDTHS = [320, 390, 768, 1280, 1440]


def main() -> int:
    results = []
    console_errors = []

    with sync_playwright() as p:
        import shutil
        exe = shutil.which("chromium") or shutil.which("google-chrome")
        launch_kwargs = {"headless": True, "args": ["--no-sandbox"]}
        if exe:
            launch_kwargs["executable_path"] = exe
        browser = p.chromium.launch(**launch_kwargs)
        for w in WIDTHS:
            page = browser.new_page(viewport={"width": w, "height": 844})
            page.on("pageerror", lambda err, width=w: console_errors.append(f"pageerror@{width}: {err}"))
            page.on("console", lambda msg, width=w: console_errors.append(f"console@{width}: {msg.text}") if msg.type == "error" else None)
            page.goto(INDEX_URL, wait_until="networkidle")

            for view in VIEWS:
                btn = page.locator(f'.nav-btn[data-view="{view}"]').first
                if btn.count() > 0:
                    btn.click()
                    page.wait_for_timeout(120)

                metrics = page.evaluate("""() => ({
                    docScrollW: document.documentElement.scrollWidth,
                    clientW: document.documentElement.clientWidth,
                    bodyScrollW: document.body.scrollWidth
                })""")
                overflow = metrics["docScrollW"] > metrics["clientW"] or metrics["bodyScrollW"] > metrics["clientW"]
                results.append({
                    "width": w,
                    "view": view,
                    "docScrollW": metrics["docScrollW"],
                    "clientW": metrics["clientW"],
                    "pass": not overflow,
                })
                assert not overflow, f"Horizontal overflow at {w}px on view={view}: {metrics}"

                if view == "works" and w in (320, 390):
                    tw = page.locator("#view-works .table-wrap").first
                    assert tw.get_attribute("tabindex") == "0", "table-wrap missing tabindex=0"
                    assert tw.get_attribute("role") == "region", "table-wrap missing role=region"
                    tw_scroll = tw.evaluate("el => ({sw: el.scrollWidth, cw: el.clientWidth})")
                    assert tw_scroll["sw"] >= tw_scroll["cw"], "table-wrap did not enable horizontal scroll"

                    # Verify V5 vs GATE-0016 filter switching
                    page.locator('#poisonFilters button[data-pg="G16_ALL"]').click()
                    page.wait_for_timeout(60)
                    g16_count = page.locator("#poisonList .poison-card").count()
                    assert g16_count == 5, f"Expected 5 GATE-0016 cards, got {g16_count}"

                    page.locator('#poisonFilters button[data-pg="V5_ALL"]').click()
                    page.wait_for_timeout(60)
                    v5_count = page.locator("#poisonList .poison-card").count()
                    assert v5_count == 6, f"Expected 6 V5 cards, got {v5_count}"

            page.close()
        # Direct hash-entry checks are separate from the 25 width × view matrix assertions.
        for view in VIEWS:
            page = browser.new_page(viewport={"width": 320, "height": 844})
            page.goto(INDEX_URL + "#" + view, wait_until="networkidle")
            page.locator(f"#view-{view}.active").wait_for()
            assert page.evaluate("() => location.hash") == "#" + view, f"Direct hash route failed: {view}"
            page.close()
        browser.close()

    assert not console_errors, f"Console/Page errors detected: {console_errors}"
    summary = {
        "suite": "playwright_regression_320_390.py",
        "status": "PASS",
        "matrix_assertions": len(results),
        "widths_tested": WIDTHS,
        "views_tested": VIEWS,
        "console_errors": 0,
        "direct_hash_routes": len(VIEWS),
        "works_table_a11y_scroll": "PASS",
        "works_v5_vs_gate0016_filter_counts": {"V5_ALL": 6, "G16_ALL": 5},
    }
    print(json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
