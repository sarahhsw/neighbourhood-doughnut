# CLAUDE.md

Neighbourhood Doughnut: a hyper-local Doughnut Economics data portrait for Ladywell ward, Lewisham. See `README.md` for project structure and the data pipeline. Dimension-page copy and charts live in `site/js/app.js`; indicator source metadata lives in `data/lookups/dimension_data_sources.json`.

## Before touching any dimension-page copy or data

**Read `SPEC_RULES.md`** (about 100 lines, one line per rule) before drafting or editing any dimension-page copy (top summary, "what this measures", "why this is happening", context cards, Get Involved cards) or indicator data - fresh each time, not from memory, since it gets revised.

`DIMENSION_PAGE_SPECIFICATION.md` is the full spec: the same rules with their worked examples, history and reasoning. Don't read it end to end by default (it's about 43k tokens). Open the section a rule points to (e.g. `[2.5]`) when a rule is unclear, when the user's request touches something `SPEC_RULES.md` doesn't cover, or when you're adding a lesson to it.

The rules most often missed:

- **130-word hard cap** on every description block; check with `python3 scripts/check_word_caps.py <dimension>`, don't estimate.
- **Get Involved cards**: one merged paragraph of about 25-30 words, with nothing that will date quickly.
- **Context cards**: max 3 documents per dimension including the research card; 2 is often enough.
- **Don't narrate a chart's datapoints in prose**; explain why it moved.
- **Every number or claim must be verified against a primary source you've actually read**, including text you inherited.
- **One comparison per point**: compare a figure with thresholds *or* with other areas, not both, and never more than two reference points.
- **The top summary introduces nothing new**: every fact in it must also be in an indicator text.
- **The top summary makes sense of the page, it doesn't repeat it**: say what the indicators add up to, in new words; reread the whole summary whenever an indicator changes.
- **Say what a measure means for people's lives**; don't assume the reader knows why nitrogen dioxide or fine particles matter.
- **Name causes and strategies**; never write that causes are clear or solutions exist without naming them.
- **Run the `fact-checker` agent** (`.claude/agents/fact-checker.md`) on new or edited copy before considering it done: after showing the drafted wording for review when the user is present, not before. Brief it with just the dimension and which blocks changed; the agent file holds the standard instructions.

## Scripts (use these instead of rewriting them)

All run from the repo root:

- `python3 scripts/splice_dimension.py <dimension> --check` - confirm the builder in `data/pipeline/build_local_social_with_real_data.py` matches the live data before you edit it.
- `python3 scripts/splice_dimension.py <dimension>` - after editing the builder (social builders in `build_local_social_with_real_data.py`, local ecological builders in `data/pipeline/build_local_ecological.py`), write its output into all three ward JSON files and verify they agree and pass the schema.
- `python3 scripts/check_word_caps.py [dimension]` - word counts against the caps.
- `python3 scripts/lint_copy.py [dimension]` - checks copy against the SPEC_RULES rules a script can test (new facts in the summary, too many comparison points, chart narration, banned phrases, unexpanded acronyms, unnamed causes). Older pages carry known warnings; every block you write or edit must pass.
- `python3 scripts/find_jumps.py [dimension]` - lists sharp year-to-year changes in the charts; each needs a sourced reason in the indicator text.
- `node scripts/render_check.js [dimension ...] [--shots DIR]` - open each dimension page in a headless browser; reports page errors, chart counts, headline values and any "undefined"/"NaN".
- `python3 scripts/sync_targets.py [cells.json]` - the doughnut's bars. Targets are decided in the user's [Doughnut Targets Sheet](https://claude.ai/artifact/UcZTkEMHGoNmhcVnerx7Y6) (read it with the Claude Docs connector: `readCells` on the "Targets" sheet, saved to a file). With the file, it updates `site/data/doughnut_targets.json`; without, it checks that every indicator has a target entry and prints each bar. Run the check after changing any indicator's data or name.
- `python3 scripts/ods2csv.py file.ods outdir` - convert an ODS spreadsheet to one CSV per sheet (pandas can't read ODS here).

## Data sources: what works and what doesn't

- curl goes through a preconfigured proxy. These work: gov.uk, assets.publishing.service.gov.uk, ons.gov.uk (including the Explore local statistics API at `ons.gov.uk/explore-local-statistics/api/v1/data/<indicator>.csv?geo=E09000023,...`), nomisweb.co.uk (API), data.london.gov.uk, trustforlondon.org.uk (chart data at `trustforlondon.org.uk/data/dataset/<id>/csv/`), councilmeetings.lewisham.gov.uk, healthystreetsscorecard.london (chart data via `datawrapper.dwcdn.net/<id>/<n>/dataset.csv`).
- These return bot-check 403s; don't retry them or try to get around them: lewisham.moderngov.co.uk (use the councilmeetings.lewisham.gov.uk mirror, same document ids), ofcom.org.uk and labs.thinkbroadband.com (Ofcom coverage data is on the ONS Explore local statistics API), london.gov.uk, lewisham.gov.uk (and cms.lewisham.gov.uk). Since November 2026 councilmeetings.lewisham.gov.uk has also returned an Azure WAF bot-check page from this environment; council documents may still be reachable on consultation.lewisham.gov.uk, airquality.lewisham.gov.uk or the London Datastore. If a claim can only be checked there, say so and mark it unverified.
- MOPAC's public Power BI dashboards (linked from the quarterly headlines files in the London Datastore's "MOPAC Surveys" dataset) open in the headless browser. They hold borough trends the PDF packs leave out: safety after dark from March 2022, police trust from March 2016.
- Never take a figure from a search-result snippet; snippet figures have been wrong several times.
- Ladywell ward is E05013725 (2022 boundaries). Its 7 best-fit LSOAs (2021): E01003273, E01003274, E01003275, E01003276, E01003278, E01003279, E01003291.

## Copy quality gate (do this every time, in this order)

The user has seen the same spec rules broken repeatedly, so drafting from memory is not enough:

1. Re-read `SPEC_RULES.md` before drafting.
2. Draft, then run `python3 scripts/check_word_caps.py <dimension>` and `python3 scripts/lint_copy.py <dimension>`; fix every warning on the blocks you touched, or be able to say why it is a false alarm.
3. Self-review each changed block against the "rules most often missed" above, one rule at a time, and against any spec lesson that touches the same block type. If the user supplied wording, keep it and change only what a source or rule requires, saying what changed and why.
4. Run the `fact-checker` agent (it now also reports spec breaches) and fix every FAIL, UNVERIFIED and spec breach before reporting the work as done.

## Close the loop on corrections

Whenever the user corrects an approach to dimension-page copy or its surrounding code, in the same turn: add the lesson to `DIMENSION_PAGE_SPECIFICATION.md` the way the spec already does (the concrete example, what was tried first, what the user said, the general rule), **and** add a one-line rule to `SPEC_RULES.md` pointing to it. A fix applied only to the page in front of you is invisible to every future edit.

## If you're delegating this work to a subagent

A subagent started via the `Agent` tool (anything other than a `fork`) does not inherit this conversation's context. Its prompt must **explicitly say** to read `CLAUDE.md` and `SPEC_RULES.md`, comply with the word caps, use the scripts above, and that its copy will be fact-checked (subagents may not have the Agent tool to run the fact-checker themselves; if not, the delegating session runs it after merging). Group delegated work by dimension, and give each parallel subagent its own worktree so their edits to `app.js` and the ward JSON don't collide.

## Working through Todoist tasks

The user's account-level `do-tasks` skill runs the general routine (`/do-tasks:do-tasks`, or "work through my todoist tasks"). What is specific to this site:

- Do the tasks under the copy quality gate above. A task that corrects something on a page is a correction, so close the loop on it too.
- Bump the `?v=` number in `site/ward.html` for each script or stylesheet you change; otherwise browsers keep showing the old one.
- Run `node scripts/render_check.js` on the changed dimensions and look at them at desktop and phone width.
- If the working branch's pull request has merged, restart the branch from the latest `master` before starting.
- Check a task off only once the preview serves the new `?v=` number.

The user's preference: after finishing a block of tasks from Todoist (e.g. the "Claude 🦀" project), give them one preview link for the whole block, not one per task. Previews are built only for pull requests: `.github/workflows/pr-preview.yml` publishes `site/` to `https://sarahhsw.github.io/neighbourhood-doughnut/pr-preview/pr-<number>/`. So the preview link needs an open PR from the working branch against `master`. Link to `.../pr-preview/pr-<number>/ward.html` and name the dimension card to click, since dimension pages have no URL of their own. The preview deploys a minute or two after each push; check the PR's preview comment before sharing the link. When reporting back, just say it's done and give the preview link: no summary of changes or process notes unless the user asks.
