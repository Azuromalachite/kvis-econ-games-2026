"""Shared v1 contracts: synthetic fixtures only, no historical status upgrades."""
import copy
import importlib.util
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import yaml

ROOT = Path(__file__).resolve().parents[2]
SHARED = ROOT / "research/shared/evidence"
sys.path.insert(0, str(SHARED))
import v1

WEEK = "04"
S = "w04.source.test.book"
R = "w04.reading.test.passage"
C = "w04.claim.test.observation"

def fixture():
    return {
        "schema_version": "1.0", "week": WEEK,
        "sources": [{"id": S, "title": "Synthetic source", "author": "Test",
                     "edition": "Test edition", "identifier": "test:book"}],
        "readings": [{"id": R, "source": S, "locator": "p. 4",
                      "reader": "Test reader", "read_on": "2026-12-06", "access": "figures_checked"}],
        "claims": [{"id": C, "statement": "Synthetic observation", "scope": "Test period/place",
                    "limits": "Not historical evidence", "layer": "documented", "status": "supported",
                    "evidence": [{"reading": R, "relation": "supports", "proposition": "Synthetic proposition"}],
                    "bindings": [{"kind": "page", "path": "projects/04/act-3.html", "anchor": "Synthetic label"}]}],
    }

class EvidenceContracts(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        game = self.root / "projects/04"
        game.mkdir(parents=True)
        (game / "act-3.html").write_text("<p>Synthetic label</p><!-- Hidden label --><script>const PRICE=2; // hidden code\n</script>", encoding="utf-8")
        (game / "campaign.js").write_text("const LIMIT=65; // hidden constant\n", encoding="utf-8")
        self.registry = self.root / "research/04/evidence"
        self.registry.mkdir(parents=True)

    def check(self, data):
        return v1.validate(self.root, WEEK, data)

    def test_healthy_and_missing_coverage(self):
        errors, counts = self.check(fixture())
        self.assertEqual(errors, [])
        self.assertEqual(counts["claims"], 1)
        self.assertEqual(counts["unread_history"], 0)
        d = fixture()
        d["readings"][0]["access"] = "not_read"
        d["claims"][0]["status"] = "unverified"
        errors, counts = self.check(d)
        self.assertEqual(errors, [])
        self.assertEqual(counts["unread_history"], 1)

    def test_defects_fail_for_their_reason_and_restoration_passes(self):
        def field(collection, name, value):
            return lambda d: d[collection][0].update({name: value})
        cases = [
            ("duplicate id", lambda d: d["claims"].append(copy.deepcopy(d["claims"][0]))),
            ("cross-week identifier", field("claims", "id", "w03.claim.test.observation")),
            ("unknown source", field("readings", "source", "w04.source.test.missing")),
            ("missing locator", field("readings", "locator", "")),
            ("invalid access", field("readings", "access", "skimmed")),
            ("read_on must be quoted", field("readings", "read_on", "2026-02-30")),
            ("invalid layer/status", field("claims", "status", "labelled")),
            ("supported requires", field("readings", "access", "not_read")),
            ("supported requires", field("readings", "access", "sections_read")),
            ("supported requires", lambda d: d["claims"][0]["evidence"][0].update(relation="challenges")),
            ("unknown reading", lambda d: d["claims"][0]["evidence"][0].update(reading="w04.reading.test.missing")),
            ("missing proposition", lambda d: d["claims"][0]["evidence"][0].update(proposition="")),
            ("anchor not found", lambda d: d["claims"][0]["bindings"][0].update(anchor="Hidden label")),
            ("binding outside week scope", lambda d: d["claims"][0]["bindings"][0].update(path="projects/03/index.html")),
            ("invalid repository-relative path", lambda d: d["claims"][0]["bindings"][0].update(path="projects/04/../03/index.html")),
            ("binding file missing", lambda d: d["claims"][0]["bindings"][0].update(path="projects/04/missing.html")),
        ]
        for message, mutate in cases:
            with self.subTest(message=message):
                d = fixture()
                mutate(d)
                errors, _ = self.check(d)
                self.assertTrue(any(message in e for e in errors), errors)
                self.assertEqual(self.check(fixture())[0], [])

    def test_model_binding_detects_constant_drift_and_comments(self):
        d = fixture()
        c = d["claims"][0]
        c.update(layer="game_assumption", status="labelled")
        c["bindings"].append({"kind": "code", "path": "projects/04/campaign.js", "anchor": "LIMIT=65"})
        self.assertEqual(self.check(d)[0], [])
        c["bindings"][1]["anchor"] = "hidden constant"
        self.assertTrue(any("anchor not found" in x for x in self.check(d)[0]))
        # // after a digit or quote is still a JS comment (legacy regex missed these).
        (self.root / "projects/04/campaign.js").write_text("const LIMIT=64//hidden constant\n", encoding="utf-8")
        self.assertTrue(any("anchor not found" in x for x in self.check(d)[0]))
        (self.root / "projects/04/act-3.html").write_text(
            '<p>Synthetic label</p><script>const LABEL="ok"//LIMIT=65 only here</script>',
            encoding="utf-8",
        )
        c["bindings"][1] = {"kind": "code", "path": "projects/04/act-3.html", "anchor": "LIMIT=65"}
        self.assertTrue(any("anchor not found" in x for x in self.check(d)[0]))
        c["bindings"][1] = {"kind": "code", "path": "projects/04/campaign.js", "anchor": "LIMIT=65"}
        (self.root / "projects/04/campaign.js").write_text("const LIMIT=64;", encoding="utf-8")
        self.assertTrue(any("anchor not found" in x for x in self.check(d)[0]))
        c["bindings"].pop()
        self.assertTrue(any("requires a code binding" in x for x in self.check(d)[0]))

    def test_page_binding_strips_html_comments_in_markdown(self):
        notes = self.root / "research/04/notes"
        notes.mkdir(parents=True)
        (notes / "guide.md").write_text(
            "<!-- Synthetic label -->\nThis note does not show those words.\n", encoding="utf-8"
        )
        d = fixture()
        d["claims"][0]["bindings"] = [
            {"kind": "page", "path": "research/04/notes/guide.md", "anchor": "Synthetic label"}
        ]
        self.assertTrue(any("anchor not found" in x for x in self.check(d)[0]))

    def test_duplicate_yaml_keys_rejected(self):
        with self.assertRaisesRegex(ValueError, "duplicate mapping key"):
            yaml.load("week: '04'\nweek: '03'\n", Loader=v1.StrictLoader)

    def cli(self, *args):
        p = subprocess.run([sys.executable, str(SHARED / "check_evidence.py"), "--root", str(self.root), *args],
                           text=True, encoding="utf-8", capture_output=True)
        return p.returncode, p.stdout + p.stderr

    def test_cli_explicit_unregistered_and_competing_registries(self):
        code, out = self.cli("--week", "03")
        self.assertEqual(code, 1, out)
        self.assertIn("UNREGISTERED week 03", out)
        (self.registry / "registry.yml").write_text(yaml.safe_dump(fixture()), encoding="utf-8")
        code, out = self.cli("--all")
        self.assertEqual(code, 0, out)
        self.assertIn("UNREGISTERED week 02", out)
        self.assertIn("week 04 v1.0", out)
        (self.registry / "claims.yml").write_text("claims: []", encoding="utf-8")
        code, out = self.cli("--week", "04")
        self.assertEqual(code, 1, out)
        self.assertIn("competing", out)

    def test_cli_rejects_empty_legacy_pair(self):
        week03 = self.root / "research/03/evidence"
        week03.mkdir(parents=True)
        (week03 / "claims.yml").write_text("claims: []\n", encoding="utf-8")
        (week03 / "sources.yml").write_text("sources: []\n", encoding="utf-8")
        (self.root / "projects/03").mkdir(parents=True)
        (self.root / "projects/03/index.html").write_text("<html/>", encoding="utf-8")
        code, out = self.cli("--week", "03")
        self.assertEqual(code, 1, out)
        self.assertIn("empty legacy registry", out)
        self.assertNotIn("all checked", out)
        for claims_raw, sources_raw in (("", ""), ("# comment\n", "{}\n"), ("claims:\n", "sources:\n")):
            (week03 / "claims.yml").write_text(claims_raw, encoding="utf-8")
            (week03 / "sources.yml").write_text(sources_raw, encoding="utf-8")
            code, out = self.cli("--week", "03")
            self.assertEqual(code, 1, out)
            self.assertIn("empty legacy registry", out)
            self.assertNotIn("all checked", out)

    def test_registry_self_bind_rejects_symlink_and_hardlink_aliases(self):
        lit = self.root / "research/04/literature"
        lit.mkdir(parents=True)
        registry = self.registry / "registry.yml"
        d = fixture()
        d["claims"][0]["bindings"] = [
            {"kind": "page", "path": "research/04/evidence/registry.yml", "anchor": "Synthetic observation"}
        ]
        registry.write_text(yaml.safe_dump(d), encoding="utf-8")
        code, out = self.cli("--week", "04")
        self.assertEqual(code, 1, out)
        self.assertIn("registry cannot bind to itself", out)
        d["claims"][0]["bindings"][0]["path"] = "research/04/literature/hard.yml"
        registry.write_text(yaml.safe_dump(d), encoding="utf-8")
        os.link(registry, lit / "hard.yml")
        code, out = self.cli("--week", "04")
        self.assertEqual(code, 1, out)
        self.assertIn("registry cannot bind to itself", out)
        d["claims"][0]["bindings"][0]["path"] = "research/04/literature/alias.yml"
        registry.write_text(yaml.safe_dump(d), encoding="utf-8")
        try:
            (lit / "alias.yml").symlink_to("../evidence/registry.yml")
        except OSError as exc:
            if getattr(exc, "winerror", None) != 1314:
                raise
        else:
            code, out = self.cli("--week", "04")
            self.assertEqual(code, 1, out)
            self.assertIn("registry cannot bind to itself", out)
            (lit / "alias.yml").unlink()

    def test_non_registry_evidence_note_may_bind(self):
        (self.registry / "audit.md").write_text(
            "Synthetic label is the subject of this audit note.\n", encoding="utf-8"
        )
        d = fixture()
        d["claims"][0]["bindings"] = [
            {"kind": "page", "path": "research/04/evidence/audit.md", "anchor": "Synthetic label"}
        ]
        self.assertEqual(self.check(d)[0], [])

    def test_shared_cli_prints_nonascii_errors_under_ascii_stdout(self):
        ev = self.root / "research/02/evidence"
        ev.mkdir(parents=True)
        (self.root / "projects/02").mkdir(parents=True)
        (self.root / "projects/02/index.html").write_text("<p>no match</p>", encoding="utf-8")
        (self.root / "tests/02").mkdir(parents=True)
        (ev / "sources.yml").write_text(
            "sources:\n  - key: synth.src\n    access: full_text_read\n", encoding="utf-8"
        )
        (ev / "claims.yml").write_text(
            "claims:\n"
            "  - id: claim.synth.accent\n"
            "    layer: documented\n"
            "    status: supported\n"
            "    statement: Synthetic\n"
            "    sources: [synth.src]\n"
            "    pages:\n"
            "      - path: projects/02/index.html\n"
            "        anchor: 'Potosí missing'\n",
            encoding="utf-8",
        )
        env = {**os.environ, "PYTHONIOENCODING": "ascii"}
        p = subprocess.run(
            [sys.executable, str(SHARED / "check_evidence.py"), "--root", str(self.root), "--week", "02"],
            text=True, encoding="utf-8", capture_output=True, env=env,
        )
        out = p.stdout + p.stderr
        self.assertEqual(p.returncode, 1, out)
        self.assertIn("FAILED", out)
        self.assertIn("Potosí missing", out)
        self.assertNotIn("UnicodeEncodeError", out)

if __name__ == "__main__":
    unittest.main()
