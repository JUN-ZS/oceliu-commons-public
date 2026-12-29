#!/usr/bin/env python3
"""Headless Chromium regression: five views x five widths plus direct hash routes."""
from __future__ import annotations

import json
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
VIEWS = ["home", "inquiry", "snack", "works", "mycelium"]
WIDTHS = [320, 390, 768, 1280, 1440]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def main() -> int:
    results = []
    console_errors = []
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0),
        partial(QuietHandler, directory=str(ROOT)),
    )
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    index_url = f"http://127.0.0.1:{server.server_port}/index.html"

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
            try:
                for width in WIDTHS:
                    page = browser.new_page(viewport={"width": width, "height": 844})
                    page.on(
                        "pageerror",
                        lambda err, current_width=width: console_errors.append(
                            f"pageerror@{current_width}: {err}"
                        ),
                    )
                    page.on(
                        "console",
                        lambda msg, current_width=width: console_errors.append(
                            f"console@{current_width}: {msg.text}"
                        )
                        if msg.type == "error"
                        else None,
                    )
                    response = page.goto(index_url, wait_until="networkidle")
                    assert response and response.status == 200
                    page.locator("#view-home.active").wait_for()

                    for view in VIEWS:
                        page.locator(f'.nav-btn[data-view="{view}"]').first.click()
                        page.wait_for_timeout(80)
                        metrics = page.evaluate(
                            """() => ({
                                document: document.documentElement.scrollWidth,
                                body: document.body.scrollWidth,
                                viewport: window.innerWidth
                            })"""
                        )
                        overflow = (
                            metrics["document"] > metrics["viewport"]
                            or metrics["body"] > metrics["viewport"]
                        )
                        results.append(
                            {
                                "width": width,
                                "view": view,
                                "document": metrics["document"],
                                "body": metrics["body"],
                                "viewport": metrics["viewport"],
                                "pass": not overflow,
                            }
                        )
                        assert not overflow, (
                            f"Horizontal overflow at {width}px on {view}: {metrics}"
                        )

                        if view == "works" and width in (320, 390):
                            table = page.locator("#view-works .table-wrap").first
                            assert table.get_attribute("tabindex") == "0"
                            assert table.get_attribute("role") == "region"
                            scroll = table.evaluate(
                                "el => ({scroll:el.scrollWidth,client:el.clientWidth})"
                            )
                            assert scroll["scroll"] >= scroll["client"]

                            page.locator(
                                '#poisonFilters button[data-pg="G16_ALL"]'
                            ).click()
                            assert page.locator(
                                "#poisonList .poison-card"
                            ).count() == 5
                            page.locator(
                                '#poisonFilters button[data-pg="V5_ALL"]'
                            ).click()
                            assert page.locator(
                                "#poisonList .poison-card"
                            ).count() == 6

                    # The in-page SPA history must work from the real HTTP origin.
                    page.goto(index_url + "#home", wait_until="networkidle")
                    page.locator("#view-home.active").wait_for()
                    page.locator('[data-view="snack"]').click()
                    page.locator("#view-snack.active").wait_for()
                    page.go_back()
                    page.locator("#view-home.active").wait_for()
                    assert page.evaluate("() => location.hash") == "#home"
                    page.close()

                direct_routes = []
                for view in VIEWS:
                    page = browser.new_page(viewport={"width": 320, "height": 844})
                    response = page.goto(index_url + "#" + view, wait_until="networkidle")
                    page.locator(f"#view-{view}.active").wait_for()
                    passed = (
                        response is not None
                        and response.status == 200
                        and page.evaluate("() => location.hash") == "#" + view
                    )
                    direct_routes.append({"view": view, "pass": passed})
                    assert passed, f"Direct hash route failed: {view}"
                    page.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)

    assert not console_errors, f"Console/Page errors detected: {console_errors}"
    print(
        json.dumps(
            {
                "suite": "playwright_regression_320_390.py",
                "status": "PASS",
                "matrix_assertions": len(results),
                "widths_tested": WIDTHS,
                "views_tested": VIEWS,
                "responsive_assertions": len(results),
                "direct_hash_routes": len(VIEWS),
                "browser_back": "PASS",
                "console_errors": 0,
                "works_table_a11y_scroll": "PASS",
                "works_v5_vs_gate0016_filter_counts": {
                    "V5_ALL": 6,
                    "G16_ALL": 5,
                },
                "direct_routes": direct_routes,
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
