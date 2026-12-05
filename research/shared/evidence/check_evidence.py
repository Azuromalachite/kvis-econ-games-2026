#!/usr/bin/env python3
"""Offline entry point. Unregistered weeks are reported, never silently passed."""
import argparse
from pathlib import Path
import legacy
import v1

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
            else:
                status |= legacy.check(args.root, week)
        else:
            print(f"UNREGISTERED week {week}: prose evidence not validated")
            if not args.all:
                status = 1
    return status

if __name__ == "__main__":
    raise SystemExit(main())
