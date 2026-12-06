#!/usr/bin/env python3
"""Offline entry point. Unregistered weeks are reported, never silently passed."""
import argparse
from pathlib import Path
import sys
import yaml
import legacy
import v1


def empty_legacy_pair(folder):
    """True when both legacy files exist but both claim and source lists are empty.

    File presence alone must not pretend an unregistered week has been validated.
    Malformed YAML is left for legacy.check to report.
    """
    try:
        claims = yaml.safe_load((folder / "claims.yml").read_text(encoding="utf-8")) or {}
        sources = yaml.safe_load((folder / "sources.yml").read_text(encoding="utf-8")) or {}
    except (OSError, yaml.YAMLError):
        return False
    if not isinstance(claims, dict) or not isinstance(sources, dict):
        return False
    claim_rows, source_rows = claims.get("claims"), sources.get("sources")
    return (
        isinstance(claim_rows, list)
        and isinstance(source_rows, list)
        and not claim_rows
        and not source_rows
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    selection = p.add_mutually_exclusive_group(required=True)
    selection.add_argument("--week", choices=["01", "02", "03", "04"])
    selection.add_argument("--all", action="store_true")
    p.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[3])
    args = p.parse_args()
    status = 0
    for week in (["01", "02", "03", "04"] if args.all else [args.week]):
        folder = args.root / "research" / week / "evidence"
        legacy_files = [(folder / name).is_file() for name in ("sources.yml", "claims.yml")]
        if (folder / "registry.yml").is_file():
            if any(legacy_files):
                print(f"ERROR week {week}: competing legacy and v1 registries")
                status = 1
            else:
                status |= v1.check(args.root, week)
        elif any(legacy_files):
            if not all(legacy_files):
                print(f"ERROR week {week}: incomplete legacy registry")
                status = 1
            elif empty_legacy_pair(folder):
                print(f"ERROR week {week}: empty legacy registry")
                status = 1
            else:
                status |= legacy.check(args.root, week)
        else:
            print(f"UNREGISTERED week {week}: prose evidence not validated")
            if not args.all:
                status = 1
    return status

if __name__ == "__main__":
    # Match the Week 2 / legacy.py wrappers: non-ASCII anchors on cp949/cp1252 consoles.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
