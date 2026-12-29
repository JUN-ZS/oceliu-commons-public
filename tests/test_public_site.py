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

    def test_spore_is_local_only_contract(self):
        schema = json.loads((ROOT / "schemas/local-spore-draft.schema.json").read_text(encoding="utf-8"))
        self.assertEqual(schema["properties"]["privacy_mode"]["const"], "LOCAL_ONLY_NO_PERSONAL_INFO")
        self.assertEqual(schema["properties"]["author_identity"]["const"], "ANONYMOUS_OPTIONAL")


if __name__ == "__main__":
    unittest.main()
