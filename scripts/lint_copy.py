#!/usr/bin/env python3
"""Check dimension-page copy against the SPEC_RULES.md rules a script can test.

Usage (from the repo root):
    python3 scripts/lint_copy.py [dimension]

Run it after drafting or editing copy, before showing it to the user or briefing the
fact-checker, and fix or justify every warning. It reads the live text from site/js/app.js
(summaries, "What this measures" texts, context cards) and the indicator list from
site/data/wards/ladywell.json. It complements check_word_caps.py; it does not replace reading
SPEC_RULES.md, and it can't judge tone or whether a cause is sourced.

Checks (each tied to a rule in SPEC_RULES.md):
  summary-new-fact   a number or proper name in the top summary that appears in none of the
                     dimension's indicator texts (the summary must not introduce new information)
  comparators        a sentence comparing one figure with more than two reference points
                     (thresholds and areas count alike: "one comparator per point")
  narration          a sentence carrying four or more figures (likely narrating a chart)
  summary-years      more than three distinct years in a summary
  banned-phrase      phrases the spec has ruled out ("The takeaway", "the causes are clear", ...)
  acronym            an acronym used without being spelled out in the same block
  long-sentence      a sentence of more than 32 words
  vague-cause        "causes"/"solutions" mentioned without naming any
"""
import json
from datetime import date
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = (ROOT / "site/js/app.js").read_text()
DATA = json.loads((ROOT / "site/data/wards/ladywell.json").read_text())

SUFFIX = re.search(r"const baseName = ind\.indicator\.replace\((/.*?/),", SRC).group(1)
SUFFIX_RE = re.compile(SUFFIX.strip("/").replace("\\/", "/"))

BANNED = [
    "the takeaway", "causes are clear", "tells a better story", "more revealing",
    "target:", "squeeze", "definitely or tending to",
]
# Units, chemical names and codes that need no spelling out
ACRONYM_OK = {"NO2", "PM2", "PM10", "PM2.5", "CO2", "CO2e", "UK", "MWh", "GWh", "TWh", "PWh", "LSOA", "MSOA", "GCSE",
              "NHS", "GP", "MP", "PTAL", "EPC", "II", "III"}
AREA_WORDS = ["Ladywell", "Lewisham", "London", "Inner London", "England", "Great Britain", "UK", "national"]
# Comparisons that don't work, and our own research process, don't belong in the copy
PROCESS_RE = re.compile(
    r"(?:can't|cannot|can not) be (?:directly )?compared|not (?:directly )?comparable|"
    r"(?:target|goal)[^.]{0,60}measures something else|(?:there is|there's) no (?:\w+ ){0,3}target|"
    r"final version (?:sets|drops|leaves|does)|"
    # a document's version history: the title and dates already carry it
    r"first covered|(?:latest|most recent) (?:update|version)|(?:update|version|plan) (?:now )?runs to|"
    r"(?:later|since) (?:been )?extended to|no (?:newer|successor)|year (?:one|two|three) update|"
    r"(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4} update", re.I)
# A date that has passed, next to a word that treats it as ahead, needs the outcome beside it
MONTHS = "January February March April May June July August September October November December".split()
DATE_RE = re.compile(r"\bby (?:the end of )?(?:(" + "|".join(MONTHS) + r") )?(20\d\d)\b")
AHEAD_RE = re.compile(r"\b(aim\w*|ambition\w*|goal\w*|expect\w*|plan\w*|target\w*|due|will|commit\w*|pledge\w*|should|must)\b", re.I)
OUTCOME_RE = re.compile(r"\b(reached|met|missed|missing|fell|rose|still|completed|achieved|delivered|not yet)\b", re.I)
MAX_CARD_PARAGRAPH = 100
MAX_SENTENCE = 32  # aim for 25; past this a reader usually has to start again
MAX_COPIED = 0.3  # share of a summary that may repeat the indicator texts word for word


def has_outcome(rest, following):
    # the outcome counts only after the date, or in a next sentence that refers straight back to it
    return bool(OUTCOME_RE.search(rest) or
                (re.match(r"(It|That|This|They|These|Neither|Both)\b", following) and OUTCOME_RE.search(following)))


COMPARE_CUES = re.compile(r"\b(against|compared with|than|above|below|under|over)\b", re.I)


def words(t):
    # drop tags, and treat financial-year spans such as 2024/25 as a single year
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\b((?:19|20)\d\d)/\d\d\b", r"\1", t)


def sentences(t):
    t = words(t)
    return [x.strip() for x in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'])", t) if x.strip()]


NUM_RE = re.compile(r"(?<![\w.])\d{1,3}(?:,\d{3})+(?:\.\d+)?|(?<![\w.])\d+(?:\.\d+)?")


def numbers(t):
    return set(NUM_RE.findall(words(t)))


def shown_numbers(dim):
    """Figures a reader can see on the page outside the text: each headline and each charted
    line's latest point, plus each chart's first point, exact or rounded."""
    out = set()
    for lens in ("local_social", "local_ecological"):
        for e in DATA.get(lens, []):
            if e["dimension"] != dim:
                continue
            latest = {p.get("series", ""): p["value"] for p in e.get("trend") or [] if "value" in p}
            first = [p["value"] for p in (e.get("trend") or [])[:1] if "value" in p]
            for v in [e["snapshot"].get("value"), *latest.values(), *first]:
                if isinstance(v, (int, float)):
                    out |= {f"{v:g}", f"{v:.1f}", f"{v:.0f}", f"{v:,}"}
    return out


def why_for(base):
    """The "Why this is happening" text, which sits below the summary on the page too."""
    part = SRC[SRC.index("function getWhyThisIsHappening"):]
    m = re.search(r"baseName === '" + re.escape(base) + r"'\)\s*\{.*?localParagraphs: \[(.*?)\n\s+\],", part, flags=re.S)
    return m.group(1) if m else ""


def proper_names(t):
    # multi-word capitalised names (e.g. "Ultra Low Emission Zone", "European Union")
    out = set()
    for m in re.finditer(r"\b(?:[A-Z][a-z]+(?:'s)?)(?:\s+(?:of\s+|and\s+|for\s+)?[A-Z][a-z]+(?:'s)?)+", words(t)):
        name = re.sub(r"'s\b", "", m.group(0))
        if name.split()[0] in {"The", "In", "Across", "Its", "It", "This", "That", "These", "Some", "Most", "Fewer"}:
            name = " ".join(name.split()[1:])
        if len(name.split()) >= 2:
            out.add(name)
    return out


def dims_and_indicators():
    out = {}
    for lens in ("local_social", "local_ecological"):
        for e in DATA.get(lens, []):
            out.setdefault(e["dimension"], set()).add(SUFFIX_RE.sub("", e["indicator"]))
    return out


def summary_for(dim):
    m = re.search(r"\n\s+'" + re.escape(dim) + r"': \"((?:[^\"\\]|\\.)*)\",", SRC)
    return m.group(1) if m else None


def wtm_for(base, dim=None):
    if dim:
        m = re.search(r"dimension === '" + re.escape(dim) + r"' && baseName === '" + re.escape(base.replace("'", "\\'")) + r"'\)\s*\{(.*?)\n        \}", SRC, flags=re.S)
        if m:
            return " ".join(re.findall(r"return `(.*?)`;", m.group(1), flags=re.S))
    m = re.search(r"baseName === '" + re.escape(base).replace("'", "\\\\'") + r"'\)\s*\{(.*?)\n        \}", SRC, flags=re.S)
    if not m:
        m = re.search(r"baseName === '" + re.escape(base.replace("'", "\\'")) + r"'\)\s*\{(.*?)\n        \}", SRC, flags=re.S)
    if not m:
        return ""
    return " ".join(re.findall(r"return `(.*?)`;", m.group(1), flags=re.S))


def cards_for(dim):
    ctx = SRC[SRC.index("function getCouncilContext"):SRC.index("function getWaysToGetInvolved")]
    texts = []
    for d, body in re.findall(r"dimensionName === '(\w+)'\)\s*\{(.*?)\n        \}", ctx, flags=re.S):
        if d == dim:
            texts += re.findall(r"summary:\s*`(.*?)`", body, flags=re.S)
    if "const ECO_RESEARCH = {" in ctx:
        eco = ctx[ctx.index("const ECO_RESEARCH = {"):ctx.index("if (ECO_RESEARCH[dimensionName])")]
        for d, body in re.findall(r"\n            (\w+): \{(.*?)\n            \}", eco, flags=re.S):
            if d == dim:
                texts += re.findall(r"summary:\s*`(.*?)`", body, flags=re.S)
    return texts


def copied_share(summary, below, run=5):
    """Share of the summary's words that sit in runs of `run` or more words also found, word for word, below it."""
    split = lambda t: re.findall(r"[a-z0-9%']+", words(t).lower())
    s, b = split(summary), split(below)
    runs = {tuple(b[i:i + run]) for i in range(len(b) - run + 1)}
    hit = set()
    for i in range(len(s) - run + 1):
        if tuple(s[i:i + run]) in runs:
            hit.update(range(i, i + run))
    return len(hit) / max(len(s), 1)


def check_block(label, text, is_summary=False, indicator_text="", shown=frozenset()):
    issues = []
    low = words(text).lower()
    for p in BANNED:
        if p in low:
            issues.append(("banned-phrase", f'"{p}"'))
    if re.search(r"\b(causes|solutions|remedies)\b[^.]{0,40}\b(are clear|exist|are known)\b", low):
        issues.append(("vague-cause", "names neither the causes nor the solutions"))
    sents = sentences(text)
    today = date.today()
    for i, s in enumerate(sents):
        for m in DATE_RE.finditer(s):
            month = MONTHS.index(m.group(1)) + 1 if m.group(1) else 12
            if (int(m.group(2)), month) < (today.year, today.month) and AHEAD_RE.search(s) \
                    and not has_outcome(s[m.end():], sents[i + 1] if i + 1 < len(sents) else ""):
                issues.append(("passed-date", f'"{m.group(0)}" has passed: check progress and say what happened'))
    if "context card" in label:
        for para in re.findall(r"<p>(.*?)</p>", text, flags=re.S):
            n = len(words(para).split())
            if n > MAX_CARD_PARAGRAPH:
                issues.append(("wall-of-text", f"{n}-word paragraph: use bullets or split it"))
    for part in re.split(r"</?(?:p|li|ul|ol|h4|div)\b[^>]*>", text):  # a bullet ends a sentence too
        for x in sentences(part):
            n = len(x.split())
            if n > MAX_SENTENCE and not x.startswith("Source"):
                issues.append(("long-sentence", f"{n} words, split it: \"{x[:90]}...\""))
    for m in PROCESS_RE.finditer(words(text)):
        issues.append(("process", f'"{m.group(0)}": leave out what can\'t be compared or was found while researching'))
    expanded = set(re.findall(r"\(([A-Z][A-Z0-9.]{1,})\)", text))
    for acr in sorted(set(re.findall(r"\b[A-Z][A-Z0-9]{1,}\b", words(text)))):
        if acr in ACRONYM_OK or acr in expanded or acr.isdigit():
            continue
        issues.append(("acronym", f"{acr} is not spelled out in this block"))
    for s in sentences(text):
        nums = [n for n in NUM_RE.findall(s) if not re.fullmatch(r"(19|20)\d\d", n)]
        cues = len(COMPARE_CUES.findall(s))
        areas = sum(1 for a in AREA_WORDS if re.search(r"\b" + re.escape(a) + r"\b", s))
        if len(nums) >= 3 and (cues >= 3 or (cues >= 2 and areas >= 2)):
            issues.append(("comparators", f"one figure compared with several references: \"{s[:110]}...\""))
        if len(nums) >= 4:
            issues.append(("narration", f"{len(nums)} figures in one sentence: \"{s[:110]}...\""))
    if is_summary:
        years = set(re.findall(r"\b(?:19|20)\d\d\b", words(text)))
        if len(years) > 3:
            issues.append(("summary-years", f"{len(years)} distinct years: {', '.join(sorted(years))}"))
        share = copied_share(text, indicator_text)
        if share > MAX_COPIED:
            issues.append(("summary-copies", f"{share:.0%} is word for word in the indicator texts: say what they add up to instead"))
        ind_nums = numbers(indicator_text)
        ind_nums |= {f"{float(n.replace(',', '')):.0f}" for n in ind_nums}  # a summary may round
        ind_low = words(indicator_text).lower()
        for n in sorted(numbers(text)):
            if re.fullmatch(r"(19|20)\d\d", n) or n in ind_nums or n in shown:
                continue
            issues.append(("summary-new-fact", f"figure {n} is in no indicator text for this dimension"))
        for name in sorted(proper_names(text)):
            if name.lower() not in ind_low:
                issues.append(("summary-new-fact", f"'{name}' is in no indicator text for this dimension"))
    return [(label, c, m) for c, m in issues]


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    all_issues = []
    for dim, bases in sorted(dims_and_indicators().items()):
        if only and dim != only:
            continue
        ind_text = " ".join(f"{b} {wtm_for(b, dim)} {why_for(b)}" for b in bases)
        summ = summary_for(dim)
        if summ:
            all_issues += check_block(f"{dim}: summary", summ, True, ind_text, shown_numbers(dim))
        for b in sorted(bases):
            t = wtm_for(b, dim)
            if t:
                all_issues += check_block(f"{dim}: {b[:50]}", t)
        for i, c in enumerate(cards_for(dim)):
            all_issues += check_block(f"{dim}: context card {i + 1}", c)
    for label, code, msg in all_issues:
        print(f"[{code}] {label}: {msg}")
    print(f"\n{len(all_issues)} warning(s). Fix each, or be ready to say why it is a false alarm.")


if __name__ == "__main__":
    main()
