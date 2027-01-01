#!/usr/bin/env python3
"""Mirror the "Doughnut Targets" Sheet into the file that sets the doughnut's bars.

Usage (from the repo root):
    python3 scripts/sync_targets.py <cells.json>   write site/data/doughnut_targets.json
    python3 scripts/sync_targets.py                check the existing file and print the bars

The Sheet (link in CLAUDE.md) is where targets are decided. <cells.json> is the answer to a
Claude Docs readCells call on its "Targets" sheet, A1 to the last row, saved as JSON.

Both forms check that every indicator on the site has exactly one entry and that the Sheet's
value matches the site's, then print each dimension's bar and the indicator that sets it. The
first form also checks each score against the Sheet's own "Plotted" column. Exits 1 on any
mismatch, and then writes nothing.

An entry has a `value` only where the scored measure differs from the page's headline (leakage
is scored as a cut since 2017/18, not a share of supply). Otherwise the site scores the live
headline value, so updating the data updates the bar.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site/data/doughnut_targets.json"
WARD = ROOT / "site/data/wards/ladywell.json"
COLUMNS = ["Dimension", "Indicator", "Decision", "Value", "Unit", "Target", "Plotted: % short or over",
           "Direction", "Side of ring", "Basis"]
DIMENSION_KEYS = {"Peace & Justice": "peace_justice", "Access to Nature": "wellbeing"}

# Sheet name -> site name, where they differ
NAMES = {
    "Healthy life expectancy at birth (male)": "Healthy life expectancy at birth (Male)",
    "Healthy life expectancy at birth (female)": "Healthy life expectancy at birth (Female)",
    "% non-decent homes (owner-occupied)": "% non-decent homes (Owner-occupied)",
    "% non-decent homes (private rented)": "% non-decent homes (Private rented)",
    "% non-decent homes (social rented)": "% non-decent homes (Social rented)",
    "Water leakage": "Water leakage (% of total supply)",
    "Sewage floods inside buildings": "Sewage floods inside buildings, Thames Water area",
    "Full fibre broadband coverage": "Full fibre broadband coverage (% of premises)",
    "5G mobile coverage": "5G mobile coverage (% of landmass, at least one operator)",
    "Digital exclusion risk score": "Digital exclusion risk score (0-10 scale)",
    "Cultural venues per 1,000 residents": "# of cultural venue per 1,000 population",
    "Council arts and culture funding": "£ local authority funding in art & culture",
    "% aged 16+ who engaged with the arts": "% of people aged 16+ who engaged with the arts in the last 12 months",
    "Public Transport Accessibility Level": "Public Transport Accessibility Level (TfL 0-6b scale)",
    "GCSE grade 4+ in English and Maths": "GCSE attainment (grades 9-4 in English & Maths)",
    "% of 16-17 year olds not in education, employment or training":
        "% of 16-17 year olds not in education, employment or training (NEET)",
    "% homes with EPC Band C or above": "% properties with EPC Band C or above",
    "Poverty rate after housing costs": "Overall poverty rate (after housing costs)",
    "% who feel safe walking alone after dark": "% of residents who feel safe walking alone after dark",
    "% who trust the Metropolitan Police": "% of residents who trust the Metropolitan Police",
    "Turnout in local election": "% turnout in local election",
    "% adults in civic participation": "% adults that have engaged in civic participation",
    "% adults who feel they can influence local decisions":
        "% adults agreed they can personally influence decisions affecting local area",
    "% adults lonely often or always": "% adults reported feeling lonely often or always",
    "% agree people from different backgrounds get on":
        "% adults agreed people from different backgrounds get along well together",
    "% who volunteer": "% adults that have participated in formal/informal volunteering",
    "Pay inequality (80:20 ratio)": "Pay inequality (80th:20th percentile ratio)",
    "% of wealth held by poorest 50%": "% of wealth held by the bottom 50%",
    "Employment rate gap: women and men": "Employment rate gap, percentage points (Women vs men)",
    "Employment rate gap: ethnic minority and White":
        "Employment rate gap, percentage points (Ethnic minority vs White)",
    "Employment rate gap: disabled and non-disabled":
        "Employment rate gap, percentage points (Disabled vs non-disabled)",
    "Emergency food parcels (Trussell)": "Emergency food parcels distributed (Trussell network)",
    "% children with obesity (Reception)": "% of children with obesity (Reception)",
    "% children with obesity (Year 6)": "% of children with obesity (Year 6)",
    "% children with dental decay (Reception)": "% of children with dental decay (Reception)",
    "% adults with type 2 diabetes": "% of people over 17 years old with type 2 diabetes",
    "Nitrogen dioxide, yearly average":
        "Annual average air pollution, micrograms per cubic metre (Nitrogen dioxide, NO2)",
    "Fine particles (PM2.5), yearly average":
        "Annual average air pollution, micrograms per cubic metre (Fine particles, PM2.5)",
    "Particles up to 10 microns (PM10), yearly average":
        "Annual average air pollution, micrograms per cubic metre (All particles up to 10 microns, PM10)",
    "% of land identified for nature recovery":
        "% of land identified for nature recovery (London Local Nature Recovery Strategy)",
    "% tree canopy cover": "% tree canopy coverage",
    "Energy use per resident": "Energy consumption per resident (MWh per year)",
    "Local renewable generation capacity": "Local renewable generation capacity (megawatts)",
    "Previously built-on land listed for new homes": "Previously built-on land listed for new homes (hectares)",
    "Greenhouse gas emissions": "Territorial greenhouse gas emissions per resident (tonnes CO2e)",
    "% of neighbourhoods in England's most heat-vulnerable fifth":
        "Neighbourhoods in the most heat-vulnerable fifth of England",
    "Water used per person": "Water used per household (litres a day)",
    "River health (Ravensbourne, Catford to Deptford)": "River water body status (Ravensbourne, Catford to Deptford)",
    "Sewage pollution incidents": "Sewage pollution incidents, Thames Water area",
}

# Scored on a different measure from the page's headline, so the entry carries its own value.
OWN_VALUE = {
    "Households in temporary accommodation", "Water leakage", "Sewage floods inside buildings",
    "Water used per person", "Greenhouse gas emissions", "River health (Ravensbourne, Catford to Deptford)",
    "% of neighbourhoods in England's most heat-vulnerable fifth",
}
# The river's five grades, evenly spaced (the Sheet's own assumption)
GRADES = {"Bad": 0.2, "Poor": 0.4, "Moderate": 0.6, "Good": 0.8, "High": 1.0}


def plain(cell):
    while isinstance(cell, dict):
        for key in ("value", "number", "markdown", "shown"):
            if key in cell:
                cell = cell[key]
                break
        else:
            return str(cell)
    return None if cell == "" else cell


def is_number(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def extent(entry, lens, headline):
    """Share short of or past the target, 0-1, or None. Same sums as indicatorExtent in chart.js."""
    value, target = entry.get("value", headline), entry["target"]
    if not entry["scored"] or not is_number(value) or not is_number(target):
        return None
    if entry["direction"] == "higher":
        return None if target == 0 else min(1, max(0, 1 - value / target))
    if entry["direction"] != "lower":
        return None
    if target == 0:
        return min(1, value / 100) if re.match(r"%|percentage", entry["unit"] or "") else None
    if lens == "local_social":
        return 0 if value == 0 else max(0, 1 - target / value)
    return min(1, max(0, value / target - 1))


def read_sheet(path):
    data = json.loads(Path(path).read_text())
    if isinstance(data, list):  # the tool result as saved to disk: a list of text blocks
        data = next(json.loads(b["text"]) for b in data if b["text"].startswith("{"))
    data = data.get("value", data)
    rows = data["rows"]
    head = [plain(c) for c in rows["1"]]
    missing = [c for c in COLUMNS if c not in head]
    if missing:
        sys.exit(f"The Sheet's columns have changed; not found: {missing}")
    at = [head.index(c) for c in COLUMNS]
    targets, plotted = [], {}
    for n in sorted(rows, key=int)[1:]:
        cells = [plain(c) for c in rows[n]] + [None] * len(head)
        dim, name, decision, value, unit, target, plot, direction, side, basis = (cells[i] for i in at)
        if not dim:
            continue
        key = DIMENSION_KEYS.get(dim, dim.lower().replace(" ", "_"))
        entry = {
            "dimension": key,
            "indicator": NAMES.get(name, name),
            "target": GRADES.get(target, target),
            "unit": unit,
            "direction": {"Higher is better": "higher", "Lower is better": "lower"}.get(direction),
            "basis": basis,
            "scored": decision != "No score",
            "approved": decision == "Approve",
        }
        if name in OWN_VALUE:
            entry["value"] = GRADES.get(value, value)
        targets.append(entry)
        plotted[(key, entry["indicator"])] = (plot, value)
    return {"sheet_revision": data.get("revision"), "targets": targets}, plotted


def main():
    data, plotted = read_sheet(sys.argv[1]) if len(sys.argv) > 1 else (json.loads(OUT.read_text()), {})
    ward = json.loads(WARD.read_text())
    site = {(i["dimension"], i["indicator"]): (lens, i["snapshot"]["value"])
            for lens in ("local_social", "local_ecological") for i in ward[lens]}
    keys = [(t["dimension"], t["indicator"]) for t in data["targets"]]
    problems = [f"on the site, not in the targets: {k}" for k in site if k not in keys]
    problems += [f"in the targets, not on the site: {k}" for k in keys if k not in site]
    problems += [f"listed twice: {k}" for k in set(keys) if keys.count(k) > 1]

    bars = {}
    for t, k in zip(data["targets"], keys):
        if k not in site:
            continue
        lens, headline = site[k]
        ext = extent(t, lens, headline)
        bars.setdefault(k[0], [])
        if ext is not None:
            bars[k[0]].append((ext, k[1], t["approved"]))
        if t["scored"] and is_number(t["target"]) and ext is None and t["target"] != 0:
            problems.append(f"has a target but can't be scored: {k}")
        if k in plotted:
            plot, value = plotted[k]
            if "value" not in t and is_number(value) and value != headline:
                problems.append(f"value differs: {k}: Sheet {value}, site {headline}")
            if t["scored"] and (is_number(plot) != (ext is not None) or (ext is not None and abs(plot - ext) > 1e-6)):
                problems.append(f"score differs: {k}: Sheet {plot}, here {ext}")

    for dim, scores in bars.items():
        if not scores:
            print(f"{dim:24} nothing to plot")
            continue
        ext, name, approved = max(scores, key=lambda s: s[0])
        print(f"{dim:24} {ext:5.0%}  {name}{'' if approved else '  [target not approved yet]'}")
    if problems:
        sys.exit("\nPROBLEMS\n  " + "\n  ".join(problems))
    if plotted:
        OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
        print(f"\nWrote {OUT.relative_to(ROOT)} ({len(keys)} indicators, Sheet revision {data['sheet_revision']})")
    else:
        print(f"\nOK: {len(keys)} indicators, Sheet revision {data['sheet_revision']}")


if __name__ == "__main__":
    main()
