#!/usr/bin/env python3
"""Option B Contract, Privacy, Track-Separation & SHA-256 Verifier."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main() -> int:
    contract = json.loads((ROOT / "PUBLIC_SURFACE_CONTRACT.json").read_text(encoding="utf-8"))
    route_map = json.loads((ROOT / "URL_COMPAT_ROUTE_MAP.json").read_text(encoding="utf-8"))
    index_path = ROOT / contract["entry_artifact"]["path"]
    raw = index_path.read_bytes()
    html = raw.decode("utf-8")

    # 1. Exact SHA-256 & byte size parity
    sha = hashlib.sha256(raw).hexdigest()
    assert sha == contract["entry_artifact"]["sha256"], f"SHA mismatch: {sha}"
    assert len(raw) == contract["entry_artifact"]["size_bytes"], f"Size mismatch: {len(raw)}"

    # 2. Required views & accessibility table guard
    for v in contract["required_views"]:
        assert f'id="{v["id"]}"' in html, f"Missing view id: {v['id']}"
    assert 'class="table-wrap" tabindex="0" role="region"' in html, "Missing accessible scrollable table-wrap"
    assert "@media (max-width: 350px)" in html, "Missing <=350px responsive guard"

    # 3. Track separation & honest V5 CLOSED_WITH_GAPS invariants
    assert "CLOSED_WITH_GAPS" in html, "Missing CLOSED_WITH_GAPS disclosure"
    assert "0x00_UNSEALED" in html, "Missing 0x00_UNSEALED disclosure"
    assert "LOCKED_OFF" in html, "Missing GATE-0016 LOCKED_OFF track separation"
    assert "RGB=255" in html, "Missing V5 RGB=255 overshoot disclosure"
    assert "bt709" in html, "Missing V5 bt709 VUI disclosure"

    # 4. Privacy & zero-CDN audit
    forbidden = {
        "email": r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        "drive_url": r"docs\.google\.com|drive\.google\.com",
        "external_cdn": r"https?://(?:cdn\.|unpkg\.com|jsdelivr\.net|fonts\.googleapis\.com|cdnjs\.)",
        "vm_path": r"/working_dir/|/tmp/",
        "private_branch_locator": r"research/release-registry-live-parity-v1|d2356d581d0a|6775637ea167|58646e4d3fce",
    }
    for name, pat in forbidden.items():
        hits = re.findall(pat, html)
        assert not hits, f"Forbidden pattern '{name}' found: {hits[:2]}"

    # 5. Route map completeness
    legacy_paths = {r["legacy_path"] for r in route_map["routes"]}
    for required_path in ["/", "/snack.html", "/works.html", "/release-manifest.json"]:
        assert required_path in legacy_paths, f"Missing legacy route: {required_path}"

    # 6. Inline JS syntax check via Node
    m = re.search(r"<script>(.*?)</script>", html, re.S)
    assert m, "Missing inline <script>"
    tmp_js = Path("/tmp/verify_option_b_inline.js")
    tmp_js.write_text(m.group(1), encoding="utf-8")
    res = subprocess.run(["node", "--check", str(tmp_js)], capture_output=True, text=True)
    assert res.returncode == 0, f"JS syntax error: {res.stderr}"

    print(json.dumps({
        "verifier": "verify_option_b_contract.py",
        "status": "PASS",
        "sha256": sha,
        "size_bytes": len(raw),
        "views_checked": len(contract["required_views"]),
        "routes_checked": len(route_map["routes"]),
        "privacy_hits": 0,
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
