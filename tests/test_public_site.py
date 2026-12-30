import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from validate_public_site import check


class PublicSiteTests(unittest.TestCase):
    def test_static_site_validation(self):
        self.assertEqual(check(), [])

    def test_runtime_modules_use_root_absolute_urls_for_legacy_rewrites(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="/assets/css/oceliu-commons.css"', index)
        self.assertIn('src="/assets/js/oceliu-data.js"', index)
        self.assertIn('src="/assets/js/oceliu-commons.js"', index)
        self.assertLess(
            index.index('src="/assets/js/oceliu-data.js"'),
            index.index('src="/assets/js/oceliu-commons.js"'),
        )

    def test_five_existing_views_are_indexed(self):
        data = json.loads((ROOT / "data/MODULE_INDEX.json").read_text(encoding="utf-8"))
        self.assertEqual(
            {item["runtime_id"] for item in data["views"]},
            {"view-home", "view-snack", "view-works", "view-mycelium", "view-inquiry"},
        )

    def test_v5_and_gate_0016_are_separate(self):
        data_js = (ROOT / "assets/js/oceliu-data.js").read_text(encoding="utf-8")
        self.assertIn('track: "V5_GAP"', data_js)
        self.assertIn('track: "G16"', data_js)
        self.assertIn('status: "PARTIAL_UNRESOLVED"', data_js)
        docs = (ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/README.md").read_text(encoding="utf-8")
        self.assertIn("CLOSED_WITH_GAPS", docs)
        self.assertIn("LOCKED_OFF", docs)
        formula_cards = (ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/TECHNICAL_FORMULAS.md").read_text(encoding="utf-8")
        poison_ledger = (ROOT / "modules/PFWY/XIN_DUAN_LIAN_V5/POISON_GROUPS.md").read_text(encoding="utf-8")
        self.assertIn("TECH 06", formula_cards)
        self.assertEqual(poison_ledger.count("\n## "), 11)
        self.assertIn("PG-05", poison_ledger)

    def test_spore_is_local_only_contract(self):
        schema = json.loads((ROOT / "schemas/local-spore-draft.schema.json").read_text(encoding="utf-8"))
        self.assertEqual(schema["properties"]["privacy_mode"]["const"], "LOCAL_ONLY_NO_PERSONAL_INFO")
        self.assertEqual(schema["properties"]["author_identity"]["const"], "ANONYMOUS_OPTIONAL")


if __name__ == "__main__":
    unittest.main()
