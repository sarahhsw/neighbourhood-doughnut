"""
Builds the ward list behind the homepage search: every London ward, grouped by borough.

Source: ONS, Ward to Local Authority District lookup (2026), Open Government Licence v3.
Run from the repo root:  python3 data/pipeline/build_ward_list.py
"""
import json
from pathlib import Path

import requests

URL = ("https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/"
       "WD26_LAD26_CTYUA26_RGN26_CTRY26_UK_LU/FeatureServer/0/query")
OUT = Path(__file__).parent.parent.parent / "site" / "data" / "london_wards.json"


def main():
    rows, offset = [], 0
    while True:
        r = requests.get(URL, params={
            "where": "LAD26CD LIKE 'E09%'", "outFields": "WD26CD,WD26NM,LAD26NM", "orderByFields": "WD26CD",
            "returnGeometry": "false", "resultOffset": offset, "f": "json"}, timeout=30)
        r.raise_for_status()
        page = r.json()
        rows += [f["attributes"] for f in page["features"]]
        offset = len(rows)
        if not page.get("exceededTransferLimit"):
            break
    boroughs = {}
    for w in rows:
        boroughs.setdefault(w["LAD26NM"], []).append([w["WD26CD"], w["WD26NM"]])
    if len(boroughs) != 33:
        raise RuntimeError(f"Expected 33 London authorities, got {len(boroughs)}")
    data = {"source": "ONS, Ward to Local Authority District lookup (2026), OGL v3",
            "boroughs": {b: sorted(boroughs[b], key=lambda w: w[1]) for b in sorted(boroughs)}}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(len(rows), "wards,", len(boroughs), "boroughs,", OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
