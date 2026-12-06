#!/usr/bin/env python3
"""Offline research integrity and reproduction receipts; Python stdlib only."""
import argparse
import datetime
import hashlib
import json
import math
import platform
import re
import random
import statistics
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
WAGE = 'research/02/packages/2026-11-23-wage-food'
ATLAS = 'research/04/current-atlas'
DECISION = 'research/04/playability/decision-audit.mjs'
PILOTS_REL = 'research/shared/reproducibility/pilots.json'
HEX40 = re.compile(r'[0-9a-f]{40}\Z')
HEX64 = re.compile(r'[0-9a-f]{64}\Z')


def unique(pairs):
    obj = {}
    for k, v in pairs:
        if k in obj:
            raise ValueError('duplicate JSON key: ' + k)
        obj[k] = v
    return obj


def finite_float(value):
    n = float(value)
    require(math.isfinite(n), 'nonfinite JSON number')
    return n


def load(path):
    return json.loads(Path(path).read_text(encoding='utf-8'), object_pairs_hook=unique,
                      parse_float=finite_float,
                      parse_constant=lambda x: (_ for _ in ()).throw(ValueError('nonfinite JSON: ' + x)))


def dump(obj):
    return json.dumps(obj, indent=2, sort_keys=True, allow_nan=False) + '\n'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def path_in(root, value):
    require(isinstance(value, str) and value and '\\' not in value and ':' not in value
            and all(x not in ('', '.', '..') for x in value.split('/')), 'invalid relative path')
    p = (root / value).resolve()
    require(p.is_relative_to(root.resolve()), 'path escapes root: ' + value)
    return p


def digest(data):
    return hashlib.sha256(data).hexdigest()


def blob(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode('ascii') + b'\0' + data).hexdigest()


def pin_ok(value, rx):
    return isinstance(value, str) and bool(rx.fullmatch(value))


def count_ok(x):
    return type(x) is int and x >= 0


def validate(m):
    require(m['schema_version'] == '1.0', 'unsupported schema')
    require(isinstance(m['study_id'], str) and m['study_id'], 'missing study id')
    require(pin_ok(m['snapshot'], HEX40), 'snapshot not pinned')
    require(m['status'] in ('exploratory', 'provenance-incomplete', 'reproduced'), 'invalid status')
    # A receipt is never an independent-review assertion. Existing status is carried through.
    if m['status'] == 'reproduced':
        receipt = m.get('independent_receipt')
        require(isinstance(receipt, str) and bool(receipt.strip()),
                'reproduced status needs an independent receipt reference')
    require(type(m['prior_results_known']) is bool and bool(m['analysis_type']), 'missing chronology disclosure')
    require(bool(m['runtime_reference']) and bool(m['accounting']) and bool(m['metrics']), 'missing run definitions')
    require(bool(m['randomness']['algorithm']) and bool(m['randomness']['pairing']), 'missing randomness semantics')
    groups = m['randomness']['seed_groups']
    require(isinstance(groups, dict) and groups, 'missing seed groups')
    seen = set()
    for name, seeds in groups.items():
        require(isinstance(seeds, list) and seeds, 'empty seed group: ' + name)
        for s in seeds:
            require(type(s) in (str, int) and s != '', 'invalid seed')
            require((type(s), s) not in seen, 'duplicate or overlapping seed')
            seen.add((type(s), s))
    require(isinstance(m['counts'], dict) and m['counts'], 'missing evaluation counts')
    for name, c in m['counts'].items():
        require(all(count_ok(c.get(f)) for f in ('attempted', 'completed', 'failed', 'excluded', 'denominator')), 'invalid counts: ' + name)
        require(c['attempted'] == c['completed'] + c['failed'] + c['excluded'], 'count reconciliation: ' + name)
        require(c['denominator'] <= c['completed'], 'denominator exceeds completed: ' + name)
        if any(f in c for f in ('positive', 'negative', 'zero')):
            require(all(count_ok(c.get(f)) for f in ('positive', 'negative', 'zero')), 'invalid signed counts: ' + name)
            require(sum(c[f] for f in ('positive', 'negative', 'zero')) == c['denominator'], 'signed counts mismatch: ' + name)
    require(isinstance(m['files'], list) and m['files'], 'empty inventory')
    seen = set()
    for f in m['files']:
        require(f['path'] not in seen, 'duplicate inventory path')
        seen.add(f['path'])
        require('sha256' in f or 'git_blob' in f, 'missing input pin')
        if 'sha256' in f:
            require(pin_ok(f['sha256'], HEX64), 'invalid SHA-256')
        if 'git_blob' in f:
            require(pin_ok(f['git_blob'], HEX40), 'invalid Git blob')
        if 'bytes' in f:
            require(count_ok(f['bytes']), 'invalid byte count')
    require(m['model'] in seen and m['harness'] in seen, 'model/harness absent from inventory')
    require(isinstance(m['context'], list) and m['context'], 'missing context')
    for c in m['context']:
        require(pin_ok(c['commit'], HEX40) and pin_ok(c['git_blob'], HEX40), 'unpinned context')
    require(any(c['role'] == 'pre-registration' for c in m['context']), 'protocol missing')
    require(isinstance(m['gaps'], list) and all(isinstance(g, str) and g for g in m['gaps']), 'invalid provenance gaps')
    require(m['status'] != 'provenance-incomplete' or m['gaps'], 'incomplete status needs gaps')
    comp = m['comparison']
    require(comp['mode'] in ('native-byte', 'json-fields'), 'unknown comparison mode')
    if comp['mode'] == 'native-byte':
        require(bool(comp['outputs']) and set(comp['outputs']) <= seen, 'missing output inventory')
        require(all('sha256' in f for f in m['files'] if f['path'] in comp['outputs']), 'output needs SHA-256')
    else:
        require(isinstance(comp['expected'], dict) and comp['expected'], 'missing expected fields')
        compare(comp['expected'], comp['expected'], comp.get('absolute_tolerances'))
    return m


def adapt_wage(root, entry):
    # Source manifest stays authoritative, with its own deeper semantic verifier.
    p = path_in(root, entry['manifest'])
    raw = p.read_bytes()
    require(blob(raw) == entry['manifest_blob'], 'retained wage manifest drift')
    x = load(p)
    require(x['schema_version'] == 1, 'unexpected wage manifest version')
    require(sum(c['attempted'] for c in x['counts_by_case'].values()) == x['case_evaluations'], 'case total mismatch')
    require(all(c['attempted'] == x['unique_input_draws'] for c in x['counts_by_case'].values()), 'paired draw total mismatch')
    return dict(schema_version='1.0', study_id='w02-wage-food', snapshot=entry['snapshot'], status=x['status'],
                analysis_type=x['analysis_type'], prior_results_known=x['lifecycle']['prior_predictions']['prior_results_known'],
                runtime_reference=x['runtime'], randomness=dict(algorithm=x['randomness']['randomness'],
                pairing=x['randomness']['pairing'], seed_groups={'paired_draws': [x['randomness']['seed']]}),
                counts=x['counts_by_case'], model=x['model']['path'], harness=x['harness']['path'],
                accounting=x['terminal_accounting'], metrics=x['data_dictionary'],
                files=x['files'] + [dict(path=entry['manifest'], git_blob=entry['manifest_blob'])],
                context=x['lifecycle']['sources']['context_documents'], gaps=[],
                comparison={'mode': 'native-byte', 'outputs': [f['path'] for f in x['files'] if f['role'] == 'retained output']})


def catalog_path(root):
    """Pilot registry is scoped to the selected checkout (--root), not the invoking script."""
    return path_in(root, PILOTS_REL)


def manifest(root, study, catalog=None):
    e = load(catalog if catalog is not None else catalog_path(root))[study]
    m = validate(adapt_wage(root, e) if study == 'w02-wage-food' else load(path_in(root, e['manifest'])))
    require(m['study_id'] == study, 'manifest study_id mismatch: ' + m['study_id'])
    return m


def check_integrity(root, m):
    validate(m)
    files, errors, unavailable = [], [], []
    for f in m['files']:
        try:
            data = path_in(root, f['path']).read_bytes()
            row = dict(path=f['path'], bytes=len(data), sha256=digest(data), git_blob=blob(data))
            for field in ('bytes', 'sha256', 'git_blob'):
                require(field not in f or f[field] == row[field], field + ' mismatch: ' + f['path'])
            files.append(row)
        except (OSError, ValueError) as exc:
            errors.append(str(exc))
    context = []
    for c in m['context']:
        try:
            path_in(root, c['path'])
            p = subprocess.run(['git', 'show', c['commit'] + ':' + c['path']], cwd=root, capture_output=True)
            if p.returncode:
                # Missing commit / missing blob → unavailable (exit 2). Path never in tree → error (exit 1).
                obj = subprocess.run(['git', 'cat-file', '-e', c['commit'] + '^{commit}'], cwd=root, capture_output=True)
                if obj.returncode != 0:
                    unavailable.append('pinned context unavailable: ' + c['path'])
                else:
                    listed = subprocess.run(['git', 'ls-tree', '-r', c['commit'], '--', c['path']],
                                            cwd=root, capture_output=True)
                    if listed.returncode == 0 and listed.stdout.strip():
                        unavailable.append('pinned context unavailable: ' + c['path'])
                    else:
                        errors.append('pinned context path absent: ' + c['path'])
                continue
            require(blob(p.stdout) == c['git_blob'], 'context blob mismatch: ' + c['path'])
            context.append(dict(path=c['path'], commit=c['commit'], sha256=digest(p.stdout)))
        except OSError as exc:
            unavailable.append('Git context unavailable: ' + str(exc))
        except ValueError as exc:
            errors.append(str(exc))
    return dict(study=m['study_id'], status=m['status'], files=files, context=context, errors=errors,
                unavailable=unavailable, complete=not errors and not unavailable)


def compare(expected, actual, tolerances=None):
    """Exact selected JSON projection; arrays exact length/order, extra object keys allowed."""
    tol = tolerances or {}
    require(isinstance(tol, dict), 'invalid tolerance map')
    used = set()
    _compare(expected, actual, tol, '', used)
    require(set(tol) == used, 'unused tolerance path')


def _compare(expected, actual, tol, path, used):
    if isinstance(expected, dict):
        require(isinstance(actual, dict), 'type mismatch at ' + path)
        for k, value in expected.items():
            ptr = path + '/' + k.replace('~', '~0').replace('/', '~1')
            require(k in actual, 'missing field ' + ptr)
            _compare(value, actual[k], tol, ptr, used)
    elif isinstance(expected, list):
        require(isinstance(actual, list) and len(actual) == len(expected), 'array mismatch at ' + path)
        for i, v in enumerate(expected):
            _compare(v, actual[i], tol, path + '/' + str(i), used)
    elif path in tol:
        t = tol[path]
        used.add(path)
        require(type(t) in (int, float) and type(expected) in (int, float) and type(actual) in (int, float) and math.isfinite(actual)
                and math.isfinite(t) and t >= 0 and abs(actual - expected) <= t, 'numeric mismatch at ' + path)
    else:
        require(type(expected) is type(actual) or (type(expected) in (int, float) and type(actual) in (int, float)), 'type mismatch at ' + path)
        require(expected == actual, 'value mismatch at ' + path)


# Separate equality of measurement context from evidence status and plot styling.
# A key is a necessary comparability gate, not a certificate of scientific validity.
MEASUREMENT_CONTRACT = 'kvis.measurement-context/1'


def comparison_key(m, integrity):
    validate(m)
    require(integrity['complete'], 'complete input inventory required for comparison key')
    require(integrity['study'] == m['study_id'], 'integrity study mismatch')
    rows = integrity['files']
    require(len(rows) == len(m['files']) and {f['path'] for f in rows} == {f['path'] for f in m['files']},
            'comparison inventory mismatch')
    for r in rows:
        require(pin_ok(r['sha256'], HEX64), 'invalid measured digest')
        f = next(f for f in m['files'] if f['path'] == r['path'])
        for field in ('sha256', 'git_blob', 'bytes'):
            require(field not in f or f[field] == r.get(field), 'comparison pin mismatch')
    context = dict(contract=MEASUREMENT_CONTRACT, study=m['study_id'], model=m['model'],
                   harness=m['harness'], randomness=m['randomness'], counts=m['counts'],
                   accounting=m['accounting'], metrics=m['metrics'],
                   inputs=sorted((r['path'], r['sha256']) for r in rows))
    return digest(dump(context).encode('utf-8'))


def require_same_measurement(left, right):
    require(pin_ok(left, HEX64) and pin_ok(right, HEX64), 'invalid measurement key')
    require(left == right, 'measurement context mismatch')


def render_key(measurement_key, spec):
    require(pin_ok(measurement_key, HEX64), 'invalid measurement key')
    require(isinstance(spec, dict) and set(spec) == {'metric', 'unit', 'denominator', 'axis', 'scale', 'missing'},
            'explicit render contract required')
    require(all(isinstance(v, str) and v.strip() for v in spec.values()), 'invalid render specification')
    return digest(dump(dict(contract='kvis.render/1', measurement=measurement_key, spec=spec)).encode('utf-8'))


def runtime():
    return dict(python=sys.version, implementation=platform.python_implementation(), platform=platform.platform(),
                dependency_policy='stdlib only; native pilot dependencies recorded by its manifest',
                stdlib_source_sha256={name: digest(Path(mod.__file__).read_bytes())
                                      for name, mod in [('random.py', random), ('statistics.py', statistics)]})


def git_porcelain(root):
    if not (root / '.git').exists():
        return None
    p = subprocess.run(['git', 'status', '--porcelain=v1', '-uall'], cwd=root, capture_output=True)
    return p.stdout.decode('utf-8', 'replace') if p.returncode == 0 else None


def reproduce(root, m, output):
    pre = check_integrity(root, m)
    require(pre['complete'], 'complete pinned inputs required before execution')
    out = output.resolve()
    require(not out.is_relative_to(root.resolve()), 'output must be outside checkout')
    require(not out.exists() or (out.is_dir() and not any(out.iterdir())), 'output directory must be empty')
    study = m['study_id']
    if study == 'w02-wage-food':
        require(m['harness'] == WAGE + '/run.py', 'harness mismatch for w02-wage-food')
        argv = [sys.executable, WAGE + '/run.py', 'reproduce', '--output', str(out / 'native')]
    elif study == 'w04-current-atlas':
        require(m['harness'] == ATLAS + '/run.cjs', 'harness mismatch for w04-current-atlas')
        argv = ['node', ATLAS + '/run.cjs']
    elif study == 'w04-decision-audit':
        require(m['harness'] == DECISION and m['model'] == 'projects/04/campaign.js', 'harness/model mismatch for w04-decision-audit')
        require(m['comparison']['mode'] == 'json-fields', 'decision audit requires json-fields comparison')
        require(set(f['path'] for f in m['files']) == {DECISION, m['model']}, 'decision audit inventory mismatch')
        argv = ['node', DECISION]
    else:
        raise ValueError('no approved pilot command')
    out.mkdir(parents=True, exist_ok=True)
    status_before = git_porcelain(root)
    rec = dict(study=study, status=m['status'], mode='author-or-operator rerun; not independent certification',
               time_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(), runtime=runtime(), argv=argv,
               contract_sha256=digest(dump(m).encode('utf-8')),
               verifier_sha256=digest(Path(__file__).read_bytes()), inputs=pre, errors=[],
               measurement_key=comparison_key(m, pre))
    try:
        p = subprocess.run(argv, cwd=root, capture_output=True, timeout=600)
        rec['exit_code'] = p.returncode
        (out / 'stdout').write_bytes(p.stdout)
        (out / 'stderr').write_bytes(p.stderr)
        require(p.returncode == 0, 'native command failed; see stdout/stderr')
        # Comparison follows comparison.mode (validate already selected), not study_id alone.
        if m['comparison']['mode'] == 'native-byte':
            for f in m['files']:
                if f['path'] in m['comparison']['outputs']:
                    data = (out / 'native' / Path(f['path']).name).read_bytes()
                    require(digest(data) == f['sha256'], 'reproduced output mismatch: ' + f['path'])
        else:
            actual = load(out / 'stdout')
            compare(m['comparison']['expected'], actual, m['comparison'].get('absolute_tolerances'))
            if study == 'w04-decision-audit':
                model_hash = next(f['sha256'] for f in pre['files'] if f['path'] == m['model'])
                require(actual['engineSHA256'] == model_hash, 'native engine hash mismatch')
                require(isinstance(actual['runtime'], str) and bool(actual['runtime'].strip()), 'missing native runtime')
                rec['runtime']['node'] = actual['runtime']
            else:
                compare({f['path']: f['sha256'] for f in pre['files']}, actual['hashes'])
                rec['runtime']['node'] = actual['node']
    except (OSError, ValueError, KeyError, TypeError, subprocess.TimeoutExpired) as exc:
        rec['errors'].append(str(exc))
    post = check_integrity(root, m)
    rec['post_inputs'] = post
    if not post['complete'] or post['files'] != pre['files']:
        rec['errors'].append('input drift during run')
    status_after = git_porcelain(root)
    if status_before is not None and status_after != status_before:
        rec['errors'].append('unexpected checkout write during run')
    rec['outputs'] = [{'path': p.relative_to(out).as_posix(), 'sha256': digest(p.read_bytes())}
                      for p in sorted(out.rglob('*')) if p.is_file()]
    rec['matched'] = not rec['errors']
    (out / 'receipt.json').write_text(dump(rec), encoding='utf-8')
    return rec


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('mode', choices=['verify', 'reproduce'])
    p.add_argument('study', choices=['w02-wage-food', 'w04-current-atlas', 'w04-decision-audit'])
    p.add_argument('--root', type=Path, default=ROOT)
    p.add_argument('--output', type=Path)
    try:
        a = p.parse_args()
    except SystemExit as exc:
        # argparse uses exit 2 for usage errors; reserve 2 for unavailable git context.
        if exc.code in (0, None):
            raise
        return 1
    try:
        m = manifest(a.root.resolve(), a.study)
        if a.mode == 'verify':
            result = check_integrity(a.root.resolve(), m)
            print(dump(result), end='')
            return 1 if result['errors'] else 0 if result['complete'] else 2
        require(a.output is not None, 'reproduce requires --output')
        rec = reproduce(a.root.resolve(), m, a.output)
        print(dump(rec), end='')
        return 0 if rec['matched'] else 1
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print('ERROR: ' + str(exc), file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
