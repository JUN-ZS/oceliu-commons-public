#!/usr/bin/env python3
"""Fail-closed verifier for the public Option B surface and compatibility contract."""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
CONTRACT_FILE = ROOT / "PUBLIC_SURFACE_CONTRACT.json"
ROUTE_MAP_FILE = ROOT / "URL_COMPAT_ROUTE_MAP.json"
INDEX_FILE = ROOT / "index.html"

FORBIDDEN_PATTERNS = {
    "email": re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", re.I),
    "drive_url": re.compile(r"(?:docs|drive)\.google\.com", re.I),
    "private_repo": re.compile(r"JUN-ZS/(?:oceliu-commons|oceliu-core)(?:/|$)", re.I),
    "private_commit": re.compile(
        r"(?:d2356d581d0a|6775637ea167|58646e4d3fce)[0-9a-f]*", re.I
    ),
    "private_branch": re.compile(
        r"(?:integration/oceliu-consolidation-v1|research/release-registry-live-parity-v1)",
        re.I,
    ),
    "private_drive_locator": re.compile(r"DRIVE_[A-Z0-9_]{8,}", re.I),
    "runner_path": re.compile(r"(?:/working_dir/|/workspace/|/tmp/)[^\s\"']*", re.I),
    "external_cdn": re.compile(
        r"https?://(?:cdn\.|unpkg\.com|jsdelivr\.net|fonts\.googleapis\.com|cdnjs\.)",
        re.I,
    ),
}
RAW_MEDIA_SUFFIXES = {
    ".mp4", ".mov", ".mkv", ".webm", ".avi", ".wav", ".mp3",
    ".m4a", ".aac", ".flac", ".aiff", ".aif",
}


class HtmlAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids: set[str] = set()
        self.assets: list[tuple[str, str]] = []
        self.inline_style_tags = 0
        self.inline_script_tags = 0
        self.table_region_ok = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])

        if tag == "style":
            self.inline_style_tags += 1
        if tag == "script":
            if not attrs.get("src"):
                if attrs.get("type", "").lower() != "application/ld+json":
                    self.inline_script_tags += 1
            else:
                self.assets.append((tag, attrs["src"]))
        if tag == "link" and attrs.get("href"):
            rel = set(attrs.get("rel", "").lower().split())
            if rel.intersection({"stylesheet", "icon", "preload", "modulepreload"}):
                self.assets.append((tag, attrs["href"]))
        if tag in {"img", "source", "audio", "video", "track"} and attrs.get("src"):
            self.assets.append((tag, attrs["src"]))
        if tag == "video" and attrs.get("poster"):
            self.assets.append((tag, attrs["poster"]))

        classes = set(attrs.get("class", "").split())
        if (
            tag in {"div", "section"}
            and "table-wrap" in classes
            and attrs.get("tabindex") == "0"
            and attrs.get("role") == "region"
        ):
            self.table_region_ok = True


def sha256(raw: bytes) -> str:
    return hashlib.sha256(raw).hexdigest()


def read_json(path: Path) -> dict:
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError(f"{path.name} must contain a JSON object")
    return value


def local_asset_path(raw: str) -> str:
    parsed = urlsplit(raw)
    if parsed.scheme or parsed.netloc or raw.startswith("//"):
        raise ValueError(f"remote runtime asset is forbidden: {raw}")
    path = parsed.path.lstrip("/")
    if not path or path.startswith("../") or "/../" in path:
        raise ValueError(f"unsafe runtime asset path: {raw}")
    return path


def verify_entry_and_modules(contract: dict, parser: HtmlAudit) -> list[str]:
    entry = contract["entry_artifact"]
    if entry.get("path") != "index.html":
        raise ValueError("entry_artifact.path must be index.html")
    raw = INDEX_FILE.read_bytes()
    if len(raw) != entry.get("size_bytes"):
        raise ValueError(f"index.html byte-size mismatch: {len(raw)}")
    actual_sha = sha256(raw)
    if actual_sha != entry.get("sha256"):
        raise ValueError(f"index.html SHA-256 mismatch: {actual_sha}")

    required_assets = contract.get("required_modular_assets", [])
    expected_order = [
        "assets/js/oceliu-data.js",
        "assets/js/oceliu-commons.js",
    ]
    if parser.inline_style_tags or parser.inline_script_tags:
        raise ValueError("inline style/script block remains; keep presentation and behavior in assets/")
    if not parser.table_region_ok:
        raise ValueError("Works table must expose tabindex=0 and role=region")

    found_assets = [local_asset_path(ref) for _, ref in parser.assets]
    asset_refs = {local_asset_path(ref): ref for _, ref in parser.assets}
    required_prefix = contract.get("required_runtime_asset_prefix")
    if required_prefix != "/assets/":
        raise ValueError("runtime module references must use the root-absolute /assets/ prefix")
    for required in required_assets:
        if required not in found_assets:
            raise ValueError(f"required modular asset is not linked by index.html: {required}")
        if not asset_refs[required].startswith(required_prefix):
            raise ValueError(f"deep-route runtime asset must be root-absolute: {required}")
        path = ROOT / required
        if not path.is_file() or path.is_symlink():
            raise ValueError(f"required modular asset missing or symlinked: {required}")

    script_order = [
        local_asset_path(ref)
        for tag, ref in parser.assets
        if tag == "script"
    ]
    if script_order.index(expected_order[0]) >= script_order.index(expected_order[1]):
        raise ValueError("structured data module must load before application behavior")

    html = raw.decode("utf-8")
    for view in contract.get("required_views", []):
        view_id = view.get("id", "")
        if view_id not in parser.ids:
            raise ValueError(f"required view ID missing: {view_id}")

    css = (ROOT / "assets/css/oceliu-commons.css").read_text(encoding="utf-8")
    if "@media (max-width: 350px)" not in css or ".orbital-stage" not in css:
        raise ValueError("320px orbital-stage responsive guard is missing from modular CSS")
    if not parser.table_region_ok:
        raise ValueError("390px Works table accessibility guard is missing")
    if "CLOSED_WITH_GAPS" not in html or "0x00_UNSEALED" not in html:
        raise ValueError("V5 MV audit boundary is missing")
    if "LOCKED_OFF" not in html:
        raise ValueError("GATE-0016 still-image track boundary is missing")
    if "RGB=255" not in html or "bt709" not in html:
        raise ValueError("known V5 decode/VUI observations are missing")

    for script in expected_order:
        result = subprocess.run(
            ["node", "--check", str(ROOT / script)],
            capture_output=True,
            text=True,
            check=False,
        )
        if result.returncode:
            raise ValueError(f"JavaScript syntax failure in {script}: {result.stderr}")

    return found_assets


def verify_route_contract(route_map: dict, js: str) -> int:
    if route_map.get("schema_version") != "1.0.0":
        raise ValueError("URL compatibility map schema_version must be exactly 1.0.0")

    routes = route_map.get("routes")
    observed = route_map.get("observed_production_routes", [])
    if not isinstance(routes, list) or len(routes) != 9:
        raise ValueError("the supplied v1.0.0 compatibility contract must retain exactly nine original routes")
    if not isinstance(observed, list):
        raise ValueError("observed_production_routes must be an array")

    all_routes = routes + observed
    paths = [item.get("legacy_path") for item in all_routes]
    if any(not isinstance(path, str) or not path.startswith("/") for path in paths):
        raise ValueError("every legacy route must have an absolute path")
    if len(paths) != len(set(paths)):
        raise ValueError("duplicate legacy_path in compatibility map")

    view_ids = {"home", "snack", "works", "inquiry", "mycelium"}
    for item in all_routes:
        path = item["legacy_path"]
        target = item.get("target_view")
        strategy = item.get("strategy")
        if item.get("expected_http_status") != 200:
            raise ValueError(f"Option B rewrite/static route must resolve to HTTP 200: {path}")
        if target in view_ids:
            marker = f'"{path}": "{target}"'
            if marker not in js:
                raise ValueError(f"client route resolver does not map {path} to {target}")
            if item.get("target_url") != f"/#{target}":
                raise ValueError(f"SPA target_url mismatch for {path}")
        elif target == "NONE_METADATA":
            if path != "/release-manifest.json" or strategy != "IMMUTABLE_JSON_LIVE_PARITY_ENDPOINT":
                raise ValueError("release-manifest route must remain a direct metadata endpoint")
        elif target == "NONE_STATIC_PAGE":
            if strategy != "DIRECT_SERVE_STATIC_COMPAT_PAGE":
                raise ValueError(f"static compatibility route has an invalid strategy: {path}")
        else:
            raise ValueError(f"unsupported target_view in route map: {path} -> {target}")

    # Ensure the route map points at all views that the contract exposes.
    mapped_views = {item.get("target_view") for item in all_routes}
    if not view_ids.issubset(mapped_views):
        raise ValueError("compatibility map does not cover all five SPA views")
    return len(all_routes)


def main() -> int:
    contract = read_json(CONTRACT_FILE)
    route_map = read_json(ROUTE_MAP_FILE)
    if contract.get("contract_schema_version") != "1.0.0":
        raise ValueError("PUBLIC_SURFACE_CONTRACT schema version must be exactly 1.0.0")
    if contract.get("architecture_mode") != "OPTION_B_SINGLE_WRITER_BY_DOMAIN":
        raise ValueError("public surface is not locked to Option B single-writer-by-domain")
    if contract.get("invariants", {}).get("raw_v5_media_allowed_in_public") is not False:
        raise ValueError("raw V5 media must remain excluded")
    if contract.get("invariants", {}).get("private_repo_locators_allowed_in_public") is not False:
        raise ValueError("private repository locators must remain excluded")

    parser = HtmlAudit()
    html = INDEX_FILE.read_text(encoding="utf-8")
    parser.feed(html)
    assets = verify_entry_and_modules(contract, parser)

    app_js = (ROOT / "assets/js/oceliu-commons.js").read_text(encoding="utf-8")
    route_count = verify_route_contract(route_map, app_js)
    fragment_aliases = route_map.get("fragment_compatibility", [])
    for alias in fragment_aliases:
        if alias.get("target_view") not in {"home", "snack", "works", "inquiry", "mycelium"}:
            raise ValueError("unsupported legacy fragment target view")
        if alias.get("target_fragment") not in parser.ids:
            raise ValueError("legacy fragment target anchor is missing from public SPA")
        if alias.get("target_url") != "/#" + alias["target_fragment"]:
            raise ValueError("legacy fragment target URL mismatch")
        if f'"{alias["target_fragment"]}"' not in app_js:
            raise ValueError("SPA hash resolver does not recognize legacy fragment target")

    scan_paths = [
        INDEX_FILE,
        ROOT / "PUBLIC_SURFACE_CONTRACT.json",
        ROOT / "URL_COMPAT_ROUTE_MAP.json",
        ROOT / "assets/css/oceliu-commons.css",
        ROOT / "assets/js/oceliu-data.js",
        ROOT / "assets/js/oceliu-commons.js",
    ]
    for folder in ("data", "modules", "schemas"):
        base = ROOT / folder
        if base.exists():
            scan_paths.extend(path for path in base.rglob("*") if path.is_file() and not path.is_symlink())
    privacy_hits = []
    for path in scan_paths:
        raw = path.read_bytes()
        text = raw.decode("utf-8", errors="replace")
        for name, pattern in FORBIDDEN_PATTERNS.items():
            if pattern.search(text):
                privacy_hits.append(f"{name}:{path.relative_to(ROOT).as_posix()}")

    media_files = [
        path.relative_to(ROOT).as_posix()
        for folder in ("assets", "data", "modules", "schemas")
        for path in (ROOT / folder).rglob("*")
        if path.is_file() and path.suffix.lower() in RAW_MEDIA_SUFFIXES
    ]
    if privacy_hits:
        raise ValueError("privacy scan hits: " + ", ".join(privacy_hits[:10]))
    if media_files:
        raise ValueError("raw media files are forbidden in public surface: " + ", ".join(media_files[:10]))

    expected_order = [
        "assets/js/oceliu-data.js",
        "assets/js/oceliu-commons.js",
    ]
    print(json.dumps({
        "verifier": "verify_option_b_contract.py",
        "status": "PASS",
        "contract_version": contract["contract_schema_version"],
        "entry_sha256": contract["entry_artifact"]["sha256"],
        "entry_size_bytes": contract["entry_artifact"]["size_bytes"],
        "patch_input_sha256": contract["patch_input_artifact"]["sha256"],
        "views_checked": len(contract["required_views"]),
        "compat_routes_checked": route_count,
        "fragment_aliases_checked": len(fragment_aliases),
        "modular_assets_loaded_in_order": expected_order,
        "privacy_hits": 0,
        "raw_private_media_files": 0,
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print("FAIL: " + str(exc), file=sys.stderr)
        raise SystemExit(1)
