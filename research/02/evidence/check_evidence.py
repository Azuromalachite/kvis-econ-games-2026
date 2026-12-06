#!/usr/bin/env python3
"""Compatibility entry point for the unchanged Week 2 v0.1 rules."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve()
sys.path.insert(0, str(HERE.parents[2] / "shared" / "evidence"))
from legacy import check

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[3]
    sys.exit(check(root, "02"))
