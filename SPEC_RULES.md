# Dimension page rules (short form)

Read this before editing any dimension-page copy or data. Every rule here is one line; the
worked examples, history and reasoning behind each live in `DIMENSION_PAGE_SPECIFICATION.md`
(section numbers in brackets). Open the full spec section only when a rule is unclear, or
when you're doing something this file doesn't cover.

## Data

- Fetch every figure fresh from the primary source; never write a number from memory or a search snippet. [1.1, 7]
- When a source's edition year differs from the year its data was collected, put both in the source name ("2024 edition, based mainly on 2022 aerial images"). [1.2]
- Trace secondary sites (Trust for London, news, aggregators) back to the government release they draw on, and cite that. [1.4]
- Use the latest vintage; check for a newer release, budget cycle or edition before reusing an old one. [1.2, 11]
- Comparators must cover the same period as the figure they're compared with. [1.1]
- No data point older than 10 years, even if it's the only one at that geography. [1.2]
- Build a time series for every indicator where one exists; never invent intermediate points. [1.3, 7]
- The headline value is the chart's latest point, labelled with the year or edition the source itself uses. [2.5]
- Join points into one line only when they share geography and method; otherwise give each a `series` label (drawn as a separate coloured line). [2.5]
- Small-area modelled estimates (e.g. DESNZ LSOA fuel poverty) aren't for tracking one area over time; don't claim a local trend from them. [2.5]
- Use the most granular real geography; set `geography_of_data` honestly from the 2.7 taxonomy. [2.7]
- When a national platform republishes a council's register, count from the council's own file: the combined copy can still show finished entries as current. [1.4]
- Match spreadsheet rows by ONS/GSS code, never by name; check for suppressed cells. [1.6]
- "I couldn't fetch it" must never become "it doesn't exist" in reader-facing copy. [2.5]
- Before removing an indicator, check whether another dimension shares its name. [2.5]
- Community and social cohesion are a single dimension, "Social cohesion"; there is no separate community dimension. If a requested indicator lives in another dimension, ask whether the dimensions should merge. [2.5]
- A measure that is already almost fully met (safe tap water, 99.97% of tests passed) gets one line in the summary, not an indicator; log its source, as it is the one exception to "nothing new in the summary". [2.5]
- One "%" per headline: the value has it, so the label beside it doesn't repeat it ("32%" + "of properties at risk"). `labelBesideValue` in `app.js` does this and `render_check.js` fails if it slips. [2.5]
- Source lines name publisher and dataset only (`SHORT_SOURCE_NAMES`); map licence statements go on `site/credits.html`, linked from the source line, never under the map. Update that page when a map's data changes. [2.5]
- An indicator that explains another (sewage incidents and river health) shares its section: `foldedInto` in `app.js`. [2.5]
- Put a rating or classification in words ("moderate", "seriously water-stressed") in the text in bold, not as a big headline beside another figure; say what the scale is, and never quote a body's jargon ("low confidence"). Bold it in the indicator text only, never in the top summary. [2.5]
- Explain a shortage or risk by its causes and what it would mean for people here (droughts, hosepipe bans), not by rules about meters or a general "leaves more for wildlife". [2.5]
- Name who does what when comparing systems abroad: who runs it, who licenses, who inspects, who pays, in both places. [3.1]
- Don't write "probably", "likely" or "may" about a cause: name who says so ("the Environment Agency lists sewage as a cause"). Leave out hypotheticals ("in a severe drought, people could..."); use what has happened or a sourced forecast. [2.5]
- Name the place, not a bare "upstream" or "nearby". [2.5]
- Choose the research card's subject from the page's own main cause (sewage for the Ravensbourne), checked in the data, not a neighbouring topic. [3.1]
- Links take the surrounding text's colour with a soft underline (global `a` rule in `styles.css`); never leave the browser's blue. [2.5]
- A classification with no trend (water stress) is context for the measure it explains, not a card of its own; watch the number of indicators on a page. [2.5]
- When two indicators apply one measure to overlapping places (plant cover on slopes, and beside the river), merge them into one figure and one map, counted from the data so shared land counts once; never average the two percentages. [2.5]
- Leave out a source that found nothing (an empty register); keep it in `source.notes`. [2.5]
- When two indicators tell the same story (a need, and the help that meets it), make one card: chart the one with a trend and put the other in its text, linking both sources. [2.5]
- One finding, one indicator: fold a threshold share (e.g. residents above a legal limit) into the indicator for the measure it comes from. [2.5]
- Never fill an indicator from an aggregator website when the official publisher has the data; if it can't be fetched, flag it rather than ship a weaker number. [1.4]

## Top summary [2.1]

- 130 words maximum, counted with `len(text.split())`.
- Synthesise across all the dimension's indicators, not just the dramatic ones.
- Lead with the finding, never with a methodology or data-availability caveat.
- Pick 1-3 sharply chosen, borough-specific facts that explain the argument; don't restate every headline number, and don't strip them all out either.
- At most two comparison points; compare with the borough's real peer group (Lewisham is Inner London).
- Compare ward, then borough, then London, then England; plot every level that exists, but keep the summary to one or two. [2.1]
- When the summary describes an indicator, give its figure in plain words, not only a relative position. [2.1]
- Say why, using a sourced cause where one exists; never glue two facts together with unsourced causal language.
- A sourced cause for some indicators isn't licence to claim it explains all of them.
- Don't narrate a chart's datapoints; explain what moved and why.
- Keep the number of distinct years low; drop provenance-only dates already shown in the card.
- Plain words a resident could repeat back; no labels the reader has to decode.
- Every sentence must make sense on first read: one idea each, who or what comes first, conditions after, 25 words at most where possible. Say how something works before saying that it works, and never use a teaser ("the project also shows how much it takes") in place of the point. [3.1]
- Explain any scale or measure as if the reader has never seen it (what it measures, what its range means). [2.1]
- Don't announce a contrast ("tells a better story"); state it.
- Every sentence must land its point; don't end on a list of facts that never says what they show.
- One clause per indicator; amounts, recipients and before-and-after figures belong in the indicator text.
- Cut signpost sentences that only announce what's coming ("the more revealing picture is..."); let the next fact carry the turn.
- State a framework's risk groups as tendencies ("more vulnerable to"), not certainties ("the most likely").
- Don't present one lever as "the solution"; policy belongs in the context cards.
- No decile or "tenth" ranking language in the summary, and no method aside explaining it; state what it means in plain words. [2.1]
- Don't use "and" to join two ideas that don't bear on each other; cut the one that doesn't serve the summary's argument. [2.1]
- For a dimension about a natural process (storing carbon, filtering air), say why it matters to people before giving the figures. [2.1]
- When a dimension protects something (soil, water, habitat), say early on what that thing does for people, not only how it is protected. [2.1]
- Don't open with a thesis built on terms not yet explained ("not job-seekers"); let the facts make the point. [2.1]
- Flow from place to borough to cause; a cause must be sourced at the geography the sentence claims. [2.1]
- Keep indicators on the same theme adjacent in the summary; include a cause only if it changes how the reader understands the finding. [2.1]
- In the summary, give comparisons as a ratio ("nearly two and a half times") or as two percentages side by side, not raw cut-offs or a points gap. [2.1]
- Every fact in the summary must already be lower on the page (indicator text, headline, chart or "Why this is happening"); the summary never introduces anything new. [2.1]
- Don't call a gap "widening" or a survey figure lower unless the margins of error allow it; say it is an estimate. [2.1]
- Open with the finding and its cause, not a slogan ("cleaner than it was, but not clean"). [2.1]
- A summary gives the overview and why it matters; no data caveats or designation detail, and who can act only if that is the page's main point. [2.1]
- The summary's job is to let someone grasp the dimension and its key takeaways quickly, without the details, data points or methods below it: open with one claim that ties the indicators together, use only the facts that support it, then stop. If it runs indicator by indicator, rewrite it. [2.1]
- In the summary, name a measure's plain conclusion, not its definition ("one in ten households is considered to be in water poverty", not "spends more than 5% of its income after housing costs on water"); the definition goes in the indicator text. [2.1]
- Don't end the summary on a list of fixes; those belong in the context and Get Involved cards. [2.1]
- A summary is sensemaking, not a shortened page: say what the indicators add up to (what is protected, what is weak, why it matters), in new words. "Findable below" means the fact is there, never that its sentence is copied; `lint_copy.py` warns above 30% copied. When an indicator changes, rewrite the summary; don't swap one sentence. [2.1]
- Don't end a text on a tacked-on action ("so volunteers pull it up"); end on why the point matters. [2.2]
- Make each point in the summary once: don't restate a national fact for the local area when it says the same thing. [2.1]

## Indicator text ("What this measures") [2.2, 2.5]

- 130 words maximum.
- Findings first, methodology only where the measure is composite or the method changes what the number means.
- Cut source nuances, toolkit refreshes, dated components and geography-provenance reasoning; they go in `source.notes`.
- No filler that restates a trend, and no dismissive words about a positive finding.
- Every claim needs a real source, including text you inherited and didn't write. [2.2, 2.9]
- Describe a measure by what it counts, not by what it isn't ("not a survey of..."). [2.2]
- Unit qualifiers belong in the indicator name, not the headline; no bracketed explainers in the big number.
- Headline stats must read cleanly at phone width (about 390px); check layout changes on a phone-width screenshot as well as desktop. [2.5]
- One headline stat per indicator: when an indicator has sub-series, add it to `singleHeadlineFilter` and headline the most insightful one. [2.5]
- Keep headline units short; a gap between two percentages is "points", never "%", and the label beside it must say "percentage points". [2.5]
- Keep the framework's own indicator even if its data is old; don't swap in a different measure for fresher data without asking. Check what a published figure actually measures. [2.5]
- Figures with different population bases get labelled stat cards, not a shared-axis chart; each card names its base.
- Choose stat-card groups by the framework's own categories, not by singling out one subgroup.
- When the framework's group is narrower than any published category, use the closest proxy and say in the label what it measures. [2.5]
- One comparator per point in indicator text as well as the summary, except that a ward figure may give both borough and London (the ward-borough-London ladder). [2.5, 2.1]
- Describe benefit recipients, health and disability by circumstance in neutral official terms; no "not expected to..." framing or stigmatising survey labels. [2.5]
- The doughnut's bars come from the user's Doughnut Targets Sheet, mirrored in `site/data/doughnut_targets.json`; never edit that file or choose a target yourself. Change the Sheet with the user, then run `scripts/sync_targets.py`. A dimension's bar is its worst scored indicator, never an average; one with no scored indicator is a thin grey cap. [2.6]
- An indicator's `threshold` and `status` in the ward data are reference only and don't move the bar. Give a numeric `threshold` only when a published target covers the same measure and area. [2.6]
- When an indicator's data, name or unit changes, run `python3 scripts/sync_targets.py`: it fails if the indicator lost its target. [2.6]
- Don't leave a bare "appears", "may" or "probably": say what the claim rests on ("the strategy's maps imply") and give the reason for the doubt in the caption. Don't delete a hedge that is still true. [2.5]
- When the page says something is hard locally, the research card should show places that have managed it, and say which lessons could legally and practically work here. [3.2]
- When a card says something is the law, name the law, who must do what, and since when. [3.2]
- No standalone "Target: X" line or dashed target on charts; weave benchmarks into the text. [2.6]
- Spell out acronyms. [7]
- Report survey results with plain verbs, not answer-scale wording ("definitely or tending to"). [2.2]
- Say a category's meaning once in plain words; don't stack official category names and definitions. [2.2]
- No tacked-on figures (", 60% of women"); each figure gets its own subject and verb. [2.2]
- Put a fact under the indicator whose subject it shares. [2.2]
- Explain percentiles and ratios in everyday words ("the best-paid fifth", "the bottom half"), and replace a source's metaphors ("squeeze") with what literally happens; if it needs a second read, rewrite it. [2.2]
- Name distribution groups by position ("bottom 50%", "top tenth"), not "poorest"/"richest". [2.2]
- Keep data-quality figures ("activity not known", sample caveats) in `source.notes`, not the copy, unless they change the finding. [2.2]
- "Why this is happening" only for a real local causal story with evidence; otherwise fold the fact into this text. [2.8]
- A headline must say exactly what its number measures; when a chart carries several measures, make them sub-indicators and headline one by name. [2.5]
- Explain every sharp jump, drop or spike in a chart with a sourced reason, after ruling out a change of method or sample; `python3 scripts/find_jumps.py <dimension>` lists them. If no reason can be found, tell the user and put it in `source.notes`; never guess. [2.5]
- Lead indicator text with the comparison that gives the number meaning (thresholds, then comparator areas); give a trend as one change, never a list of the chart's values. [2.5]
- An indicator belongs to the one dimension it best explains; don't repeat it on another page. [2.5]
- Where a social and an ecological page share a subject, the social page covers what people experience and the ecological page the living system and pressure on it; split indicators, context and Get Involved cards the same way. [2.5]
- Compare a figure with thresholds or with other areas, not both, and never with more than two references. [2.2]
- Say what the thing measured does for people and wildlife, not only how much of it there is (habitats cool the city, reduce flooding, clean the air, support health). [2.2]
- When a measure isn't self-explanatory, say in one plain sentence what it does to people and who is most affected. [2.2]
- Never headline a rank out of thousands; give the count or share of neighbourhoods in a named band ("3 of 7 in the most vulnerable fifth") and keep the rank in `source.notes`. [2.5]
- When the text relies on a total's parts (emissions by source), chart them with the `breakdown` field under the trend chart. [2.5]
- Map and chart tooltips must work on hover and on tap; use the shared `mark-tip` tooltip, not SVG `<title>`. [2.5]
- Don't add unit conversions the reader doesn't need ("a megawatt-hour is 1,000 kilowatt-hours"). [2.2]
- Follow "the gap comes from X" with the sourced real-world reason for it. [2.2]
- Give a change over time a yardstick: the same-period change for London and England. Mention a target only if the figure can be compared with it; otherwise leave the target out of the copy and note it in `source.notes`. [2.2]
- For each indicator, look for the nearest target (local, London, UK) and, if the figure can be compared with it, say whether it is on course. If none fits, say nothing about it; call a proposal a proposal. [2.5]
- When open GIS data exists for a land-based indicator with no trend, map it, telling apart the source's categories with plain-word labels and the official names beneath. If a category is inferred, say so in the caption. [2.5]
- Add a map under the trend chart whenever the measure varies within Ladywell or across Lewisham and open data shows it. Check the finest resolution published before calling a measure too coarse to map. [2.5]
- Check a dataset's licence before mapping it: free to download isn't free to republish. If the headline's own data is "All Rights Reserved", use an open source and say in the caption that the map comes from a different survey. [2.5]
- When a measure barely varies within the ward, colour the whole borough and outline Ladywell. [2.5]
- A map tooltip names the place in words, with no area code. If the source says something specific to each area (what is suggested there, and why), the tooltip says that too, in plain words; what applies to the whole map stays in the text. [2.5]
- If a measure leaves something out, name what is missing; if a chart's context line uses a different measure, its label must say so. [2.5]
- When a comparator swamps the local figure on a chart, use a measure the area can act on and say why it matters; check a series' "unallocated" rows before claiming local growth. [2.5]
- Use the ordinary word for a thing ("generating electricity", not "making electricity"); plain doesn't mean childish. [2.5]
- Spell out a "per household" or "per person" average ("shared equally among all households, solar comes to...") and name both places being compared. [2.5]
- When explaining why something helps, cover the main benefits to the wider system, to bills and to the community before trimming to the cap. [2.5]
- Never tell the reader about our research process: no targets that don't fit, no figures a document dropped, no mismatches between sources, no version history ("first covered 2023 to 2025; its latest update runs to 2026": the title carries the dates). Test each sentence: does it tell the reader about Ladywell or the policy, or about how we checked it? Put them in `source.notes` or the claims log. [2.2]
- On phones, charts fill the column and legends sit under them; use `chartFrame()` and `chartLegend()`. [2.5]
- A long legend goes under the chart on every screen, never beside it where it squeezes the plot; a chart should not look smaller than the map next to it. [2.5]
- If a map's source covers every measure the page's chart plots, offer them all with buttons (`layers` in `AREA_MAPS`). [2.5]

## Context cards [3]

- Every dimension needs at least one local or London policy card as well as the research card. [3.1]
- Give a before and an after, not the points in between ("after a low of 2% in 2012"), unless the detour changes the lesson; keep it in the claims log. [3.1]
- When a card says a place elsewhere does more than London, say what stops London doing the same (powers, money, law), sourced; a bare contrast leaves the reader asking why. [3.1]
- The research card goes where research adds insight the page doesn't already have (what worked elsewhere, how, and why it matters here). It need not touch every indicator: one or two themes in depth beat a thin line on each. Leave out an example that only repeats another card. [3.1]
- A research card makes one argument: open with the idea that links the studies, then let each paragraph develop it. Don't break off mid-story for a local aside ("the Ravensbourne has too much of it" in the middle of Melbourne's results). Drop a finding that doesn't serve it, however interesting; never list study after study ("On X, a study found... On Y, a study found..."). [3.1]
- Write down the one question the research card answers before choosing studies (the page's biggest open question); a study that doesn't answer it goes, even if that leaves an indicator without research. [3.1]
- Don't say what is *not* the case unless the reader already knows why it might be ("Lewisham is not among the councils given longer"); state the positive fact ("applies to Lewisham and most other councils"). Read each sentence knowing only the ones before it. [3.1]
- A card covering more than one policy tells one chain of cause and effect in short paragraphs, each picking up the problem the last one left; no "one plan does X; the other does Y" opener. Bullets are for the parts of one plan. [3.1]
- Make the linking idea concrete: say who gains and what makes the difference ("when the money it earns is invested locally"), not that one thing "shapes" another. If the sentence would fit any topic, rewrite it. [3.1]
- Check for a successor whenever a plan's end date has passed or is close, and title the card with the period the latest update gives. [3.1]
- At most 3 documents including the global research card; 2 is often enough.
- A policy the page's text relies on for a target or cause needs its own card; at the limit of 3, replace the card least tied to the text. [2.5]
- One document per distinct policy area; read the actual document and confirm it's the latest version.
- Once a plan is adopted, read and cite the adopted version, never its draft or pre-submission text. If the council's site is blocked, look for a copy elsewhere and check it is labelled as adopted; don't fall back on "may have changed on adoption". [3.1]
- If a card's document is more than about five years old, look for the programme or strategy that superseded it. [3.1]
- Structure a council-plan card as problem, response, takeaway; end with the one thing the reader should remember. [3.2]
- Never label a sentence "The takeaway:"; let the narrative carry the point, and cut a closing sentence that only repeats the card. [3.2]
- Leave out what a study statistically controlled for; if such a sentence confuses, cut it rather than explain it. [3.1]
- Order a council-plan card: what the plan is and its aims, what it does, its priorities, then the so-what. [3.2]
- If a strategy sets out its own principles or aims, list them in its card before its legal status and tools; they say why it exists. [3.2]
- Make policy cards scannable: when a plan has three or more aims, actions or barriers, use a short lead-in, one bold-labelled bullet each (a full sentence), and a short close. No paragraph over 100 words in any card. [3.2]
- Always answer "why?" and "so what?": a card or indicator text should say why the finding is so (sourced) and what follows from it. [3.2]
- Any target or expected date that has passed needs a progress check, on every edit of that card: say what happened, from a source. If nothing can be found, tell the user and don't leave the old date standing as if it were still ahead. [3.2]
- About 165 words per card; always a source link.
- Describe what the policy does and found, not its process (meeting dates, recommendation counts, working groups); never point back to an indicator on the page. [3]
- Say what a plan prioritises and will do; explain its map, data or method only where that changes the reader's understanding. [3.2]
- Never write that "the causes are clear" or that solutions exist without naming them. [3.2]
- Never say a plan "has priorities" or "practical measures" without naming them; if you can't name them, cut the reference. [3.2]
- End a paragraph on a sentence that connects to its point, not a detached fact. [3.2]
- Say whether a source recommends an example, presents it as a case study, or only mentions it. [3.2]
- Describe a strategy through all the groups it is meant for, not only the easiest to source. [3.2]

## Get Involved cards [4]

- Real, verified local actions only; return `null` rather than inventing one.
- One merged paragraph of about 25-30 words; the whole card is the link.
- No recurring-event dates, waiting lists, "recruiting now" or other status that will date quickly.
- State the practical facts of taking part; never quote an organisation's slogan or pep talk. [4]
- Every dimension needs at least one verified Get Involved card before the page is done. [4]
- A Get Involved card may appear on every dimension it genuinely helps (indicators may not); keep its wording the same on each page. [4]

## Fact-checking [2.9]

- After drafting, show the wording for review when the user is present, then run the `fact-checker` agent on the final text.
- The edit isn't done until every FAIL and UNVERIFIED item is fixed or explained.
- Before the fact-check, run `python3 scripts/lint_copy.py <dimension>` and self-review each changed block against these rules; the fact-checker also reports spec breaches. [2.9]

## Files and pipeline [13, 5.3]

- Edit the dimension's builder in `data/pipeline/build_local_social_with_real_data.py`, then run `python3 scripts/splice_dimension.py <dimension>`; never hand-edit only one ward JSON file.
- Keep `data/lookups/dimension_data_sources.json` in step with every indicator change.
- Never run `assemble.py`; run scripts from the repo root.
- Bump `app.js?v=` (and `styles.css?v=` / `chart.js?v=` separately) in `site/ward.html` whenever that file changes.
- Escape apostrophes in single-quoted JS strings.

## When the user corrects something

- Add the lesson to `DIMENSION_PAGE_SPECIFICATION.md` with its worked example, and add a one-line rule here in the same turn.
