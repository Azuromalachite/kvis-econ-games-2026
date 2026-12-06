"""Synthetic, local tests; no game execution or network."""
import copy
import importlib.util
import json
import subprocess
import tempfile
import unittest
import unittest.mock
from pathlib import Path

SPEC = importlib.util.spec_from_file_location('rep', Path(__file__).resolve().parents[2] / 'research/shared/reproducibility/rep.py')
rep = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(rep)


class Contracts(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / 'repo'
        self.root.mkdir()
        for name in ('model.py', 'run.py', 'protocol.md'):
            (self.root / name).write_bytes((name + '\n').encode())
        def git(*args):
            return subprocess.check_output(['git', '-C', str(self.root), *args]).decode().strip()
        git('init', '-q')
        git('add', '.')
        git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture')
        self.sha = git('rev-parse', 'HEAD')
        self.m = dict(schema_version='1.0', study_id='synthetic', snapshot=self.sha, status='exploratory',
                      analysis_type='synthetic', prior_results_known=True, runtime_reference={'python': 'fixture'},
                      randomness={'algorithm': 'fixture', 'pairing': 'same world', 'seed_groups': {'train': [1, 2], 'test': [3]}},
                      counts={'one': {'attempted': 3, 'completed': 2, 'failed': 1, 'excluded': 0, 'denominator': 2, 'positive': 1, 'negative': 1, 'zero': 0}},
                      accounting='synthetic', metrics={'net': {'unit': 'coins'}}, model='model.py', harness='run.py', gaps=[],
                      context=[{'role': 'pre-registration', 'path': 'protocol.md', 'commit': self.sha, 'git_blob': rep.blob((self.root/'protocol.md').read_bytes())}],
                      files=[{'path': name, 'sha256': rep.digest((self.root/name).read_bytes())} for name in ('model.py', 'run.py')],
                      comparison={'mode': 'json-fields', 'expected': {'score': 2.0}, 'absolute_tolerances': {'/score': .1}})

    def test_integrity_and_living_protocol(self):
        self.assertTrue(rep.check_integrity(self.root, self.m)['complete'])
        (self.root / 'protocol.md').write_text('later amendment')
        self.assertTrue(rep.check_integrity(self.root, self.m)['complete'])
        (self.root / 'model.py').write_bytes(b'drift')
        self.assertIn('SHA-256'.lower(), rep.check_integrity(self.root, self.m)['errors'][0].lower().replace('sha256','sha-256'))
        (self.root / 'model.py').write_bytes(b'model.py\n')
        self.assertTrue(rep.check_integrity(self.root, self.m)['complete'])

    def test_unavailable_context_and_bad_blob_are_distinct(self):
        m = copy.deepcopy(self.m)
        m['context'][0]['commit'] = 'a' * 40
        q = rep.check_integrity(self.root, m)
        self.assertFalse(q['complete']); self.assertFalse(q['errors']); self.assertTrue(q['unavailable'])
        m = copy.deepcopy(self.m); m['context'][0]['git_blob'] = 'b' * 40
        q = rep.check_integrity(self.root, m)
        self.assertTrue(q['errors']); self.assertFalse(q['unavailable'])
        m['context'][0]['path'] = 'missing.md'
        self.assertIn('path absent', rep.check_integrity(self.root, m)['errors'][0])
        # Blob object deleted under a live commit is unavailable context (exit 2), not path-absent.
        m = copy.deepcopy(self.m)
        blob_id = m['context'][0]['git_blob']
        obj = self.root / '.git' / 'objects' / blob_id[:2] / blob_id[2:]
        self.assertTrue(obj.is_file())
        obj.chmod(0o666)
        obj.unlink()
        q = rep.check_integrity(self.root, m)
        self.assertFalse(q['complete'])
        self.assertFalse(q['errors'])
        self.assertTrue(any('unavailable' in u for u in q['unavailable']))

    def test_metadata_defects(self):
        cases = [
            ('count reconciliation', lambda m: m['counts']['one'].update(attempted=4)),
            ('signed counts mismatch', lambda m: m['counts']['one'].update(positive=0)),
            ('denominator exceeds', lambda m: m['counts']['one'].update(denominator=3)),
            ('invalid counts', lambda m: m['counts']['one'].update(failed=True)),
            ('overlapping seed', lambda m: m['randomness']['seed_groups'].update(test=[2])),
            ('missing randomness', lambda m: m['randomness'].update(pairing='')),
            ('duplicate inventory', lambda m: m['files'].append(m['files'][0])),
            ('invalid SHA-256', lambda m: m['files'][0].update(sha256='bad')),
            ('model/harness absent', lambda m: m.update(harness='other.py')),
            ('protocol missing', lambda m: m['context'][0].update(role='other')),
            ('independent receipt', lambda m: m.update(status='reproduced')),
            ('independent receipt', lambda m: m.update(status='reproduced', independent_receipt=True)),
            ('independent receipt', lambda m: m.update(status='reproduced', independent_receipt='')),
            ('unused tolerance', lambda m: m['comparison']['absolute_tolerances'].update({'/typo': .1})),
        ]
        for reason, mutate in cases:
            with self.subTest(reason=reason):
                m = copy.deepcopy(self.m); mutate(m)
                with self.assertRaisesRegex(ValueError, reason): rep.validate(m)
                rep.validate(self.m)

    def test_paths(self):
        for path in ('../x', '/x', 'a/../x', 'C:/x', 'a\\b', 'a//b'):
            with self.subTest(path=path), self.assertRaises(ValueError): rep.path_in(self.root, path)
        outside = self.root.parent / 'outside'; outside.write_text('secret')
        try:
            (self.root / 'link').symlink_to(outside)
        except OSError as exc:
            if getattr(exc, 'winerror', None) != 1314:
                raise
        else:
            with self.assertRaisesRegex(ValueError, 'escapes'): rep.path_in(self.root, 'link')

    def test_selected_json_exact_and_tolerance(self):
        e = {'rows': [{'n': 2, 'mean': 1.25}], 'flag': True}
        a = {'rows': [{'n': 2, 'mean': 1.26, 'other': 'ok'}], 'flag': True, 'runtime': 'other'}
        rep.compare(e, a, {'/rows/0/mean': .02})
        with self.assertRaisesRegex(ValueError, 'value mismatch'): rep.compare(e, a)
        with self.assertRaisesRegex(ValueError, 'numeric mismatch'): rep.compare(e, a, {'/rows/0/mean': .001})
        a['flag'] = 1
        with self.assertRaisesRegex(ValueError, 'type mismatch'): rep.compare(e, a, {'/rows/0/mean': .02})
        with self.assertRaisesRegex(ValueError, 'array mismatch'): rep.compare([1], [1, 2])
        with self.assertRaisesRegex(ValueError, 'missing field'): rep.compare({'x': 1}, {})

    def test_json_strict(self):
        p = self.root / 'input.json'
        for s in ('{"x":1,"x":2}', '{"x":NaN}', '{"x":1e400}'):
            p.write_text(s)
            with self.assertRaises(ValueError): rep.load(p)

    def test_execution_refuses_inside_and_nonempty(self):
        with self.assertRaisesRegex(ValueError, 'outside checkout'): rep.reproduce(self.root, self.m, self.root/'out')
        out = self.root.parent/'out'; out.mkdir(); (out/'existing').write_text('x')
        with self.assertRaisesRegex(ValueError, 'empty'): rep.reproduce(self.root, self.m, out)

    def test_successful_and_failed_native_receipts(self):
        folder = self.root / rep.WAGE
        folder.mkdir(parents=True)
        runner = folder / 'run.py'
        retained = folder / 'summary.json'
        retained.write_bytes(b'expected\n')
        m = copy.deepcopy(self.m)
        m['study_id'] = 'w02-wage-food'
        m['harness'] = runner.relative_to(self.root).as_posix()
        m['comparison'] = {'mode': 'native-byte', 'outputs': [retained.relative_to(self.root).as_posix()]}
        for good in (True, False):
            payload = b'expected\n' if good else b'wrong\n'
            runner.write_text('from pathlib import Path\nimport sys\nout=Path(sys.argv[-1])\nout.mkdir()\n(out / "summary.json").write_bytes(' + repr(payload) + ')\n', encoding='utf-8')
            m['files'] = [dict(path=p.relative_to(self.root).as_posix(), sha256=rep.digest(p.read_bytes())) for p in (self.root/'model.py', runner, retained)]
            out = self.root.parent / ('good' if good else 'bad')
            q = rep.reproduce(self.root, m, out)
            self.assertEqual(q['matched'], good)
            self.assertEqual(rep.load(out/'receipt.json'), q)
            self.assertEqual(q['status'], 'exploratory')
            self.assertEqual(q['contract_sha256'], rep.digest(rep.dump(m).encode('utf-8')))
            self.assertEqual(q['verifier_sha256'], rep.digest(Path(rep.__file__).read_bytes()))
            self.assertTrue(q['post_inputs']['complete'])
            if not good:
                self.assertIn('reproduced output mismatch', q['errors'][0])

    def test_runtime(self):
        self.assertTrue(rep.runtime()['python'])
        self.assertEqual(len(rep.runtime()['stdlib_source_sha256']['random.py']), 64)

    def test_catalog_scoped_to_root(self):
        """--root must use that checkout's pilots.json, not the invoking script's copy."""
        cat_dir = self.root / 'research/shared/reproducibility'
        cat_dir.mkdir(parents=True)
        (cat_dir / 'pilots.json').write_text('{"other": {"manifest": "missing.json"}}\n', encoding='utf-8')
        self.assertEqual(rep.catalog_path(self.root), (cat_dir / 'pilots.json').resolve())
        with self.assertRaises(KeyError):
            rep.manifest(self.root, 'w02-wage-food')
        # Foreign catalog with a wrong wage blob must still be enforceable when passed explicitly,
        # and the default path must not silently fall back to the module location.
        foreign = Path(rep.__file__).resolve().parent / 'pilots.json'
        self.assertTrue(foreign.is_file())
        self.assertNotEqual(foreign.resolve(), rep.catalog_path(self.root))

    def test_reproduce_honours_native_byte_mode(self):
        """json-fields study_id must not certify native-byte without regenerating outputs."""
        atlas = self.root / rep.ATLAS
        atlas.mkdir(parents=True)
        retained = self.root / 'retained.txt'
        retained.write_bytes(b'pinned\n')
        runner = atlas / 'run.cjs'
        runner.write_text("console.log(JSON.stringify({ok:true,node:process.version,hashes:{}}));\n", encoding='utf-8')
        m = copy.deepcopy(self.m)
        m['study_id'] = 'w04-current-atlas'
        m['harness'] = runner.relative_to(self.root).as_posix()
        m['comparison'] = {'mode': 'native-byte', 'outputs': [retained.relative_to(self.root).as_posix()],
                           'expected': {'ok': True}}
        m['files'] = [dict(path=p.relative_to(self.root).as_posix(), sha256=rep.digest(p.read_bytes()))
                      for p in (self.root / 'model.py', runner, retained)]
        out = self.root.parent / 'mode-cross'
        real_run = subprocess.run
        def fake_run(argv, *args, **kwargs):
            if argv and argv[0] == 'node':
                return subprocess.CompletedProcess(argv, 0, b'{"ok":true,"node":"v0","hashes":{}}\n', b'')
            return real_run(argv, *args, **kwargs)
        with unittest.mock.patch.object(rep.subprocess, 'run', side_effect=fake_run):
            q = rep.reproduce(self.root, m, out)
        self.assertEqual(q.get('exit_code'), 0)
        self.assertFalse(q['matched'])
        self.assertTrue(any('reproduced output' in e or 'No such file' in e for e in q['errors']))
        self.assertTrue(any('retained.txt' in e for e in q['errors']))

    def test_study_id_harness_pin_and_checkout_write_guard(self):
        cat_dir = self.root / 'research/shared/reproducibility'
        cat_dir.mkdir(parents=True)
        bad = copy.deepcopy(self.m)
        bad['study_id'] = 'w02-wage-food'
        (cat_dir / 'bad.json').write_text(rep.dump(bad), encoding='utf-8')
        (cat_dir / 'pilots.json').write_text(json.dumps({'w04-current-atlas': {'manifest': 'research/shared/reproducibility/bad.json'}}), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'study_id mismatch'):
            rep.manifest(self.root, 'w04-current-atlas')
        # Harness path must match the approved pilot harness before execution.
        bad_out = self.root.parent / 'bad-harness'
        with self.assertRaisesRegex(ValueError, 'harness mismatch'):
            rep.reproduce(self.root, bad, bad_out)
        self.assertFalse(bad_out.exists())
        # Unpinned checkout writes during native execution must fail matched.
        folder = self.root / rep.WAGE
        folder.mkdir(parents=True)
        runner = folder / 'run.py'
        retained = folder / 'summary.json'
        retained.write_bytes(b'ok\n')
        runner.write_text('from pathlib import Path\nimport sys\nout=Path(sys.argv[-1]); out.mkdir()\n(out/"summary.json").write_bytes(b"ok\\n")\nPath("untracked-leak.txt").write_text("leak", encoding="utf-8")\n', encoding='utf-8')
        m = copy.deepcopy(self.m)
        m['study_id'] = 'w02-wage-food'
        m['harness'] = runner.relative_to(self.root).as_posix()
        m['comparison'] = {'mode': 'native-byte', 'outputs': [retained.relative_to(self.root).as_posix()]}
        m['files'] = [dict(path=p.relative_to(self.root).as_posix(), sha256=rep.digest(p.read_bytes())) for p in (self.root/'model.py', runner, retained)]
        q = rep.reproduce(self.root, m, self.root.parent / 'leak-out')
        self.assertFalse(q['matched'])
        self.assertTrue(any('checkout write' in e for e in q['errors']))


    def test_measurement_and_render_keys(self):
        q = rep.check_integrity(self.root, self.m)
        k = rep.comparison_key(self.m, q)
        m = copy.deepcopy(self.m); m['files'].reverse()
        self.assertEqual(k, rep.comparison_key(m, q))
        m['status'] = 'provenance-incomplete'; m['gaps'] = ['synthetic gap']
        self.assertEqual(k, rep.comparison_key(m, q))
        m['randomness']['seed_groups']['test'] = [4]
        changed = rep.comparison_key(m, q)
        self.assertNotEqual(k, changed)
        with self.assertRaisesRegex(ValueError, 'measurement context mismatch'):
            rep.require_same_measurement(k, changed)
        rep.require_same_measurement(k, k)
        bad = copy.deepcopy(q); bad['complete'] = False
        with self.assertRaisesRegex(ValueError, 'complete input'):
            rep.comparison_key(self.m, bad)
        bad = copy.deepcopy(q); bad['files'][0]['sha256'] = '0' * 64
        with self.assertRaisesRegex(ValueError, 'comparison pin mismatch'):
            rep.comparison_key(self.m, bad)
        spec = dict(metric='net', unit='coins', denominator='settled runs', axis='scenario', scale='linear', missing='exclude with count')
        original = rep.render_key(k, spec)
        self.assertNotEqual(original, rep.render_key(k, dict(spec, scale='log')))
        spec.pop('missing')
        with self.assertRaisesRegex(ValueError, 'explicit render'):
            rep.render_key(k, spec)

    def test_decision_audit_native_dispatch_and_reported_engine_hash(self):
        model = self.root / 'projects/04/campaign.js'
        runner = self.root / rep.DECISION
        for file in (model, runner):
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(b'fixture\n')
        m = copy.deepcopy(self.m)
        m.update(study_id='w04-decision-audit', model='projects/04/campaign.js', harness=rep.DECISION)
        m['files'] = [dict(path=f.relative_to(self.root).as_posix(), sha256=rep.digest(f.read_bytes())) for f in (model, runner)]
        m['comparison'] = {'mode': 'json-fields', 'expected': {'results': [3]}}
        real = subprocess.run
        for correct in (True, False):
            def fake(argv, *args, **kwargs):
                if argv[0] == 'node':
                    self.assertEqual(argv, ['node', rep.DECISION])
                    output = dict(results=[3], runtime='v-fixture', engineSHA256=rep.digest(model.read_bytes()) if correct else '0' * 64)
                    return subprocess.CompletedProcess(argv, 0, json.dumps(output).encode('utf-8'), b'')
                return real(argv, *args, **kwargs)
            with unittest.mock.patch.object(rep.subprocess, 'run', side_effect=fake):
                receipt = rep.reproduce(self.root, m, self.root.parent / ('correct' if correct else 'bad'))
            self.assertEqual(receipt['matched'], correct)
            if correct:
                self.assertEqual(receipt['runtime']['node'], 'v-fixture')
                self.assertEqual(len(receipt['measurement_key']), 64)
            else:
                self.assertTrue(any('native engine hash mismatch' in e for e in receipt['errors']))


if __name__ == '__main__':
    unittest.main()
