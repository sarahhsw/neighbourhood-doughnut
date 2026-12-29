#!/usr/bin/env python3
"""List sharp year-to-year changes in the charts, so each can be explained in the copy.

Usage (from the repo root):
    python3 scripts/find_jumps.py [dimension]

A change is "sharp" when one step covers at least 40% of the line's whole range and moves the
value by at least 5%. It only finds them: check that the indicator text gives a sourced reason
(or that source.notes says why none could be found). See SPEC_RULES.md.
"""
import json
import sys
from pathlib import Path

data = json.loads((Path(__file__).resolve().parent.parent / "site/data/wards/ladywell.json").read_text())
only = sys.argv[1] if len(sys.argv) > 1 else None
for lens in ("local_social", "local_ecological"):
    for entry in data[lens]:
        if only and entry["dimension"] != only:
            continue
        lines = {}
        for t in entry.get("trend") or []:
            if isinstance(t.get("value"), (int, float)):
                lines.setdefault(t.get("series") or "", []).append((t["period"], t["value"]))
        for series, points in lines.items():
            if len(points) < 4:
                continue
            values = [v for _, v in points]
            spread = max(values) - min(values)
            for (p1, a), (p2, b) in zip(points, points[1:]):
                if spread and abs(b - a) >= 0.4 * spread and abs(b - a) >= 0.05 * abs(a):
                    label = f"{entry['indicator']}{' [' + series + ']' if series else ''}"
                    print(f"{entry['dimension']}: {label}: {a} ({p1}) -> {b} ({p2})")
