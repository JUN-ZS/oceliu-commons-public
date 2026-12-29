#!/usr/bin/env python3
"""Offline structural/privacy-pattern checks for the OCELIU public static site."""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
WEB_FILES = (
    ROOT / "index.html",
    ROOT / "assets/css/oceliu-commons.css",
    ROOT / "assets/js/oceliu-data.js",
    ROOT / "assets/js/oceliu-commons.js",
)
REQUIRED = (
    ROOT / "data/MODULE_INDEX.json",
    ROOT / "schemas/local-spore-draft.schema.json",
    ROOT / "modules/SNACKS/README.md",
    ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/README.md",
    ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/TECHNICAL_FORMULAS.md",
    ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/POISON_GROUPS.md",
    ROOT / "modules/MYCELIUM/README.md",
    ROOT / "modules/OPEN_INQUIRY/README.md",
)
CDN_RE = re.compile(
    r"https?://(?:cdn\.|cdnjs\.|unpkg\.|cdn\.jsdelivr\.net|fonts\.googleapis\.com)",
    re.IGNORECASE,
)
EMAIL_RE = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)
DRIVE_RE = re.compile(r"https?://drive\.google\.com/(?:file/d|drive/folders)/", re.IGNORECASE)
WINDOWS_USER_RE = re.compile(r"[A-Z]:\\Users\\[^\\\s]+", re.IGNORECASE)


class References(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.values: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for key, value in attrs:
            if value and key.lower() in {"src", "href"}:
                self.values.append((key.lower(), value.strip()))


def check() -> list[str]:
    errors: list[str] = []
    for path in (*WEB_FILES, *REQUIRED):
        if not path.is_file():
            errors.append(f"missing required file: {path.relative_to(ROOT)}")
    if errors:
        return errors

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    parser = References()
    parser.feed(index)
    for kind, value in parser.values:
        parts = urlsplit(value)
        if parts.scheme or parts.netloc or value.startswith(("#", "data:", "mailto:", "tel:", "javascript:")):
            continue
        if not parts.path:
            continue
        local = (ROOT / unquote(parts.path.lstrip("/"))).resolve()
        if ROOT.resolve() not in local.parents and local != ROOT.resolve():
            errors.append(f"path escapes repository root: {value}")
        elif not local.is_file():
            errors.append(f"broken local {kind}: {value}")

    assets = "\n".join(path.read_text(encoding="utf-8") for path in WEB_FILES)
    for label, pattern in (
        ("external CDN reference", CDN_RE),
        ("email-like string", EMAIL_RE),
        ("Google Drive locator", DRIVE_RE),
        ("Windows user path", WINDOWS_USER_RE),
    ):
        if pattern.search(assets):
            errors.append(f"pattern scan hit: {label}")

    required_runtime_refs = [
        ("href", "/assets/css/oceliu-commons.css"),
        ("src", "/assets/js/oceliu-data.js"),
        ("src", "/assets/js/oceliu-commons.js"),
    ]
    for ref in required_runtime_refs:
        if ref not in parser.values:
            errors.append(f"required root-absolute runtime asset is not referenced: {ref[1]}")
    script_refs = [value for kind, value in parser.values if kind == "src" and value.endswith(".js")]
    data_ref = "/assets/js/oceliu-data.js"
    app_ref = "/assets/js/oceliu-commons.js"
    if data_ref in script_refs and app_ref in script_refs:
        if script_refs.index(data_ref) >= script_refs.index(app_ref):
            errors.append("structured data script is not loaded before application behavior")
    if "<style" in index.lower() or "<script>" in index.lower():
        errors.append("inline style or inline script remains in index.html")

    try:
        module_index = json.loads((ROOT / "data/MODULE_INDEX.json").read_text(encoding="utf-8"))
        if module_index.get("schema_version") != "oceliu.module-index.v1":
            errors.append("unexpected module index schema_version")
        if len(module_index.get("views", [])) != 5:
            errors.append("module index must list the five existing runtime views")
        if len(module_index.get("modules", [])) < 4:
            errors.append("module index is missing one or more module records")
    except Exception as exc:
        errors.append(f"module index JSON invalid: {exc}")

    try:
        spore = json.loads((ROOT / "schemas/local-spore-draft.schema.json").read_text(encoding="utf-8"))
        expected = {
            "schema", "record_type", "target_ref", "privacy_mode", "author_identity",
            "created_at_utc", "content", "segment_readings_attached",
        }
        if set(spore.get("required", [])) != expected:
            errors.append("Spore schema required fields do not match the current client export")
        if spore.get("properties", {}).get("schema", {}).get("const") != "oceliu.local_spore_draft.v1":
            errors.append("Spore schema does not identify the current local draft version")
    except Exception as exc:
        errors.append(f"Spore JSON schema invalid: {exc}")

    data_js = (ROOT / "assets/js/oceliu-data.js").read_text(encoding="utf-8")
    poison_ids = re.findall(r'\bid:\s*"(V5-[A-Z0-9-]+|PG-\d+)"', data_js)
    if len(poison_ids) != 11 or len(set(poison_ids)) != 11:
        errors.append(f"expected 11 unique poison-group records, found {len(set(poison_ids))}")
    if not all(token in data_js for token in ("V5-GAPS", "PG-01", "PG-05")):
        errors.append("V5/GATE-0016 track boundary records are incomplete")
    return errors


if __name__ == "__main__":
    failures = check()
    if failures:
        print("OCELIU PUBLIC SITE VALIDATION: FAIL")
        for failure in failures:
            print(f"- {failure}")
        sys.exit(1)
    print("OCELIU PUBLIC SITE VALIDATION: PASS")
    print(f"- required web assets: {len(WEB_FILES)}")
    print(f"- module documentation: {len(REQUIRED)}")
    print("- local references / JSON contracts / privacy patterns: PASS")
