# Dimension Page Specification
## Complete requirements for building a neighbourhood doughnut dimension detail page

---

## 1. Data Requirements

### 1.1 Data Collection

**CRITICAL: NEVER HARDCODE DATA OR TARGETS**

**Single Source of Truth:** `data/lookups/dimension_data_sources.json` - always read this file first to get indicators and source URLs for any dimension.

- **Always fetch latest data from source** - Data values and targets must ALWAYS be retrieved fresh from the official data sources listed in `dimension_data_sources.json`
- **No static values** - Do not copy/paste old figures or use previously recorded values. Always check the current source
- **Check the JSON first** - Before building any dimension page, read `dimension_data_sources.json` to get the current list of indicators and sources
- **Find data independently** - Do not wait for data to be provided. Use web searches, official data sources, and government statistics
- **Verify all figures** - Always check and verify data points against original sources
- **Use factual details only** - Never make up or speculate about data. If data cannot be found, state this clearly
- **Match comparison periods** - When comparing ward-level data to regional/national averages, ensure the time periods match exactly
- **Document data sources** - Keep track of where data comes from for verification
- **Check publication dates** - Always note when the source was last updated and use the most recent available data
- **Identify data vintage** - Record the time period the data represents (e.g., "2022-2024", "Q4 2023", "Academic year 2023/24")
- **Update the JSON** - If you find better/newer sources or URLs have changed, update `dimension_data_sources.json`
- **Classify the data's true geography** - Every indicator's `geography_of_data` field must reflect what the *source* actually covers (Ward / Borough / Water company / London / England / UK), not what the ward page happens to display it on. See section 2.7 for the full taxonomy and worked examples of getting this wrong.

### 1.2 Data Freshness Validation

**Before using any data point, verify:**
- When was the source dataset last published/updated?
- What time period does the data cover? (e.g., "2022-2024", "Academic year 2023/24", "Q4 2023")
- Is there a newer version of this dataset available?
- Has the source URL changed? (Update Section 10 if needed)
- Are comparison benchmarks (London avg, national avg) from the same time period?

**Data vintage documentation:**
- Record `"year": "2023"` or `"year": "2022-2024"` in the data structure
- Note `"accessed": "2026-07-13"` to show when you retrieved the data
- Add `"notes"` field with publication date: "Published June 2024, covering period 2022-2024"

**Hard cutoff: do not cite any data point more than 10 years old, even if it's the only
figure available at that geography.** Added August 2026 after the Health dimension's "Why
this is happening" section cited a 2003-2007 ward-level cardiovascular mortality figure from
a 2009 Director of Public Health report - the *only* genuinely ward-level (not
borough-inherited) health data found anywhere in the dimension, which made it tempting to
keep despite being ~17-20 years old. It was cut once a user pointed out the age. **Rarity of
granularity does not override freshness** - a stale ward-level figure is not better than no
ward-level figure; state plainly that no recent ward-level breakdown exists instead of
reaching for an old one to fill the gap.

**Also re-verify comparative/"driver" claims against current data, not just the mechanism.**
A related issue in the same session: a paragraph named smoking as a shared driver behind
Lewisham's leading causes of death, sourced to that same 2009 report, which also stated
Lewisham's smoking rate was "significantly higher than England." That comparison was true in
2005-09 but is no longer true - current OHID/Fingertips data (Annual Population Survey,
"current smokers" indicator) shows Lewisham's smoking rate has since converged with, and in
the most recent single years (2023: 9.8% vs England 10.9%; 2024: 8.8% vs England 10.4%) fallen
*below*, both London and England. The underlying medical mechanism (smoking causes
circulatory disease and lung disease) is still textbook-true and didn't need re-verifying -
but the *comparative* claim ("Lewisham smokes more than average, which is part of why its
outcomes are worse") did, and turned out to be stale. When a sentence pairs a general
causal mechanism with a local comparative claim, re-check the comparative half specifically -
don't assume it's still true just because the mechanism is permanent. In this case the
comparative claim added nothing to the actual local narrative once verified, so it was
removed rather than corrected - see 2.8 for when a fact belongs in the page at all versus
being cut as a tangent.

**Open-ended phrasing ("since X") on a source that actually stops years ago silently claims
currency the data doesn't have - check the phrasing, not just the number.** Caught by the
`fact-checker` subagent (2.9) on the housing dimension: the top summary read "rents up 50%
since 2011... incomes rose barely 12%," and both numbers were individually correct and
Lewisham-specific - but Lewisham's Housing Strategy actually states them as "50% between 2011
and 2017" and "12% between 2010 and 2018." "Since 2011" (with no end date) reads as an
ongoing trend still true today; the source's own window ends 8-9 years before the page's 2026
publish date. The number wasn't wrong, wasn't fabricated, and traced cleanly to a real
document - it just wasn't being presented with the date range that makes its actual currency
clear. **Fix: always carry a source's own start *and* end date into the page text** ("between
2011 and 2017"), never compress a bounded historical range into open-ended "since X" phrasing,
which implies the trend is still running through to today even when the source stopped
measuring it years ago.

**Relaxation (October 2026): two different-but-close windows may share one merged, approximate
date reference if it stays honest about both - but use a hedged reference, not a false-precise
shared range.** The rule above is about *open-ended* phrasing ("since X" with no end), not
about every pair of distinct date ranges needing their own separate "between A and B" clause
forever. When two figures from the same comparison have start years within 1 year of each
other AND end years within 1 year of each other (e.g. rent "2011-2017" vs income "2010-2018" -
1 year off at each end), they can share one bounded, *openly approximate* reference instead of
two near-identical "between X and Y" clauses back to back.

**First attempt at this got it wrong and is worth recording as its own lesson**: the first
version used the outer/encompassing exact years as if they applied precisely to both figures
("rents grew 50% against incomes up just 12% **between 2010 and 2018**"). A fact-checker pass
caught that this is itself a new inaccuracy, not just a simplification - it asserts the rent
figure spans a precise 8-year window (2010-2018) when the source's own window for that figure
is 6 years (2011-2017), which overstates how slowly rent grew relative to the real data. Exact-
looking merged ranges manufacture false precision for whichever figure doesn't actually match
the stated range. **Fix: use a reference that's openly approximate rather than one that looks
exact** - "in the years to 2018" (bounded at the later, shared-ish end point, deliberately
vague on the exact start rather than asserting a start neither figure's own window agrees on).
An openly-hedged reference is honest about its own imprecision; a confidently-stated exact
range that happens to be wrong for one of the two figures is not. **Still never merge windows
that aren't genuinely close** (e.g. a 2015 figure and a 2024 figure) just to save words, and
still never collapse a merged reference back into open-ended "since X" with no end at all - a
bounded (even if approximate) end point stays mandatory either way.

**Name the edition and the data year (carbon sequestration, December 2026).** The green cover source read "Green Cover 2024" beside a headline dated 2022, and the user asked why the two disagreed. Both were right: the Greater London Authority published the edition in 2024 from aerial images taken mainly in 2022. General rule: when the two years differ, put both in the source name, so the reader doesn't have to work it out.

### 1.3 Historical Data & Trend Analysis

**CRITICAL: For EACH indicator, always extract and plot historical data**

- **Check for time series data** - Most official sources provide historical data spanning multiple years
- **Extract full historical series** - Do not just take the latest value; download the complete time series
- **Create trend arrays** - Structure historical data as `"trend": [{"period": "2020", "value": 65.2}, ...]`
- **Minimum requirement**: At least 3 historical data points where available
- **Ideal coverage**: 5-10 years of historical data to show meaningful trends
- **Plot trends visually** - Charts should display trend lines for each indicator
- **Identify trend direction**: Note whether indicators are improving, declining, or stable
- **Explain significant changes**: Document sharp rises/falls (e.g., pandemic impact, policy changes)

**Where to find historical data:**
- ONS datasets typically include time series going back 10+ years
- Trust for London often provides 5-year trends
- OHID Fingertips has multi-year data views
- Annual reports and statistical releases usually include prior year comparisons

**If historical data is unavailable:**
- State this explicitly: "No historical data available from source"
- Note confidence: `"confidence": "low"` for single data point indicators
- Search for alternative sources that may have longitudinal data

### 1.4 Finding Underlying Data Sources

**CRITICAL: Always trace back to the original government statistical source**

When you encounter aggregator sites (Trust for London, charities, think tanks), **do not stop there**:

1. **Look for data source citations** on the aggregator page
   - Check methodology sections
   - Look for footnotes and data source acknowledgments
   - Find "About this data" or "Data sources" sections

2. **Identify the underlying government statistical release:**
   - Example: Trust for London rent affordability → ONS Price Index of Private Rents (PIPR) + ASHE
   - Example: Trust for London rough sleeping → CHAIN database (GLA) + DLUHC Spotlight
   - Example: Trust for London temporary accommodation → DLUHC Statutory Homelessness Statistics

3. **Access the original source directly:**
   - Government sources provide fuller time series data
   - Original sources have better documentation and methodology
   - You can access data at finer geographic granularity
   - Historical data extends further back

4. **Update `dimension_data_sources.json` with BOTH:**
   - Keep the aggregator URL (e.g., Trust for London) for context
   - Add notes field with underlying source: `"notes": "Underlying source: ONS PIPR (ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics)"`
   - Or create additional entries for the underlying source if substantially different

5. **Common underlying sources:**
   - **ONS** (Office for National Statistics): Life expectancy, housing, income, employment
   - **DLUHC** (Department for Levelling Up, Housing and Communities): Homelessness, housing supply
   - **OHID/Fingertips**: Public health indicators
   - **DWP**: Benefits and poverty statistics
   - **NOMIS**: Labour market (hosts ONS microdata)
   - **ASHE**: Annual Survey of Hours and Earnings (pay data)

**Example workflow:**
```
Trust for London page says "Rent affordability"
→ Check methodology: "Uses ONS PIPR and ASHE data"
→ Access ONS PIPR directly: ons.gov.uk/economy/.../priceindexofprivaterentsukmonthlypricestatistics
→ Download Excel file with full LA time series
→ Extract Lewisham historical values 2015-2025
```

**When the primary source is unreachable, the indicator is unfinished - not finished with an
aggregator figure (Peace & Justice, November 2026).** The July 2026 build couldn't reach the
London Datastore, so it filled "Crime rate per 1,000 population" with a Lewisham borough-wide
93 per 1,000 taken from crime-rate aggregator websites (crimerate.co.uk, homenicom.co.uk),
documented the gap in `source.notes`, and had no trend. The user asked why official sources
(ONS, police, MPS Recorded Crime: Geographic Breakdown) weren't used, and said they expected
trend data. The fix: the MPS ward files give Ladywell's own monthly counts back to November
2020, so the indicator became a true ward rate (119 per 1,000 in the 12 months to October 2026)
with a six-year Ladywell / Lewisham / London series, all three built from the same ward file so
the comparison is like for like. General rule: an aggregator figure is never an acceptable
stand-in for a dataset the official publisher puts out at a finer geography; if the official
source can't be fetched, leave the old indicator alone and flag it to the user rather than
shipping a weaker number, and when you revisit any inherited indicator whose notes say "primary
source not yet queried", fetch it first.

**Count from the council's own register, not a platform's combined copy (brownfield land, December 2026).** The first count of brownfield sites in Ladywell used planning.data.gov.uk's combined file and gave 10. Three of those had been completed or dropped from the register: the platform hadn't carried over their end dates. The council's own file, linked from the same platform, gives 7. The general rule: when a national platform republishes local registers, use it to find the council's file, then count from that file.

### 1.5 Data Interpretation
- **Gender-specific data handling**:
  - If male and female data are similar, use an average figure without explicitly mentioning gender
  - If data points differ significantly between genders, present both and explain the gap
  - Align description data with headline statistics for consistency
- **Contextualisation**:
  - Express figures as percentages where relevant (e.g., healthy life expectancy as % of total life expectancy)
  - Compare to London average and/or national average
  - Identify and explain trend shifts over time
  - Highlight any sharp changes (e.g., pandemic impact, policy changes)

### 1.6 Practical Lessons from Extracting Government Spreadsheets (Housing dimension, July 2026)

These are hard-won lessons from actually downloading and parsing ODS/XLSX files for the
housing dimension. Apply them to every future dimension - they will save hours.

- **No `odfpy`/`pandas.read_ods` in this environment.** Don't assume they're installed -
  check first (`python3 -c "import odfpy"`). If missing, unzip the `.ods` (it's a ZIP
  archive) and parse `content.xml` directly with a small regex-based cell parser (handles
  `table:number-rows-repeated` / `table:number-columns-repeated` compression). `openpyxl`
  and `xlrd` ARE available for the years a release happens to be published as `.xlsx`
  instead - check both.
- **Match rows by ONS/GSS code (e.g. `E09000023` for Lewisham), never by name substring.**
  Footnotes and "imputation methodology" text blocks in these files frequently mention area
  names too (e.g. "totals include imputations for missing values for ... Lewisham ...
  who provided no figures") - a naive `if 'Lewisham' in row` match will silently grab the
  footnote instead of the data row, or the wrong one if the LA name also appears earlier.
- **Check for suppressed/missing data explicitly.** Some quarters/years have no usable
  figure for a given LA (confirmed via footnotes listing which LAs were excluded from
  totals). Don't skip past this silently - substitute the nearest available period, and
  annotate that trend point with a `"note"` field explaining the substitution
  (e.g. `{"period": "2021/22", "value": 19.29, "note": "Dec 2021 quarter (Mar 2022 was
  suppressed - no data submitted)"}`).
- **Charity/NGO/aggregator sites built on Highcharts/Flourish-style embeds often expose the
  full underlying dataset via a hidden endpoint** even when the visible page only shows an
  interactive chart - check the page source for patterns like `/dataset/<id>/csv/` or
  `/dataset/<id>/settings/` before concluding "this data is only available as a chart, not
  downloadable." This is how the full 2015-2025 rent affordability series was found behind
  what looked like a static Trust for London chart.
- **When a data provider explicitly cautions against comparing releases/rounds** (e.g. MHCLG's
  Local Authority Housing Stock Condition Modelling says not to directly compare LA
  estimates year-to-year due to methodology changes), still include the trend, but:
  - set `"confidence": "medium"` instead of `"high"`
  - state the caveat explicitly in `source.notes`
  - treat the series as indicative of direction, not a precise measurement
- **WebFetch truncates/summarizes large CSV API responses instead of returning the raw data**
  (added October 2026, Food dimension). Fetching a Fingertips `all_data/csv/by_indicator_id`
  endpoint via WebFetch for an 11,000+ row national dataset returned only the header row's
  column names, with a note that no data rows were "visible" - the underlying page was fine,
  WebFetch's summarization step just couldn't surface rows it didn't consider worth including.
  **Fix: use `curl` to download the raw CSV to a file, then `grep`/parse it directly** (same
  lesson as the ODS case above, different file format) - don't conclude a dataset has no rows
  for your area just because WebFetch said so; download and check yourself for anything larger
  than a small page.
- **Trust for London keeps every past edition of a chart live as its own dataset CSV - use them
  for a time series** (added November 2026, Income dimension). The income indicators had shipped
  for months with empty trends and notes saying no series "could be retrieved". The current page
  only links the latest chart (e.g. `/data/dataset/1354/csv/`), but older editions of the same
  chart are still served at lower ids (`638` = poverty 2019/20, `926` = 2021/22, `1171` = 2022/23;
  `1500` = low pay 2008-2025 in one file). The first line of each CSV is the chart title, so a
  scan of ids with a ranged request finds them. Two cautions from the same pass: (1) each
  edition's own title gives the year - the live snapshots were labelled "2023" when the
  17.7%/15.2% out-of-work pair was November 2025 and the 13.4%/16.1% low-pay pair was 2025, so
  check the year label against the file, not the old note; (2) for snapshot series whose
  denominators are revised (out-of-work benefits), take each year from the latest edition that
  publishes it and leave out years no edition gives as a %, rather than computing your own.
- **Nomis ward geographies change with boundary reviews.** The claimant count (NM_162_1) for
  Ladywell's current ward code only exists from January 2026 ("Wards (as of May 2025)"); the
  dataset's older ward types are pre-2022 boundaries. Don't join a pre-2022 ward series onto a
  post-2022 one. Plot the ward point(s) as their own `series` next to the borough and London
  lines (spec 2.5), and say in `source.notes` when the ward series starts.
- **Match comparator/aggregate areas by their exact area type and category columns, not just
  area code.** A Fingertips CSV frequently has multiple rows sharing the same parent/area code
  but differing by hidden category columns (deprivation decile, ethnicity, sex breakdown) that
  a naive column-position `awk` split will silently conflate - filter explicitly on `Sex =
  Persons`, `Category Type = ''`, `Category = ''` (or equivalent) to get the single overall
  figure, not a sub-breakdown row that happens to land in the same place.

---

## 2. Page Structure & Content Sections

### 2.1 Top Description (Plain English Summary)
**Location**: Top of dimension detail page
**Purpose**: A dimension-level overview - what the *dimension as a whole* looks like for this
ward, synthesized across every indicator in it. **This is not a summary of one indicator** -
each indicator gets its own "what this measures" treatment further down the page (2.5); this
top block's job is to say what the *collection* of indicators illustrates together.

**Requirements**:
- **Synthesize across ALL indicators in the dimension, don't zoom into one or two.** If the
  dimension has 4 indicators, the reader should come away understanding the shape of all 4,
  not read three sentences about the two indicators that happen to have the most dramatic
  numbers while a fourth goes unmentioned. Revised July 2026 after exactly this happened on
  the housing dimension (3 sentences on rent/temp accommodation/rough sleeping, zero on
  non-decent homes, once that indicator was added).
- **Do not repeat the headline stats verbatim - but don't strip out every number either.**
  Each indicator's exact current value is already shown as a large number in its own card
  just below, so restating "43.6%... 2,363 households... 345 people..." here is pure
  duplication. But removing every number in reaction to that produces something generic
  enough to describe almost any London borough - not useful either (this happened on a real
  first attempt, see Bad example #2 below). **Pick 1-3 sharply chosen, borough-specific facts**
  - not one per indicator, but ones that mechanically explain *why* the indicators move
  together - and build the synthesis around those, instead of either the full stat-dump or
  no numbers at all.
- **Decide the argument first, then keep only the figures that prove it - don't let every
  clause carry its own statistic.** A paragraph where every sentence has a number doesn't read
  as more rigorous, it reads as flatter: when everything is emphasised, nothing is. A reader
  remembers two or three figures from a paragraph at most, so the paragraph should be the one
  doing the choosing, not leaving the reader to sift every number for which ones mattered. The
  job of this section is the headline shape of the dimension - precise supporting figures
  belong in the indicator cards below (2.5), not crammed into the synthesis above them too.
  Revised October 2026 after a user flagged the food dimension's summary as "data heavy" with
  "narrative broken" - an earlier draft read *"Dental decay in five-year-olds (18.9%) and
  diagnosed diabetes (7.2% of adults) both run below the London and England averages...
  Trussell network parcels distributed in Lewisham reached 22,476 in 2025 - nearly triple
  2018's total - having eased from a 2023 cost-of-living peak of 25,659... Reception-age
  obesity (10%) sits close to average, but by Year 6 it has climbed to 24.5%..."* - six
  separate figures competing for attention, with the actual argument (three indicators are
  fine, one tells a worsening story) buried under all of them. Fixed by stating the finding and
  stripping each clause to only the number that proves its specific point: *"Lewisham's
  diet-related health is mixed. Dental decay in five-year-olds and diagnosed diabetes both run
  below the London and England averages. Demand on local foodbanks tells a starker story:
  Trussell network parcels distributed in Lewisham tripled between 2018 and 2025. Child obesity
  more than doubles between Reception and Year 6 - a jump repeated every year since measurement
  began in 2006/07, and slightly worse than London's Year 6 average."* Note what was cut: the
  dental/diabetes exact percentages (the *comparison* - "below average" - is the finding, the
  precise figures add nothing the headline cards don't already show), and the 2023 peak/eased
  detail on foodbank parcels (true and sourced, but a second fact about the same indicator
  competing with the "tripled" headline figure for the reader's attention - that level of detail
  belongs in that indicator's own "what this measures" text, not here). **This sharpens, rather
  than replaces, the "pick 1-3 sharply chosen facts" rule above: the test isn't just "is this
  number accurate and relevant" but "does keeping this number make the argument easier or
  harder to follow" - a true, sourced, on-topic number can still be noise if the paragraph
  already has a number doing that clause's job.**
- **Do not assume or imply a single "the solution."** Describing what the council is doing
  belongs in Section 3 (Local & Broader Context), not here - and even there, don't
  present one lever (e.g. "build more homes") as *the* fix when the underlying reality is more
  contested or multi-sided (e.g. long-term empty homes existing alongside a housing
  shortage). State the situation; let the reader draw conclusions.
- **A genuine, sourced single cause for *some* of a dimension's indicators is not license to
  claim it explains *all* of them - check whether the source supports causation or only
  correlation for each indicator before folding it into one narrative thread.** Revised
  August 2026 after a draft housing summary opened "Lewisham's housing pressures trace back
  to one thing" and then used that framing to cover all four housing indicators. For three of
  them (rent-to-income ratio, temporary accommodation, rough sleeping) the council's own
  Housing Strategy genuinely does draw a direct causal line: unaffordable rents end tenancies,
  and ending of a private tenancy is the single biggest named cause of local homelessness. But
  the fourth indicator, non-decent homes, is only linked to the same population by
  *correlation* in the sourced "what this measures" text - poor conditions "cluster in the
  same low-income, high-rent households" - not by the same causal mechanism (disrepair is
  driven more by landlord under-investment and weak enforcement than by the rent-income gap
  itself). Claiming all four "trace back to one thing" quietly upgrades a correlation into a
  causal claim the source never makes. **Fix: state the causal chain for the indicators that
  genuinely share it, then introduce the correlated-but-distinct indicator as a separate,
  clearly-marked fact** ("the same stretched, low-income renters are *also* disproportionately
  likely to be living in one of the borough's non-decent homes") rather than folding it into
  the single-cause framing. See Bad example #6 below.
- **Too many distinct year/date references in one paragraph breaks reading flow even when
  every individual date is accurate and justified - treat date *count*, not just date
  *accuracy*, as something to actively manage.** Added October 2026 after a user flagged that
  a housing top-summary draft with 8 separate year references (2011, 2011-2017, 2010-2018,
  2020, 2021/22, 2025/26, mid-2024, 2024) made the reader stop to place each number in time
  instead of following the argument. A date can be individually correct, properly sourced, and
  still be one date too many for the paragraph it's sitting in. Before finalizing a top summary,
  count the distinct years/date-ranges in it and ask of each one: is it a trend/comparison
  anchor the sentence can't work without (keep it exact), a pure provenance/vintage stamp that's
  already stated in that indicator's own card below (drop or shorten it), or a window that's
  genuinely close to a neighbouring one (merge them into one openly-approximate reference
  rather than stating both precisely). The two bullets immediately below are the two concrete
  techniques this produced - **don't treat them as the only fix available**; the underlying
  question is always "does this paragraph ask the reader to track more distinct points in time
  than the argument actually needs," and the answer can also just be cutting a less-important
  date-bearing clause entirely if neither technique applies cleanly.
- **When merging two indicators into one sentence to save words, don't let the merge imply
  they share a trend shape they don't actually share.** Added October 2026 after trimming the
  housing summary toward the 130-word cap: "That shows up in both temporary accommodation and
  rough sleeping, up nearly a third since 2021/22 to 345 people in 2025/26" reads as if *both*
  indicators rose by roughly a third - but the "+31%" figure only applies to rough sleeping;
  temporary accommodation actually peaked in mid-2024 and has since eased, a different (and
  more complex) shape entirely. Grammatically attaching one indicator's number to a sentence
  that opens by naming two indicators silently extends that number to both. **Fix: keep each
  indicator's own trend description attached to its own clause** ("rough sleeping is up nearly
  a third... while temporary accommodation has eased from a mid-2024 peak but stayed
  persistently high") even when merging them into a single sentence for length - merging the
  *sentence* is fine; merging the *statistic* across indicators that don't share it is not.
- **When contrasting two indicators' trends in the same sentence, compare them over the same
  time window - don't let one indicator's long-run figure sit next to the other's recent-only
  figure and imply a fair race between them.** Caught on the Water dimension's top summary,
  October 2026: a draft read "per-person water use has stayed stubbornly high, barely narrowing
  since 2019/20... the supply side is moving faster: Thames Water's leakage has fallen by more
  than a quarter since the mid-2000s" - true in isolation for each figure, but the two windows
  aren't comparable: leakage's real fall happened almost entirely *before* 2019/20 (30.9% in
  2005/06 down to 22.6% by 2019/20); over the same 2019/20-to-now window the consumption figure
  actually uses, leakage has also been essentially flat (22.6% to 22.5%, dipping to 24.2% and
  back). Quoting leakage's full 20-year run against consumption's 5-year run made "supply is
  moving faster" a false contrast - both have stalled equally over the period actually being
  compared. **Fix: before contrasting two trends, pull both over the identical window and check
  the comparison still holds** - here, the true finding flipped from "one lever is outpacing the
  other" to "both levers have stalled at the same time," which changed the sentence's entire
  argument, not just its wording.
- **Drop a provenance-only attribution phrase from the top summary once the same attribution
  already appears in that indicator's own card further down the page - but keep the year if
  every neighbouring sentence in the paragraph has one.** Added October 2026 alongside the
  date-density relaxation above, then corrected after a fact-checker pass. "MHCLG puts 16% of
  private rented homes as non-decent in 2024" has two separable things: the *attribution*
  ("MHCLG puts...", already stated in that indicator's own source line further down the page -
  safe to drop) and the *year* (2024, which a fact-checker flagged as a real readability
  regression to cut once removed, because it made that one sentence read as date-less while
  every other sentence in the same paragraph carries an explicit year - 2011, 2020, 2025/26,
  2024 - and an unexplained gap stands out more than it saves). **Fix: trim the attribution
  phrase, keep the year** - "16% of private rented homes are non-decent **in 2024**, against a
  12.9% average for all tenures." This is not licence to drop a date that's doing
  attribution/timestamping, already duplicated elsewhere on the page.
- Compare to regional (London) or national average where it clarifies the overall picture
- **Cap comparison points at two in the headline description - don't stack a third.** Once
  you've picked two things worth comparing (e.g. a target and a current value), resist
  reaching for a third entity just because the data exists. Example: for the water
  dimension, compare the Environment Act 2021 target (122 l/p/d by 2038) against England's
  current per capita usage (136.5 l/p/d) - that's the headline comparison. Don't also work
  in Thames Water's own company-level figures (e.g. its water-stress classification or
  company-specific consumption data) as a third comparison point; that's one more than a
  headline paragraph can hold without becoming a stat-dump. Company/supplier-specific detail
  like that belongs in the indicator card's "what this measures" section further down (2.5),
  not the top plain-english summary.
- Avoid gender-specific mentions unless data differs significantly
- **Hard limit: 130 words maximum.** Count it (`len(text.split())`) before moving on -
  don't estimate.
- **Do not narrate any single indicator's trend chart datapoints.** If a chart below already
  shows "264 in 2021/22, peaking at 353 in 2023/24, declining to 325 in 2024/25" don't repeat
  that exact walk-through in prose - readers can see it. Use the words instead to explain
  *why* things moved or *what it means*, not to describe a line's shape.
- **Lead with a finding, not a data-provenance caveat.** "No local figure exists, so here's
  the national survey it's drawn from and why" is throat-clearing, not a headline - state
  what the data actually shows first, and fold the source/no-local-figure caveat into a later
  clause or sentence instead of opening with it. Revised July 2026 after exactly this happened
  on three England-only-survey dimensions in the same session (community, social_cohesion,
  connectivity), all of which opened with a sentence like "no Lewisham-specific figure exists"
  or "hard to pin to the borough itself" before ever stating what the numbers showed - see Bad
  example #4 below. Note this rule already existed for indicator descriptions (2.2's "lead with
  findings, not methodology") when this happened; it just hadn't been written down for the top
  summary specifically, and got missed here too as a result.
- **State not just what changed, but why - surface the single most load-bearing local
  explanatory fact from the "Why This Is Happening" section (2.8) in the top summary too, if
  one exists.** A summary that only says a gap exists and has moved, without ever saying why,
  skips the thing the reader most wants to know - "what" and "why" are both part of the key
  takeaway, not just the former. Don't invent a new causal claim for this - reuse the one
  already sourced in 2.8, stated briefly (one clause or sentence, not the full paragraph).
  Added October 2026 after the health dimension's top summary described the Lewisham-vs-London
  gap and its decline but never said why, even though 2.8 already had a sourced, concrete
  answer (the deprivation-linked gap in life expectancy between the borough's least and most
  deprived areas) sitting unused one section below. Also watch currency when reusing a 2.8
  figure here: the same live-data check applies in both places - the first version of this fix
  cited a deprivation-gap figure (8.1 years, 2021-23) straight from a council PDF chart, and a
  follow-up check against OHID Fingertips directly (the primary source the PDF itself draws on)
  found a newer period already published (2022-24) *and* a revision to the 2021-23 figure
  itself (8.7 years, not the 8.1 the PDF chart showed, which it had flagged as based on
  provisional population data) - don't treat a council report's chart as the final word once a
  more current primary-source pull is available.

- **Write in plain words; no cryptic labels the reader has to decode.** Caught on the mobility
  top summary, November 2026: it opened "Ladywell's transport accessibility is hyper-local",
  and the user said they weren't sure what it meant. The phrase was standing in for a finding
  ("access is best near the station and drops off a few streets away") instead of stating it.
  Replaced with "Public transport access in Ladywell is best near the station". The same summary
  also ended its first sentence with "since TfL scores access point by point rather than for the
  ward as a whole" - a methodology explanation that broke the narrative (the rule above on
  leading with findings, not methodology, already covers it). **Test: could a resident who has
  never seen the data repeat the sentence back in their own words? If a phrase needs a second
  sentence to explain it, replace it with that explanation.**
- **Every sentence must land its point - don't end on a list of facts that never says what they
  show.** Caught on the connectivity summary, November 2026: "But that single score flattens real
  variation: applying a London-wide framework for who's most likely excluded - [six groups] - to
  Ladywell's own data shows a third of local children live in income-deprived households and 15%
  of residents are disabled." The user called it an incomplete sentence: the six-group aside
  buried the subject, and the sentence stopped at two numbers without saying why they mattered.
  Fixed to "But that score is an average, and it hides groups that London research identifies as
  the most likely to be digitally excluded: a third of Ladywell's children live in
  income-deprived households, and 15% of residents are disabled." The claim comes first; the
  numbers prove it.
- **Compare a borough with its real peer group.** Caught on mobility mode share, November 2026:
  the summary compared Lewisham (71.6%) with the London average (68.1%), which made it look
  above average. The user asked whether Inner London was the better comparison. It is: the
  Healthy Streets Scorecard classes Lewisham as Inner London, where the average is 82.1% and
  Lewisham is 13th of 14. Choosing the all-London average flattered the borough. **Before picking
  a comparator, check which group the source itself places the borough in, and use that one.**

- **One clause per indicator in the summary; the breakdown belongs in the indicator text.**
  Caught on the culture summary, November 2026. The draft opened with a 40-word sentence of
  grant detail ("for 2026-29 arts organisations receive £235,000 a year, down from £386,000 a
  year in 2022-25, with The Albany's anchor grant almost halved"). The user rewrote it as
  "Lewisham's arts funding has been cut by 40%, in line with the wider picture of squeezed
  council arts budgets across England." The cut is the finding; the amounts and recipients are
  already in the funding indicator's own text. Two accuracy tweaks were made to the user's
  wording and flagged back: "dedicated arts grants" (the council's total arts spending in its
  Revenue Outturn returns rose slightly over the same period, so "arts funding" overclaims) and
  "almost 40%" (the cut is 39%). **Rule: state each indicator's finding in one clause; keep
  amounts, recipients and before-and-after figures for the indicator text.**
- **State a framework's risk groups as tendencies, not certainties.** Caught on the
  connectivity summary, November 2026: "groups that London research identifies as the most
  likely to be digitally excluded" read as stronger than LOTI's framework, which names groups
  more vulnerable to exclusion. The user asked to soften it; now "both groups that London
  research identifies as more vulnerable to digital exclusion", after the facts rather than
  before them.

- **Cut signpost sentences that announce a point instead of making it.** Caught on the
  connectivity summary, November 2026: between the coverage finding and the risk-index finding
  sat "The more revealing picture is who's actually at risk of being left behind." The user's
  rewrite simply deleted it. The next sentence already turns to who's at risk, so the signpost
  only delayed it. The same preference showed in the user's culture rewrite, which cut a
  40-word grant breakdown to one clause. **Test: if a sentence contains no fact and only tells
  the reader what's coming ("the more revealing picture is...", "the story is different
  for...", "it's worth looking at..."), delete it and let the next sentence carry the turn.**

- **Explain scales and jargon as if the reader has never seen them.** Caught on the PTAL text,
  November 2026: "both comfortably above the London-wide low end of the 0-6b scale, but a
  reminder that 'Ladywell's PTAL' depends heavily on which part of the ward you mean". The
  user said no one would understand it: it assumed the reader knew what PTAL was, how its scale
  runs, and why a ward has no single score. Rewritten to say what the score measures, that it
  runs from 0 (worst) to 6b (best), and then the finding in plain words: "how well
  connected you are depends on where in the ward you live". **Test: would a resident who has
  never heard of the measure understand the sentence without looking anything up?**
- **Evaluative transitions must say what they mean.** Caught on the energy summary, November
  2026: "Fuel poverty tells a better story." The user said it didn't make sense in context:
  better than what, and in what way? Replaced with the finding itself: "Fuel poverty is about
  average, though: around one in ten Ladywell households were fuel poor in 2024, similar to
  Lewisham and England." Same family as the signpost rule above: don't announce a contrast,
  state it.

- **Never use decile/"tenth" ranking language in the top summary, and don't explain the method
  there either - say what the ranking means in plain words, or leave it to the indicator card.**
  Caught on the income summary, November 2026 (the user had raised the same point before):
  "one of its seven neighbourhoods is among England's most deprived tenth for income and
  employment, while the other six fall between the third and sixth tenths." The user said a
  reader who doesn't know the Index of Multiple Deprivation can't follow "third and sixth
  tenths", and that the fix is not a methodology aside explaining deciles either. Their rewrite
  kept only the plain finding: "Deprivation is patchy within Ladywell: one of its seven
  neighbourhoods is among England's most deprived for income and employment." **Test: if a
  phrase only makes sense once you know how the measure is built, cut it from the summary; the
  scale explanation belongs in the indicator text.**
- **Don't open with a thesis sentence that uses terms the paragraph hasn't explained yet.**
  Caught on the same income summary: it opened "most people on out-of-work benefits are not
  job-seekers". The user said it wasn't clear: the reader doesn't yet know what counts as an
  out-of-work benefit or a job-seeker, so the opening sentence asks them to decode two labels
  before any fact arrives. The user's rewrite dropped the abstract thesis and let the figures
  make the point in order (benefit rate, then the claimant-count share of it, then why).
- **Order the summary so each sentence leads into the next: place, then scale, then why.**
  Caught on the same summary, November 2026: the user said it "feels disjointed, the narrative
  does not flow". The draft opened with a borough thesis, listed poverty, benefits and low pay,
  and only reached Ladywell in its last sentence. The user's rewrite starts with the ward's own
  finding (patchy deprivation), widens to the borough (poverty, then benefits), and ends on the
  cause of the benefits gap. Their version also asserted a cause ("driven primarily by a rise in
  long term sickness and mental health issues within the borough"), which the fact-check could
  not support: no published Lewisham breakdown of the rise by reason was found, and the ONS
  long-term-sickness evidence is national and measures economic inactivity, not benefit
  receipt. That clause was reworded to keep the national evidence national (see the good
  example below). **Rule: one line of argument from local to borough to cause; a cause must be
  sourced at the geography the sentence claims.**

**Good example (multi-indicator, local-to-borough flow; live income summary, November 2026,
user's wording with the last clause corrected after fact-check)**: *"Deprivation is patchy
within Ladywell: one of its seven neighbourhoods is among England's most deprived for income
and employment. In Lewisham, more than a quarter of residents live in poverty after housing
costs, close to the London average, and around two-thirds of them are in a family where someone
works. Out-of-work benefits reach 17.7% of working-age residents, above London's 15.2%, while
the claimant count of job-seekers equals only about two in five of that total. Since 2020, the
rise has mostly come among recipients not required to look for work, a group that includes
people too ill to work; nationally, the number out of work through long-term sickness rose
after the pandemic, often alongside depression or anxiety."*

**Good example (single-indicator dimension, current live text for the health dimension)**:
*"Healthy life expectancy in Lewisham sits below London's average of 62.9 years and has fallen
from 65 years just over a decade ago, with a particularly sharp drop during the pandemic. The
gap is deprivation-linked: as of 2022-24, men in Lewisham's least deprived areas lived 8.8
years longer than men in the most deprived areas. These health inequalities shape how long
residents can expect to live without serious illness or disability."* Note what changed from
an earlier draft: the deprivation-gap clause was added specifically to answer *why* the
Lewisham-vs-London gap and its decline exist, not just restate that they do (see the new bullet
above) - and its figure was pulled from OHID Fingertips directly rather than the council PDF
that originally surfaced it, for the currency reasons described there.

**Good example (multi-indicator dimension, synthesized AND borough-specific; this is the
current live text for the housing dimension, after also passing an adversarial fact-check -
see 2.9)**: *"The private rented sector now houses 27% of Lewisham residents, up from 24% in
2011. Lewisham's Housing Strategy found rents grew 50% against incomes up just 12% in the
years to 2018 - and names ending of a private tenancy as the single biggest cause of local
homelessness, behind roughly half of cases as of 2020. Rough sleeping is up nearly a third
over four years, to 345 people in 2025/26, while temporary accommodation has eased from a
2024 peak but stayed persistently high. The same stretched, low-income renters are also more
likely to live in a non-decent home: 16% of private rented homes are non-decent in 2024,
against a 12.9% average for all tenures."* Several things worth noting about how this differs
from earlier drafts: (1) the rent/income growth figures (Housing Strategy's own ranges: rent
"2011-2017", income "2010-2018") share one openly-approximate reference, "in the years to
2018," rather than two near-identical "between X and Y" clauses back to back - allowed under
the October 2026 relaxation above because the two windows are within a year of each other at
both ends; a first attempt used a false-precise merged range ("between 2010 and 2018" applied
to both figures) that a fact-checker caught as overstating the rent figure's actual 6-year
span - see the relaxation bullet's own worked correction for why the hedged phrasing is the
fix, not the exact-looking one; (2) the non-decent-homes sentence uses "also" rather than
folding it into the causal chain - see the correlation-vs-causation bullet above and Bad
example #6 below; (3) the PRS tenure-share comparison uses the confirmed 2011 Census figure
(24%) rather than an unverified "14% in 2001" that an earlier draft carried forward without
re-checking - a fact-checker pass found no primary source for the 2001 figure and flagged a
real risk it was actually a London-wide 1991 number mistaken for Lewisham 2001, so it was
dropped in favour of a verified comparator (see 2.2's "every inherited claim needs a source"
rule); (4) rough sleeping and temporary accommodation keep separate trend clauses even though
they're merged into one sentence, because the "+31%"/"four years" figure only holds for rough
sleeping - see the "don't merge the statistic across indicators that don't share it" bullet
above; (5) the non-decent-homes sentence drops "MHCLG puts..." (already in that indicator's
own source line further down the page) but keeps "in 2024" - a fact-checker flagged dropping
the year too as a readability regression, since every other sentence in the paragraph carries
one - see the "drop a provenance-only attribution phrase... but keep the year" bullet above.

**Bad example #3 (do not write like this - unsourced causal glue between two real facts)**:
an earlier draft of the good example above read: *"...it's the most common reason a
Lewisham household becomes homeless, **it's why temporary accommodation stays full**, and
**it's part of why** a quarter of the private rented homes people are forced into don't meet
basic standards either."* Both underlying stats (biggest cause of homelessness; a quarter of
PRS homes non-decent) are real and sourced individually. The bolded connective claims -
that the affordability gap *causes* full temporary accommodation, and *causes* non-decency -
are not stated anywhere in any source. They're a plausible-sounding inference dressed as
documented fact, caught only when a user asked "what's the source for this?" and the honest
answer was "no source - I inferred it." **Two real, individually-sourced facts placed next to
each other with confident causal language between them is itself an unsourced claim.** If you
want to connect two facts causally, either find a source that makes that connection
explicitly, or use visibly softer language ("may contribute to", "sits alongside") that
doesn't overstate what's actually known - or just present them as parallel facts about the
same underlying market without claiming either causes the other, as the corrected version
above does.

**Bad example #1 (do not write like this - restates headline numbers)**: *"Housing affordability in Lewisham shows median private rent consuming 43.6% of median household pay... With 18.9 households per 1,000 in temporary accommodation (2,363 households)... and 345 people seen sleeping rough..."* - this just re-lists the headline numbers from the cards below, and ignores any indicator not mentioned in the first sentence.

**Bad example #2 (do not write like this either - overcorrects into genericness)**: *"Housing pressure in Lewisham shows up differently depending on where you look: rents that outpace what people earn, a stretched temporary accommodation system, rough sleeping that hasn't shifted much despite intervention, and private rented homes disproportionately falling short of basic standards. These aren't separate problems - a tight rental market pushes households toward eviction..."* - this was an actual first-attempt fix for Bad example #1, and it *was* a synthesis rather than a stat-dump, but it went too far the other way: strip out every specific number and you're left with a paragraph that could describe housing pressure in almost any London borough. There is nothing here that's identifiably *Lewisham*. **The fix isn't zero numbers, it's the *right* numbers** - 1-3 sharply chosen, borough-specific facts (not one per indicator) that mechanically explain why the indicators move together, the way "27% of residents in PRS, rents +50% vs incomes +12%" does in the good example above.

**Bad example #4 (do not write like this - opens with methodology/caveat instead of a finding)**: *"Both indicators come from DCMS's Community Life Survey, published only at England level - no Lewisham-specific figure exists yet, despite a 2023/24 sample boost meant to enable local estimates. Nationally, loneliness has drifted up: 6.6% of adults felt lonely often or always in 2024/25..."* - the community dimension's actual first-attempt summary. Two full sentences pass - which survey, what geography, why there's no local number, a footnote about a sample-size change - before the reader learns anything about what loneliness or belonging actually look like. The fix: state the finding first ("Loneliness and neighbourhood belonging have moved in the same direction nationally...") and push the source/geography caveat into a subordinate clause later in the paragraph, not the opening sentence.

**Bad example #5 (do not write like this - an uncited "scene-setting" stat presented as fact)**:
the housing dimension's top summary shipped for weeks reading "The private rented sector now
houses 40% of Lewisham residents, nearly double its share 20 years ago" with no inline
citation anywhere in the code. A user later flagged that this contradicted ONS Census figures
they'd found independently: Lewisham's PRS share was actually 27.2% in 2021 (up from 24.3% in
2011). Tracing the likely origin, Lewisham's own selective-licensing evidence base (Sept 2021)
gives a ward-level PRS range of 23.8%-41.1%, with **Lewisham Central at 41.1%** - almost
certainly the real source of the "40%" figure, mistakenly generalised from one high-PRS ward
to the whole borough (or to Ladywell, neither of which it describes). The "nearly double"
*trend* was directionally salvageable once the correct 2001 baseline was used (14.3% → 27.2%
is genuinely close to double) - it was specifically the *headline figure* that was wrong, sitting
unnoticed in the page for weeks because nothing forced it to be checked. **The root cause: this
number wasn't attached to any of the dimension's tracked indicators (it's not one of the four
housing indicator cards), so it read as safe "context" that didn't need the same sourcing
discipline as an indicator description.** It needed exactly the same discipline. **Every
specific number in the top summary - including scene-setting or "context" stats that aren't
literally one of the dimension's tracked indicators - needs a traceable source before it goes
live**, the same as any other claim on the page (see 2.2's "every specific factual claim needs
a real source"). If you can't find or verify a source for a number you're about to use for
scene-setting, either search until you can, use a figure you've already sourced elsewhere on
the page, or cut the number rather than assert it from memory or a plausible-sounding guess.

**Bad example #6 (do not write like this - a real, sourced single cause overextended to cover
an indicator it doesn't explain)**: a draft rewrite of the good example above opened
"Lewisham's housing pressures trace back to one thing" and then described all four housing
indicators - including non-decent homes - as downstream of the private-rented affordability
gap. The affordability-gap-to-homelessness chain (rent-to-income ratio → temporary
accommodation → rough sleeping) is genuinely sourced to the council's own Housing Strategy.
Non-decent homes is not part of that chain in any source - the page's own "what this measures"
text for it only says poor conditions "cluster in the same low-income, high-rent households,"
which is a claim about *which households* are affected, not about what *causes* their homes to
be non-decent (that's more plausibly landlord under-investment and weak enforcement). "Trace
back to one thing" silently converted a shared-population correlation into a shared-cause
claim. The fix: scope the causal language to the indicators that actually share it, and
introduce the correlated one separately ("the same stretched, low-income renters are *also*
disproportionately likely to be living in one of the borough's non-decent homes") rather than
folding it into the single-cause frame. See the correlation-vs-causation bullet earlier in this
section.

**Compare in the order ward, borough, London, then England (Political Voice, November 2026).**
The summary said Lewisham's civic participation ran "about ten points above the national
average", and both survey charts showed only Lewisham and England, although London figures
were in the source notes. The user asked "I thought Lewisham is at London level?" (it isn't:
48% vs London's 41%; it is level with London only on feeling able to influence decisions) and
said: always compare ward to borough to London before comparing with England, but don't put
every comparison in the summary. Fix: London added as a third chart series on both survey
indicators, and the summary compares with London. General rule: the comparison ladder is ward,
borough, London, England; plot each level that exists, compare with the nearest level above
first, and keep the summary to the one or two that make the point.

**Give each indicator's key figure in the summary (Political Voice, November 2026).** The
summary said feeling able to influence decisions "sits above England's but level with London's"
without the number. The user asked for key stats in the summary: "only about a third of adults
agree they can personally influence decisions". General rule: when the summary describes an
indicator, give its figure in plain words ("about a third, 32%") rather than only a relative
position.

**Keep related indicators together in the summary, and drop a "why" clause that doesn't help the
reader (Equality, November 2026).** The summary ran pay inequality, then a sentence on the National
Living Wage and minimum-wage coverage, then wealth, then employment gaps. The user said the
minimum-wage sentence had no clear point and should go, and that the two job-related indicators
(pay inequality and employment gaps) should sit next to each other. General rule: order the summary
by theme, so indicators about the same thing are adjacent; a cause belongs in the summary only when it
changes how the reader understands the finding, otherwise leave it in the indicator text.

**In the summary, give a comparison as a ratio or as two plain percentages, not as raw cut-offs or a
"points" gap (Equality, November 2026).** The summary said the best-paid fifth of jobs "pay £38 an
hour or more, while the lowest-paid fifth pay around £15 or less", and that disabled residents were
"24 points less likely to be in work". The user asked for the ratio instead, to help people make
sense of the pay figures, and asked whether "24 points" meant a percentage. They became "jobs near
the top of residents' pay scale pay nearly two and a half times as much per hour as jobs near the
bottom" and "56% of disabled working-age residents are in work, against 80% of non-disabled
residents". General rule: the summary should hand the reader the comparison already made (a ratio,
or two percentages side by side); leave raw cut-offs and percentage-point gaps to the indicator
text, where they can be explained.

**Join only ideas that bear on each other, and say what the process is for (carbon sequestration, December 2026).** The summary ended "Trees and plants take carbon dioxide from the air and store it as they grow, and many of the borough's trees grow in private gardens, where the council has limited control." The user: "this sentence is odd. the 'and' is linking two unrelated concept." The garden point moved to the green cover text, where it explains why some green cover is hard to protect. The user also asked for the benefit or purpose of storing carbon, which the page had never said. The summary now opens with it: less carbon dioxide in the air means less warming, and so fewer extreme heatwaves and downpours. General rules: if two halves of a sentence have no link but "and", cut or move one; and say why a natural process matters to people before giving its figures.

**The summary is for making sense of the dimension quickly (Water, December 2026).** The summary said
"one in ten households spends more than 5% of its income after housing costs on water", stated safe tap
water twice (for the UK, then for Ladywell), opened a sentence "Underground, more than a fifth of the
water leaks away", and ended on a list of fixes. The user: keep it high level, "one in ten households are
considered to be in water poverty"; the second tap water line "feels duplicative"; the leak sentence was
"a strange way to phrase" it; the fixes were "probably unnecessary in the top line summary"; and the
"goal is to help people quickly make sense of the dimension and the key takeaways without diving into all
the details and data points and methods". General rules: give the conclusion, not the definition or
threshold behind it; make each point once; write plain subject-verb sentences; stop once the takeaways
are made. This replaces the earlier advice to end a summary on what would change things.

### 2.2 Description Writing Style

**CRITICAL: Descriptions must be narrative, concise, and findings-focused**

**Principles:**
- **Lead with findings, not methodology** - Start with what the data shows (the result), not how it was collected
- **Narrative style** - Write as flowing paragraphs that tell a story, not as technical reports or lists
- **Concise and clear** - Every sentence should deliver insight; avoid redundant explanations
- **Focus on implications** - Explain what the data means for residents, not just what it measures

**When to explain methodology:**
- ✅ **Composite metrics** (Health Index, IMD, etc.) - DO explain components, weighting, and scoring methodology in detail
- ❌ **Straightforward metrics** (counts, percentages, rates) - DON'T overly explain how they're calculated
- ❌ **Forward-looking methodology trivia that doesn't change what's shown today** - e.g. "a
  2023/24 sample boost was designed to eventually enable local authority-level estimates, but
  no Lewisham-specific figure has yet been produced" tells the reader about a survey's future
  plans, not about anything they can use now. If the takeaway is just "no local figure exists
  yet," say that in a few words and stop - don't explain the mechanism by which a local figure
  might someday exist.
- ❌ **Coverage/provenance trivia explaining why a borrowed framework technically doesn't apply
  here, when you're about to apply it anyway.** Caught on the Connectivity dimension's LOTI
  section, October 2026: a draft opened "LOTI maps digital exclusion risk across London, but
  that map covers only five pilot boroughs...not Lewisham, so no LOTI-branded Ladywell score
  exists. Its underlying framework is reusable anywhere, though: built from Westminster
  research and validated across those boroughs, it names six groups..." - two full clauses of
  coverage/provenance throat-clearing before the one thing the reader needs (the six groups)
  arrives. Fixed to open directly with "LOTI names six groups with a higher propensity to be
  digitally excluded..." and cut the pilot-borough/validation detail entirely - the reader
  doesn't need to know why a Ladywell-specific LOTI score doesn't exist, only what the
  framework itself says. Same principle as the rest of this section: inner workings of how or
  why a source was used belong in the data layer's notes, not reader-facing prose. **This
  applies to the top summary too, and to parenthetical asides as much as to opening clauses.**
  Caught again November 2026: after the LOTI section itself was fixed, the connectivity top
  summary still carried "(Lewisham isn't covered by the framework's own pilot boroughs)" in
  the middle of its key sentence. The user flagged it as too granular, saying it broke the
  narrative. Cut entirely; the coverage detail stays in the indicator's `source.notes`.
- ❌ **Geography-provenance explanations where a short phrase will do.** Caught on the Water
  dimension's per capita consumption text, November 2026: "no ward or borough breakdown is
  published, but Thames Water's own figure is, used here as the most relevant geography" -
  flagged by the user as too much detail. Replaced with "across Thames Water's supply area,
  which includes Lewisham": the reader needs to know *which* geography the number covers,
  not the reasoning behind choosing it. (The card's geography label already says the rest -
  see 2.7.)
- ❌ **Filler characterisations that restate a trend without adding meaning.** Same Water
  text, November 2026: "Use spiked... then eased back before ticking up again - a bumpier
  path than a steady decline, leaving little net progress" - the user flagged "a bumpier
  path than a steady decline" as adding no value. The preceding clause already described
  the shape. Before keeping a phrase that characterises a trend, ask whether it tells the
  reader anything the clause before it didn't.
- ❌ **Dismissive tone words about a positive finding.** Caught on the connectivity top
  summary, November 2026: "Ladywell's physical connectivity is strong and unremarkable" -
  the user said "unremarkable" read as negative given the borough's genuinely good
  connectivity. The intent was "this isn't where the story is", but the word judges the
  finding instead. State the finding plainly ("is strong") and let the next sentence's
  pivot ("the more revealing picture is...") do the work of shifting focus.

**Good examples:**

*Straightforward metric (rough sleepers):*
"345 people were seen sleeping rough in Lewisham during 2025/26, counted through outreach worker contacts over the year. This represents the most visible form of homelessness - people sleeping on streets, in doorways, parks, or other outdoor locations. The trend reveals a deepening crisis: rough sleeping increased by 31% from 264 in 2021/22 to a peak of 353 in 2023/24..."

*Composite metric (Health Index):*
"The Health Index combines over 50 indicators across three key domains: Healthy Lives (mortality, morbidity, mental health), Healthy People (personal behaviors), and Healthy Places (environmental factors). Each domain is weighted equally and indexed to England 2015 as baseline of 100. Lewisham scores 95.8, indicating health outcomes 4.2% below the national baseline..."

**What to avoid:**
- ❌ "This indicator is measured using the CHAIN database which tracks rough sleeper contacts via outreach workers using a unique identifier methodology established in 1999..." (excessive methodology for simple count)
- ❌ "The data collection process involves..." (methodology before findings)
- ❌ "This metric quantifies the number of..." (stating the obvious)
- ❌ Restating every datapoint the chart already shows (see word-limit rule in 2.1) - e.g.
  don't write "increased from 264 in 2021/22 to a peak of 353 in 2023/24, then declined to
  325 in 2024/25, then rose again" when that's exactly what the reader is about to see
  plotted. Say what it *means* instead. A real example this rule was written to catch and
  then still didn't: an election-turnout indicator description read *"60.7% in 2010... down
  to 37.2% in 2014, a low of 20.88% in 2022, then back up to 42.14% in May 2026"* - four exact
  chart values in a row. It did earn a "why" at the end (turnout tracks how contested the
  race feels), but the fix is to make that point with the one or two values that actually
  support it (the 2022 low and the 2026 rebound), not all four - drop the ones that are pure
  shape-narration. (Note added November 2026: the 20.88% "2022" figure in this example was
  itself wrong. It was a 2023 ward by-election's turnout, and the real 2022 figure is 34.55%.
  See 2.5's turnout bullet. Keep this only as an example of narration, not as data.)
  **This rule is easy to re-break even right after reading it, specifically when writing a
  trend-vs-target comparison sentence** - the instinct to "show your working" by citing the two
  endpoint values is strong precisely because the sentence is making a quantitative claim
  ("barely moved"). Caught on the Food dimension's obesity text, October 2026: a sentence
  reading "Lewisham's Year 6 rate has barely moved since then (23.95% in 2017/18, 24.54% now)"
  was written *after* this exact rule already existed in this file, in the same editing
  session - the parenthetical both endpoints were already plotted on the chart two sentences
  above. Fixed by cutting the parenthetical entirely: "has barely moved since then" carries the
  claim without re-showing numbers the chart already shows. When a sentence compares two chart
  values (a start/end, a before/after a target was set), check whether both values are already
  plotted before citing either one - if they are, state the relationship ("barely moved,"
  "nearly doubled," "fell by half") and trust the chart for the figures.
- ❌ Enumerating every category's exact figure in a breakdown (by tenure, by dwelling type, by
  age group, etc.) instead of stating what the breakdown shows. Added October 2026 after a
  draft housing-indicator addition read "16.0% for private rented, 12.0% for owner-occupiers,
  11.4% for social rented" - a parallel list of numbers, not a finding, and no different in
  kind from restating a chart's datapoints even though no chart for this particular breakdown
  existed yet. The fix: say which end of the range matters and why ("private rented homes run
  furthest from the Decent Homes Standard of the three tenures") and let the exact figures live
  in the headline/chart/source data rather than a second recitation in prose. This generalises
  the chart-restating rule immediately above to categorical breakdowns, not just time series -
  the governing principle is the same either way: **the description's job is to call out the
  trend or pattern, not to be a second place the reader encounters the same numbers already
  shown (or showable) elsewhere on the page.** A second instance caught October 2026, this
  time on a split-sub-series indicator rather than a tenure breakdown: the Food dimension's
  obesity "what this measures" text opened "Obesity is measured separately for Reception-age
  children (4-5) and Year 6 (10-11)... Lewisham's 2024/25 rates were 10.0% and 24.5%" - both
  figures already visible as the chart's two legend lines (and the Year 6 one also as the
  headline big-value, see 2.5's single-headline-filter note), so naming the age brackets and
  restating both numbers added nothing. Fixed to open with the *pattern* instead ("The
  near-doubling between the two ages has held in Lewisham every year since measurement began
  in 2006/07, pointing to the primary-school years as where obesity risk accumulates
  fastest"), trusting the chart/legend to carry which ages and what the actual figures are.
  **This sentence predated the Reception/Year 6 split by months** (written when obesity was
  still one blended indicator, so nothing was redundant yet) and was never revisited when the
  split happened later - a reminder that **whenever you change an indicator's chart or
  headline logic (a split, a single-headline filter, a new sub-series), re-read that same
  indicator's "what this measures"/"why this is happening" prose against this section's
  governing principle, not just against the literal examples listed here.** The principle
  ("don't be a second place the reader encounters a number already shown elsewhere") doesn't
  expire just because the specific wording that violates it was written before the rule had a
  second example - old prose can drift out of compliance as the chart around it changes, and
  nothing flags that automatically.
- ❌ Session/process narration leaking into reader-facing copy - e.g. "could not be confirmed
  this session," "wasn't obtainable this session," "no verified figure was available this
  session." These describe what happened during a research session, not something a resident
  reading the page would find meaningful. If a figure couldn't be sourced, either state the
  gap plainly ("no Lewisham-specific figure is published") or omit the sentence - don't narrate
  the research process itself.
- ❌ Narrating the page's own editorial/sourcing history to the reader - e.g. a food dimension
  draft ended "It replaces an OHID Fingertips modelled food-insecurity risk measure that had
  only two years of data published (2021-22), with no newer round yet in sight." That's true,
  and useful context for whoever maintains this page next - which is exactly what the source
  notes in `dimension_data_sources.json` and the pipeline builder's docstring are for (see
  Section 12/13) - but a resident reading the live page has no reason to care what indicator
  used to be shown here or why it was swapped out. Caught by a user: "no need to tell the
  reader the inner workings of the website." Put provenance/swap history in the data layer's
  notes fields, not in reader-facing prose.
- ❌ Restating the headline number as arithmetic the reader can do themselves - e.g. "a
  household earning £42,500 spends £18,530 on rent, leaving £23,970" repeats the same 43.6%
  figure three ways without adding insight. One clear statement of the ratio is enough;
  spend the rest of the sentence budget on why it matters.
- ❌ Empty scene-setting phrases that add no information - e.g. "Rather than treating X as
  inevitable, the council..." Cut the throat-clearing half of the sentence and start with
  what the council actually did. Every sentence should earn its place; if deleting a phrase
  loses no information, delete it.
- ❌ Spelling out a proxy metric's limitation as its own long qualifying clause when a short
  framing phrase says the same thing. A food dimension draft opened "This counts emergency
  food parcels given out by Trussell-network foodbanks in Lewisham - a direct measure of need
  acted on, not a survey of food insecurity itself, and limited to this one network of
  foodbanks" - three separate caveats (what it counts, what it isn't, its coverage limit)
  stacked into one sentence before the reader learns anything else. Fixed to "Lewisham's
  Trussell-network foodbanks distributed 22,476 emergency parcels in 2025 (7 locations), used
  here as a proxy for the local food insecurity trend" - one framing clause ("used here as a
  proxy for...") does the same disclosure job the three-caveat sentence was reaching for,
  leaving room in the word budget for the trend and the "why." Caught by a user as
  "unnecessarily long," October 2026. A follow-up catch on the same sentence: an intermediate
  draft added "...trend, rather than a direct survey" - redundant once "proxy" is already the
  word doing the work, since a proxy is by definition not the direct thing itself. **Once a
  word already implies a contrast, don't also spell the contrast out.**
- ❌ Padding a list-type claim with filler like "alongside several other X newly added" once the
  concrete fact already stands on its own. Caught on the Water dimension's "Areas of water
  stress" text, October 2026: "...remained so when it repeated the exercise in 2021, alongside
  several other companies newly added to the list" - the load-bearing fact is that Thames
  Water's own classification didn't change between 2013 and 2021; whether *other* companies
  joined the list in the same round adds nothing to that claim and reads as padding reaching for
  a second fact to justify the sentence's length. Fixed by cutting straight to "...remained so
  when it repeated the exercise in 2021." **The general rule: when a sentence's claim is about
  one specific subject (here, Thames Water's own status), don't tack on a clause about what
  happened to other, unrelated subjects in the same dataset/event just because it's also true**
  - if the other-subjects fact doesn't change or contextualise the claim being made, it's a
  tangent dressed as detail, not supporting evidence.
- ❌ Parenthetical clarifications of something the reader can already work out themselves -
  e.g. "the 42% England-wide average (which itself includes London)" - a reader who knows what
  "England-wide" means doesn't need to be told it includes London; the word already carries
  that. Only add a clarifying aside when the fact genuinely isn't inferrable from the term
  itself (e.g. a label that's ambiguous or a source's own inconsistent usage), not as a reflex
  precision-hedge on every geography/scope word.
- ❌ Making the same comparative point twice in one short paragraph with different wording -
  e.g. a draft said both "premature death rates worse than England's" and, two sentences
  later, "a Lewisham death rate well above England's" about the same underlying comparison.
  Say it once; spend the second mention's word budget on a fact that adds information instead.
  **This includes restating a superlative within the same sentence, not just across
  sentences.** Added October 2026 after a housing top-summary draft read "...names ending of a
  private tenancy as the single biggest cause of local homelessness, behind roughly half of
  cases as of its 2020 assessment, **more than any other reason**" - the bolded clause just
  re-asserts "single biggest cause" in different words; it was caught by a user as "feels
  unnecessary." Keep a quantifying figure that adds real information ("behind roughly half of
  cases") but cut any trailing clause whose only job is to restate the superlative/ranking word
  that already opened the claim.
- ❌ Making the same point twice **across different blocks on the page**, not just within one
  paragraph - the rule two bullets up extends, with one caveat below, between the top summary
  and an indicator's own "what this measures"/"why this is happening" text, not just within a
  single block. Caught on the Water dimension's leakage indicator, October 2026: its "what
  this measures" text closed with "Cutting leakage is one of three levers, alongside demand
  reduction and new supply, used to close the projected supply-demand gap; Thames Water's
  government-approved 2024 resource plan commits to deeper cuts as part of its own response" -
  but the dimension's top summary, drafted in the same session, already made the identical
  point ("Both demand reduction and leakage reduction are levers water companies are leaning on
  to close a growing supply-demand gap"). Fixed by cutting the sentence from the indicator text
  entirely and trusting the top summary to carry it.
  **Caveat - this is not a blanket "top summary and indicator text must never overlap" rule.**
  The top summary's job is to synthesize across indicators, so it will legitimately touch
  themes an indicator description also covers - that's expected, not a violation. What to
  avoid is specifically *near-identical phrasing of the same specific claim* repeated in both
  places (as in the caught example above, where both blocks independently spelled out the same
  "three levers / resource-plan commitment" sentence), not thematic overlap in general. **When
  drafting or editing a top summary and an indicator description together (or close in time),
  check whether the other block already states the same specific claim in similar words** - if
  so, keep it in whichever block it fits better (usually the top summary, for a cross-indicator
  point) and cut it from the other - but don't over-apply this to the point of stripping the
  top summary down to only things no indicator ever mentions, since limited, non-verbatim
  repetition of a theme is how a synthesis paragraph is supposed to work.
- ❌ Unexplained acronyms, including inside citation/source names, not just body prose - e.g.
  "85% of COPD" or a source labelled "Lewisham DPH Annual Report" without ever spelling out
  Chronic Obstructive Pulmonary Disease or Director of Public Health. Expand on first use
  everywhere it appears on the page, including small print like source lines - a reader
  encountering the source line first shouldn't hit an acronym before the prose ever defines it.
- ❌ Naming an internal council scheme, checklist, or protocol by its official title when the
  title itself carries no meaning to a reader outside the council - e.g. "rolling out the
  London Damp and Mould checklist" or "embedding the Joint Health and Housing Working
  Protocol." Describe what the thing actually does instead ("training staff to spot and
  report damp and mould," "closer coordination between health and housing services at
  hospital discharge") rather than naming it. This is the same failure as an unexplained
  acronym - a proper noun standing in for an explanation - just without the capital letters
  as a tell. Caught on the Health dimension's council-context card, October 2026.
- ❌ Calling out a single-year exception that doesn't change the broader narrative - e.g.
  "Lewisham's Year 6 obesity rate has run above the London average in every year on record bar
  one (2018/19)." The "bar one" caveat is more precise than "throughout," but that extra
  precision isn't information the reader needs - one anomalous year out of nearly two decades
  doesn't change the finding (Lewisham runs persistently above London), so naming it just adds
  a parenthetical the reader has to parse for no payoff. Fixed to "has run above the London
  average throughout." This is a judgement call, not a ban on ever mentioning exceptions -
  if the exception year is itself the point (e.g. it coincides with a policy change, or it's
  the one year a trend actually reversed), name it; if it's statistical noise that happens not
  to fit a otherwise-clean pattern, drop it and state the pattern plainly. Caught by a user as
  an "insignificant" anomaly not worth calling out, October 2026. **A follow-up word-choice fix
  on the same sentence**: "throughout" was itself replaced with "consistently" - "throughout"
  only names a time span (implicitly "across the whole period"), leaving the reader to infer
  that this means "above London every single year"; "consistently" states that pattern
  directly. When a sentence's whole point is "this held steady/stayed true every time," prefer
  a word that names the pattern itself (consistently, persistently, every year) over a vaguer
  time-span word (throughout, overall, generally) that merely implies it.

**Every specific factual claim needs a real source - including ones you didn't write.**
When editing or rewriting *existing* description text (not just adding new indicators),
audit every specific claim in it - rankings, named statistics, "top N" comparisons,
attributed figures - for a traceable source before keeping it, even if it was already
sitting in the file. Existing text is not pre-verified just because it's already there.
(This project has already had two fabricated-or-wrong claims sit unnoticed in committed code
this way: "Lewisham ranks among London's top five boroughs for homelessness presentations" -
no source anywhere in the repo - and, months later, the housing summary's "40% of Lewisham
residents" PRS figure, which turned out to be a ward-level number (Lewisham Central, 41.1%)
mistaken for a borough-wide one - see 2.1 Bad example #5 for the full trace. Both were removed
once caught, but both should have been caught on first edit, not after a user flagged it.) If
you can't find a source for an inherited claim in a few minutes of searching, cut it - don't
assume it's fine because it predates your session. **This applies just as much to
"scene-setting" or "context" numbers in the top plain-English summary (2.1) as to indicator
descriptions** - a stat feels safer to leave unsourced when it isn't one of the dimension's
tracked indicator cards, but readers can't tell the difference between a verified number and
an asserted one unless every number is actually checked. Treat "I recall this is roughly
right" as equivalent to "unsourced" - verify it fresh or cut it.

**A ranking claim ("Nth lowest/highest of N areas") needs its source to actually compare that
many areas - check the comparison group's size and membership, not just that the ordinal
sounds plausible.** This is now a recurring instance of the general "every claim needs a real
source" rule above, specific to rankings: the housing dimension's "40% of Lewisham residents"
PRS figure (Bad example #5 in 2.1) was a ward's number mistaken for a borough's; a second,
distinct instance hit the Food dimension's dental decay copy in October 2026. A draft read
"Lewisham had the 4th-lowest Reception decay rate of London's 33 boroughs in 2024," sourced to
"an NHS South East London ICB Dental Services presentation to Lewisham Council." The
fact-checker agent found the only "4th lowest" ranking it could trace anywhere was among a
**6-borough South East London ICB comparison group** (Bexley, Bromley, Greenwich, Lambeth,
Lewisham, Southwark) - not London's 33 boroughs at all. The coordinating session then
downloaded the actual NDEP 2023/24 results file directly (per 1.6's technique) and ranked every
London borough itself: only 32 are surveyed (City of London isn't), and Lewisham's 18.9% ranks
**6th-lowest of 32** (tied with Bromley), not 4th. A borough-level source quietly got reused as
if it were a London-wide one because both produce a small, specific-sounding ordinal ("4th
lowest") that reads as equally authoritative regardless of which group it's actually ranking
within - the ordinal's plausibility gives no signal about whether the comparison group matches
what the copy claims. **Fix: when a ranking claim is kept, re-derive it yourself from the
primary data table if at all possible** (filter to the stated comparison group, sort, count)
rather than trusting a secondary citation's framing of its own ranking - and if the real
comparison group is smaller or different from what's claimed, either correct the group size in
the copy (e.g. "of 32 boroughs," not "of 33") or drop the ordinal rather than keep a specific-
sounding number that doesn't trace to the stated group.

**When the fact-checker reports PENDING/UNVERIFIED because its own toolset couldn't reach a
primary source, that is not the same as "probably fine" - finish the verification yourself if
you have the access it lacked.** The fact-checker agent's tools don't include Bash, so it
routinely can't unzip an ODS, parse a large CSV via `curl`, or open a Cloudflare-gated council
PDF the way the coordinating session can (see 1.6's WebFetch/ODS/CSV extraction techniques).
This happened repeatedly across the Housing and Food dimensions: diabetes QOF prevalence,
Trussell's per-location parcel counts, and both NDEP dental-decay surveys were all logged as
PENDING by the fact-checker specifically because its fetch tool truncated or blocked the
primary file - not because the underlying claim was actually in doubt. In one case this also
**overturned** one of the fact-checker's own findings: it marked "7 locations" (Trussell
parcels) as a likely FAIL by comparing it to Lewisham Foodbank's own current locations page,
but a direct download of Trussell's own primary spreadsheet showed "7" is exactly what Trussell
's official count states for 2025 - the fact-checker's secondary comparison source simply wasn't
the one the claim actually cited. Per 2.9's "treat its findings as correct by default" - this
is the documented exception: re-check independently against the primary source itself and
explain, in the verified-claims log, why the finding was wrong. The default is still to trust
the fact-checker; the point is that PENDING/UNVERIFIED specifically (as opposed to FAIL) often
just means "my tools couldn't get there," which the coordinating session's Bash access usually
can.

**Structure for indicator descriptions:**
1. **What it shows** (the finding/current state) - 1-2 sentences
2. **Trend narrative** (how it's changed) - 1-2 sentences
3. **Implications** (what it means) - 1-2 sentences
4. **Methodology** (ONLY if composite/complex metric) - 2-4 sentences

All of the above, combined, must fit the 130-word limit from 2.1 (composite-metric
methodology explanations are the one place a little more room is reasonable - use
judgment, but still aim tight).

**Don't define a measure by what it isn't (Peace & Justice, November 2026).** The crime-rate
text opened "crimes reported to and recorded by the Metropolitan Police, divided by population,
not a survey of residents' experience of crime". The user asked why that last clause was there
at all. Nobody reading a crime count expects it to be a survey; naming the thing it isn't plants
a doubt the reader didn't have and spends words on it. The rewrite says what the count is and,
where it matters, the one way it can mislead (it moves with reporting and recording practice,
and it divides by residents, not the visitors who pass through). General rule: describe a
measure by what it counts; mention an alternative measure only when the page actually shows it
or when its absence changes how the number should be read.

**Don't use the survey's answer-scale wording (Political Voice, November 2026).** The influence
text asked "whether they agree, definitely or tending to, that they personally can influence..."
The user found it hard to understand. "Definitely or tend to agree" is how the survey groups its
answer options; for a reader "agree" carries the meaning. General rule: report survey results in
plain verbs; leave answer-scale groupings ("definitely or tending to", "strongly or tend to") to
`source.notes`.

**Say a category's meaning once, in plain words (Peace & Justice, November 2026).** The summary
read "violence against the person, in particular offences recorded as violence without injury,
which are mostly assaults where nobody is hurt". The user asked for it to be more concise. It
became "violence in which nobody was injured". General rule: don't stack an official category
name, a sub-category name and a definition in one clause; use the plain description and keep the
official names for the indicator text or notes.

**Every figure needs its own subject and verb (Peace & Justice, November 2026).** "70% of
Londoners said they felt safe ..., 60% of women." The user couldn't tell what the trailing "60%
of women" meant. It became "and 60% of women did". General rule: no tacked-on fragments; a
second figure gets its own subject and verb so it reads as a complete statement.

**Put a fact under the indicator it describes (Peace & Justice, November 2026).** London's
"feel safe walking alone after dark" figure sat in the trust-in-police text. The user said it
belonged under the crime indicator, since it is about safety, not about the police. General
rule: place context with the indicator whose subject it shares, not wherever the source that
reported it was discussed.

**Explain a distribution measure with a picture, and replace figurative verbs (Equality,
November 2026).** The pay-inequality text first described the 80:20 ratio as "the rate that only a
fifth earn more than (£38.28 an hour in 2026) against the rate that only a fifth earn less than
(£15.44)", and said National Living Wage rises "squeeze the lower half of the pay scale". The user
found the first sentence very hard to understand and asked what "squeezing" means. It became "Line
up every job held by Lewisham residents from lowest to highest hourly pay. In 2026, a job a fifth of
the way down from the top paid £38.28 an hour: 2.48 times the £15.44 paid by a job a fifth of the
way up from the bottom", and "each rise in the National Living Wage lifts the lowest pay closer to
middle pay". General rule: readability is a hard requirement, not polish. Describe percentiles,
ratios and other distribution measures with a concrete image a resident could picture (line people
or jobs up; say where on the line each figure sits), never with inverted constructions like "the
rate only a fifth earn more than". Replace a source's metaphor (squeeze, compress, bite, spillover)
with what literally happens to whom. Test each sentence by reading it aloud once: if it needs a
second read, rewrite it.

**Use the plain everyday phrase, not a constructed one (Equality, November 2026, second round).**
The fix above went too far the other way: "a job a fifth of the way down from the top paid £38.28 an
hour: 2.48 times the £15.44 paid by a job a fifth of the way up from the bottom", and in the
summary "one a fifth of the way down from the top of the pay scale paid about two and a half times
as much per hour as one a fifth of the way up from the bottom". The user called both cryptic and
asked for normal conversational language such as "top fifth" and "bottom fifth". It became "the
best-paid fifth of jobs paid £38.28 an hour or more, and the lowest-paid fifth £15.44 or less: a
ratio of 2.48". General rule: say it the way a person would say it out loud; reach for the common
phrase ("top fifth", "bottom half") before building a precise but unusual one.

**Say "bottom" and "top", not "poorest" and "richest", for distribution groups (Equality, November
2026).** The wealth indicator was named "% of wealth held by the poorest 50%". The user asked for
"bottom" throughout, name and copy included. General rule: describe distribution groups by their
position ("bottom 50%", "top tenth"), which is neutral and matches the measure, rather than labelling
the people in them.

**Cut caveats about data gaps that don't change the reader's takeaway (Education, November 2026).**
The NEET text and summary said the council "didn't know what a further 2.9% were doing, against 1.2%
across London, so the true share may be higher". The user called it unnecessary data. General rule:
a data-quality figure (records "not known", suppressed cells, sample notes) belongs in
`source.notes`, not in reader-facing copy, unless it reverses or substantially changes the finding.

**Don't convert units the reader doesn't need converted (Energy harvesting, December 2026).** The text
and summary explained that "a megawatt-hour is 1,000 kilowatt-hours, the unit on household bills".
The user called it unnecessary. General rule: the comparison areas give an unfamiliar unit its
meaning; add a definition only if the finding can't be understood without it.

**Say what is behind a gap, not just which category it sits in (Energy harvesting, December 2026).**
"The gap comes from businesses, industry and transport" drew "can you clarify", and the user asked
why London and Lewisham are so far below England. The text now says Lewisham has few workplaces
for its size, 0.44 jobs per working-age resident against London's 1.05, and gives the government's reasons
for London's low emissions. General rule: follow the category with the real-world reason, sourced.

**A change over time needs a yardstick (Energy harvesting, December 2026).** "Use per resident has
fallen by almost a fifth since 2015" prompted "how does this compare to London, national, the SDG
target?" General rule: give the same-period change for London and England, and check whether a target
exists. Mention it only if the figure can be compared with it.

**If a target can't be compared, don't mention it (Energy harvesting, December 2026).** The rule above
first ended "if the obvious target measures something else, say so in one short sentence". That put
"The United Nations' energy efficiency target can't be compared directly" on a page already comparing
Lewisham with London and England. The user asked why it was there when the spec limits comparisons.
The two rules contradicted each other, and `lint_copy.py` couldn't catch it. The exception is gone and
the linter now flags such sentences. General rule: a comparison that doesn't work goes in
`source.notes`; when adding a rule, check it doesn't undo an existing one.

**Don't narrate our research process (Energy harvesting, December 2026).** The Local Power Plan card
ended by explaining that an 8 gigawatt aim in a 2024 statement was missing from the final plan. That
mattered while checking sources, not to a reader. General rule: state what the current document says;
record dropped figures and mismatched sources in the claims log.
The same round then broke this rule: the recycling card opened "first covered 2023 to 2025; its latest
update runs to 2026", the answer to the user's question about whether the plan was current, pasted into
the page. The rule existed, but the linter only knew the phrases from the first case and the
fact-checker itself suggested the wording. General rule: an answer to a question from the user goes in
the reply; the page shows only the result (here, the dates in the title). Both checks now cover this.

### 2.3 Visual Styling
- **Section divider** required after top description: `<div class="section-divider"></div>`
- **Spacing**: Ensure adequate vertical spacing between chart and dimension cards (minimum 48px padding-top)
- **Typography**: Match existing design system fonts and sizes
- **Colors**: Use CSS variables (--ink, --paper, --coral, etc.)

### 2.4 Status Labels and Dots

**CRITICAL: Status labels must be consistent across dimension cards and detail pages**

**Allowed status labels** (only these four):
- **"Shortfall"** - for social dimensions falling below targets
- **"Overshoot"** - for ecological dimensions exceeding safe limits
- **"Within bounds"** - when targets are met
- **"No data"** - when no valid status exists

**Status logic**:
- Indicators marked as `descriptive_only` (tracked without specific targets) should **NOT** show "Tracked, no target"
- Instead, map them to the appropriate status for their ring:
  - Social ring: `descriptive_only` → `shortfall`
  - Ecological ring: `descriptive_only` → `overshoot`
- This ensures status dots on dimension cards match the status pills on detail pages

**Implementation**:
```javascript
// Dimension cards
if (ring === 'social') {
    if (indicators.some(d => d.status === 'shortfall')) status = 'shortfall';
    else if (indicators.some(d => d.status === 'descriptive_only')) status = 'shortfall';
}

// Detail page
if (ring === 'social') {
    if (allIndicators.some(d => d.status === 'shortfall')) status = 'shortfall';
    else if (!status || status === 'descriptive_only') status = 'shortfall';
}
```

### 2.5 Data Indicator Cards
**Location**: Below the plain English summary

**Headline value formatting** (the large bold number/unit, `.big-value` in `app.js`):
- **No bracketed explainer clauses in the headline stat.** A qualifier like "(≥1 operator,
  high confidence)" or "(London-wide, 'completely offline')" reads as messy/disjointed
  stacked onto a big bold number. If the detail matters, it belongs in the grey text next to
  it - the source line, the indicator-meta line, or the "What this measures" paragraph below
  - not appended to the unit in the headline itself. Revised July 2026 after this happened on
  the connectivity dimension's 5G and digital-exclusion indicators; both were trimmed to a
  plain unit ("% of landmass", "people") with the qualifying detail moved into the
  description text, which already covered it in both cases.
- **Numbers of 1,000 or more get comma-separated thousands automatically** - `app.js`
  formats every numeric `snapshot.value` with `.toLocaleString('en-GB')` before rendering it
  as the headline (`renderDimensionDetail`'s `indicatorsToShow.forEach` block). Don't
  hand-format commas into a snapshot value in the pipeline; let the site do it. This also
  means large snapshot values (counts, £ totals) don't need special-casing when added.

**Figures with different population bases: use labelled stat cards, not a bar chart.** Caught
on the connectivity dimension's LOTI key-groups breakdown, November 2026: six Ladywell
figures (children in income-deprived households, disabled residents, residents aged 65+,
unemployed, and so on) were drawn as horizontal bars on one shared 0-100% track, with a
footnote explaining that each was a share of a different population. The user asked what
each % was relative to, and suggested key stat cards instead. Bars on a shared axis invite
side-by-side comparison, which is wrong when the denominators differ (all residents vs
children aged 0-15 vs economically active residents vs businesses). Replaced with a grid of
`.loti-stat` cards, each one a full sentence naming its own base ("33.6% *of Ladywell
children (aged 0-15)* live in income-deprived households"). **Rule: only put figures on one
shared axis when they share a denominator. Otherwise, write the base into each figure's own
label so it can't be misread.**

**Mixing geographies or survey versions in one trend chart: use labelled series, never one
joined line.** Added November 2026 after the user asked for the community dimension's charts
to append the older Community Life Survey (CLS) history to the new Community and Engagement
Survey (CES) figures, with the more recent Lewisham-only data in "a slightly different
colour/label". Each trend point can now carry an optional `series` label (`{"period":
"2025/26", "value": 53.8, "series": "Lewisham"}`); `renderTrendChart` in `app.js` draws each
label as its own line with its own legend entry, and named series keep fixed colours across
every chart ("England" orange, "Lewisham" purple, "England, new survey" amber). Points without
a label behave exactly as before. Rules:
- **Join points into one line only when they share both geography and method.** England CLS
  2018/19-2024/25 and CES 2025/26 community figures *are* joined, because the CES data tables
  state its Community-pathway tables use the CLS methodology "to allow for robust
  comparability with the CLS time-series". The culture arts-engagement figure is *not*: DCMS
  says its 2025/26 CES fall (91% to 84%) may be methodological (CES arts report, footnote 3),
  so the 2025/26 England point is a separate "England, new survey" series.
- **Before switching a snapshot to a newly local figure, check how far back that local series
  really goes.** The loneliness card said 2025/26 was "the first year a genuinely local figure
  exists". In fact the CLS's own local-authority boost had already published Lewisham estimates
  for 2023/24 and 2024/25 (CLS 2024/25 tables, Note 20 and Table A1c) - found only when the
  older tables were actually opened.
- **When a successor survey adds local data, re-check every indicator drawn from the old
  survey, not just the one being updated.** The loneliness and support-network indicators
  were moved to CES in October 2026, but neighbourhood belonging was left on the England-only
  CLS series ("out of scope for this update") even though CES publishes a Lewisham figure for
  it (Table D3: 53.8% in 2025/26). The user caught it.
- **"Published for England only" is a claim like any other: check the data tables before
  writing it, not the release's narrative page.** Caught again November 2026, this time on a
  different dimension: political voice's civic participation and "can personally influence
  local decisions" indicators both said "England-only... no Lewisham or London breakdown", and
  that framing was carried into the top summary ("a steadier national trend"). A fact-check
  then opened the CLS 2024/25 data tables and found Lewisham estimates for both questions in
  2023/24 and 2024/25 (Tables X1c and B5c, Note 20), and the CES 2025/26 releases added a
  third year (civic engagement Table A3, influencing local decisions Table B3). Lewisham turned
  out to be well above England on both (48% vs 38% civic participation; 32% vs 26% can
  influence), so the England-only framing hadn't just hidden a local number, it had hidden the
  page's main finding. In CLS/CES tables, the local-authority breakdown is the sheet with the
  "c" suffix (or the one titled "by local authority"). Search those before writing "no local
  figure exists". Any dimension still drawing on CLS questions with an "England-only" caveat
  (e.g. social_cohesion as of this note) should be re-checked the same way.
- **"I couldn't fetch it" must never become "it doesn't exist" in reader-facing copy.** The
  social_cohesion builder's July 2026 docstring was honest: gov.uk was blocked that session,
  so a Lewisham value "could not be confirmed". By the time it reached the page, that tool
  limitation had turned into a factual claim: "None of these figures has a Lewisham-specific
  equivalent." When the CLS 2024/25 tables were opened in November 2026, all four indicators
  had Lewisham figures (Tables B4c, B6c, B10c, C1c(F)). Lewisham turned out to have *lower*
  trust than England (30% vs 38%) but *higher* cross-background cohesion (83% vs 79%), the
  opposite of what the England-only "drifted down together" summary implied. If a session
  can't reach a source, record that in `source.notes` and the builder docstring, flag it as
  a follow-up, and keep the reader copy to what was actually checked. Don't write a reader-
  facing sentence saying no local figure exists.
- **Re-pulling a series from the primary table also catches small inherited errors.** The
  same pass found the trust indicator's 2021/22 England point stored as 41%, not the
  Timeseries' 42.2%. The volunteering text also claimed formal volunteering drove the
  national fall while informal help "held up far better". Over 2020/21-2024/25 the table
  shows the opposite: informal fell 54% to 44%, formal 30% to 28%. Both were fixed. When you
  rebuild a series, overwrite every point from the source rather than appending to the old
  ones. A larger case, November 2026 (energy): the fuel poverty card had shown Lewisham at
  13.8% for 2022 since July, taken from "cross-checked secondary reporting" while gov.uk was
  blocked. DESNZ's own Table 2 gives 11.1% (14,544 of 131,597 households). The 13.8% traced
  to no DESNZ table at all, and the summary's "above England's 13.1%" story rested on it.
  **A figure recorded as "could not be downloaded, taken from secondary reporting" is a
  follow-up, not a verified number: re-pull it from the primary file the first time access
  allows.**
- **When the source's smallest geography doesn't nest inside the ward, build an openly
  labelled estimate from the areas that mostly overlap, and say which ones.** ONS's EPC Band C
  data stops at MSOA. Ladywell's 7 LSOAs sit in three MSOAs (3 of 4 in Lewisham 011, 3 of 4 in
  014, 1 of 5 in 041). The energy chart's "Ladywell area (est.)" line is the household-weighted
  mean of 011 and 014 only: 041 ("Central Lewisham South") rates 65% Band C+, far above the
  other two, so giving its rate to Ladywell's one LSOA there could badly overstate the ward. Label such a line as
  an estimate in the series name, keep the method in `source.notes`, set the geography to
  `msoa_aggregated`, and don't join it to an older ward figure from a different source (the
  Lewisham Observatory's 2022 ward profile, 43%, is not built on ONS's method).
- **When the geography of an indicator changes, re-check its inherited "why" claims too.**
  The same civic participation text attributed the England 2020/21 peak to "lockdown-era
  mutual aid and local campaigning". Once the full CLS Timeseries was opened, 2019/20 (fieldwork
  mostly before the pandemic) was already 40.9%, almost the same as 2020/21's 41.7%, and no
  source for the lockdown explanation could be found. The claim was dropped, not reworded.
- **An election-turnout figure must be tied to a named election on a named date, from the
  returning officer's declaration or the council's own results page - not just "the 2022
  figure".** Caught November 2026 by the fact-checker on the political voice turnout
  indicator. The page had said for months that "just 20.88% voted in 2022", and that low
  point carried the top summary's "swung sharply" story. The official 5 May 2022 mayoral
  declaration says 34.55%. The 20.88% was the turnout of a single-ward by-election (Deptford,
  9 November 2023), listed on the same council past-results page as the borough-wide results.
  Once corrected, the series (37.4% in 2018, 34.55% in 2022, 42.14% in 2026) showed a modest
  rise, not a swing. The "genuinely contested three-way race" framing also failed: the 2026
  vote was a two-party Green-Labour contest. A wrong number had been propping up a causal
  story. **Rule:** for each turnout point, record the election type (mayoral, ward, by-election,
  general), date, electorate and ballots issued in `source.notes`. Check that the percentage is
  ballots ÷ electorate. Never plot a by-election in the same series as scheduled all-out
  elections.

**Before removing an indicator, check whether another dimension shares its name.**
`getWhatThisMeasures` is keyed by base name, not by dimension. When the income dimension's "Index
of Multiple Deprivation Decile" indicator was removed (November 2026), deleting its text block
would also have blanked the peace_justice indicator of the same name. Grep the ward JSON for the
indicator name across all dimensions first, and leave a shared block in place.

**Choosing between overlapping indicators: keep both only if the gap between them is itself a
finding.** The user asked whether the claimant count duplicated "% on out-of-work benefits".
The claimant count is JSA plus Universal Credit claimants required to look for work; the
out-of-work measure adds sickness-related benefits and UC claimants with no job-search
requirement. In Lewisham in November 2025 claimants were about two in five of the out-of-work
total (14,545 of 38,193), and the non-claimant part had grown since 2020 while the claimant count
fell. Both were kept, and the copy uses the gap to separate job-seekers from people out of work
for other reasons. The survey-based APS unemployment rate was dropped instead: it measures much
the same group as the claimant count with a borough margin of error of nearly two points. **Rule:
when two indicators overlap, check whether one is a subset of the other and what the difference
measures. Keep both only when that difference answers a question the page is asking.**

**The headline value must be the latest figure the chart shows, with the right year.** Caught
on mobility mode share, November 2026: the headline read "72.8% · 2024" while the chart already
had a later (approximate) 2026 point, and the user asked why. Checking the Healthy Streets
Scorecard's own chart data found a second problem: every point was labelled one Scorecard
edition too early (72.8% is the 2025 edition, 75.6% the 2024 edition, not "2023"). Fixed to
71.6% (2026 Scorecard) with the full corrected series. **When a newer figure exists, the
snapshot uses it; when a series is published by edition, label points by the edition the
source uses and check the label against the source's own chart data, not a news report.**

**Headline stats must read cleanly at phone width.** Caught November 2026 from a phone
screenshot: on narrow screens `.value-readout` kept the big number and its grey label side by
side, so "81 %" wrapped onto two lines with the label squeezed beside it. Fixed in
`styles.css`: below 768px the label stacks under the number, which gets the full width.
`app.js` also now attaches units that start with "%" directly to the figure ("81%", "100% of
landmass") instead of after a space. **Check every layout change at about 390px wide as well
as desktop** (`node scripts/render_check.js` covers desktop; take a 390px screenshot too).

**Unit qualifiers belong in the indicator name, not the headline.** Caught on PTAL, November
2026: the headline read "4 to 6 (Good to Excellent) PTAL band, TfL 0-6b scale". The user asked
for the scale to move out of the big number. The scale now sits in the indicator name
("Public Transport Accessibility Level (TfL 0-6b scale)"), which renders in the grey line
under the headline. Same principle as the bracketed-explainer rule above.

**Stat cards: choose groups by the framework's categories, not by picking one subgroup.**
Caught on the connectivity LOTI cards, November 2026: the cards showed "Black, Black British,
Caribbean or African" (Ladywell's largest minority group) and "Bangladeshi" (named in LOTI's
text) as separate cards. The user asked why one ethnic group was singled out out of all of
them, and said Bangladeshi didn't need its own card. LOTI's category is "ethnic communities",
so the cards now show one figure for it: 46.2% of residents from Asian, Black, mixed or other
non-White ethnic groups (Census 2021 TS021). Once each card names its own population base, a
footnote explaining that the bases differ is redundant, and it was removed.

**One comparator per point in indicator text, too.** Caught on mobility mode share, November
2026: "Lewisham sits above London's 68.1% borough average but well below the 82.1% Inner London
average, 13th of the 14 Inner London boroughs" gave three London reference points in one
sentence. The user called it unnecessary. Now "Lewisham is 13th of the 14 Inner London
boroughs, well below their 82.1% average": one peer group, one figure.

**Scope a stat-card group to the framework's actual definition.** Follow-up on the LOTI cards,
November 2026: after the ethnic-group cards were merged into one "46.2% from non-White ethnic
groups", the user asked what happens if it's scoped to low-income ethnic groups, which is what
LOTI names. The Census has no income variable, so the card now uses the closest proxy, labelled
as such: residents from non-White ethnic groups in a household where someone is out of work
through unemployment or long-term illness (8.4%; Census 2021 household deprivation, employment
dimension, via the ONS custom-dataset API). **When a framework's group is narrower than the
nearest published category, find the closest proxy that matches its definition and say in the
label what it measures, rather than showing the broader group.**

**Describe people by their circumstances, in neutral terms, not by what the system doesn't
require of them.** Caught on the income out-of-work benefits text, November 2026: "so the growth
has come among people not expected to job-hunt". The user flagged it as potentially controversial
and asked who these people are. Rewritten to name the official groups Universal Credit doesn't
require to look for work, from gov.uk's own guidance: people assessed as unable to work because of
a health condition or disability, and people caring for a disabled person for at least 35 hours a
week. The same round rephrased a research card line, "over half of those inactive through
long-term sickness reported depression, bad nerves or anxiety", which reused a dated survey term
("bad nerves") and read as a judgement. Now: "over half reported mental health conditions such as
depression or anxiety, often alongside other health conditions". **When writing about benefit
recipients, health or disability, say who people are and why, using the neutral terms the official
source uses; don't reuse survey category labels that read as stigmatising.**

**Cut source nuances from reader-facing text unless they change what the number means.** Caught
on PTAL, November 2026: "TfL refreshed its scoring toolkit in 2025 to reflect network changes
since its 2015 baseline, including the Elizabeth line" was removed at the user's request - true,
but it neither adds to nor balances the narrative. Same for the DERI text's "several components
are dated (some from the 2011 Census)". Keep that kind of detail in `source.notes`.

**For each indicator**:
- **Indicator name** as heading
- **What this measures** section:
  - Brief explanation of the indicator
  - For **composite measures** (like Health Index): Explain in detail
    - List component domains/indicators
    - Explain weighting methodology
    - Describe baseline and scaling (e.g., "indexed to England 2015 = 100")
    - Example: *"The Health Index combines over 50 indicators across three key domains: Healthy Lives (mortality, morbidity, mental health), Healthy People (personal behaviors), and Healthy Places (environmental factors). Each domain is weighted equally and indexed to England 2015 as baseline of 100."*
  - For indicators with a **statutory/regulatory target**, explain not just the number but
    *why that number* - the underlying rationale, not just the figure. A target like "122
    litres/person/day by 2038" means little on its own; readers understand it once they know
    it's a 20% cut from a 140-litre 2019/20 baseline, set because the Environment Agency
    projects a multi-billion-litre/day supply-demand gap by mid-century (climate change
    shrinking supply, population growth raising demand, plus a push to cut unsustainable
    river/aquifer abstraction) - and that demand reduction is the cheapest, fastest of three
    levers used to close that gap, which is why it's a statutory target rather than an
    aspiration. This rationale belongs in the indicator card, not the top plain-english
    summary (which has a 130-word cap, see 2.1) - dig for it in the primary source (the
    government framework/strategy document behind the target, not just the number itself,
    e.g. the EA's National Framework for Water Resources rather than only the Environmental
    Targets Regulations that fixed the figure) and cite it.
- **Historical trend visualization**:
  - Display trend chart/sparkline showing historical trajectory (5-10 years where available)
  - Show ward trend line with comparison benchmarks (London/England) if available
  - Minimum 3 data points required for meaningful trend display
- **Trend comparison**:
  - Compare current value to baseline (e.g., "declined from 62.0 years in 2011-2013 to 58.2 years in 2022-2024")
  - Explain direction of change (improving/declining/stable)
  - Note magnitude and rate of change
  - Identify inflection points or sharp changes (e.g., "sharp drop during pandemic years")
- **Regional/national context**: Compare to London/England averages for same time period

**If an indicator is genuinely measured as separate sub-series (by sex, age group, tenure,
etc.), split it into multiple indicator objects rather than storing one blended/averaged
value - and reuse the existing multi-series chart mechanism, don't build a new one.** The
health dimension already does this for "Healthy life expectancy at birth (Male)" / "(Female)":
two full indicator objects sharing a base name, each with its own `snapshot`/`trend`/`source`.
`renderTrendChart` and the headline value-readout cards in `app.js` already detect multiple
indicators sharing a base name (stripped via a suffix regex) and automatically render separate
coloured lines with a legend, plus one big-value card per sub-series - this is generic
infrastructure, not HLE-specific, even though it was only built for that one case at first.
**Added October 2026 (Food dimension)**: the obesity indicator was originally stored as one
"% of children in reception and year 6 with obesity" value - a simple average of two numbers
that aren't naturally averaged (10.0% Reception vs 24.5% Year 6), which flattened out the
exact divergence the page's own prose called out as the dimension's "clearest signal." Splitting
it into "% of children with obesity (Reception)" and "(Year 6)" - full historical series for
each, pulled fresh from the primary source rather than just re-deriving two numbers from the
blended one - made the chart show what was already true in the text. To extend the suffix
regex for a new split: update **both** occurrences in `app.js` (`indicatorGroups` baseName
computation, and `renderTrendChart`'s own `chartTitle` stripping) to add the new suffix
alternatives, e.g. `/\s*\((Male|Female|Reception|Year 6)\)$/`. **Also check the chart's legend
rendering specifically** - it used to have its own hardcoded, HLE-only string replace
(`.replace('Healthy life expectancy at birth ', '')`) instead of reusing the generic
suffix-stripped `chartTitle`, which meant a new split's legend showed the full un-stripped
indicator name and got clipped by the chart's fixed-width margin. Fixed to derive the legend
label the same way the headline cards do (strip the shared base name, trim, strip
parens) - any future split should confirm the legend renders the short suffix, not the full
name, before considering the split done.

**Not every pair of related numbers should be split this way - only do it when both sides have
a genuine, comparable historical series.** Dental decay (same Food dimension) was deliberately
left as a single blended indicator: Reception has a real multi-year series, but Year 6 was
surveyed nationally exactly once (2022/23) - a single point isn't a trend, so splitting it
would give Year 6 its own indicator card with no chart line to show (see 2.5's "minimum 3 data
points" rule above). Blend-vs-split is a per-indicator judgement call based on whether a real
series exists for each side, not a blanket rule to apply everywhere a number has sub-parts.

**Once split into sub-series, show exactly one headline stat - never one big-value card per
sub-series.** Pick whichever sub-series carries the more meaningful figure for the page's
narrative and let the chart below carry the rest. This is a hard rule, not a default that can
be skipped: equally-weighted headline figures for every sub-series dilutes the one number the
page's own prose is actually built around, and (per 2.1/2.2) a reader should come away with one
clear figure per indicator, not a row of three or four competing ones. The health dimension
does this for Healthy life expectancy (Male shown as the headline, Female plotted in the chart
only); the Food dimension's obesity indicator (October 2026) - Year 6 (24.5%) is the headline,
since it's the figure the dimension's own prose and "why this is happening" text build the
narrative around, while Reception (10.0%) only appears in the chart line/legend, not as its own
big-value card; the Housing dimension's non-decent-homes-by-tenure split (October 2026) - Private
rented (16.0%) is the headline, since the dimension's top summary and "what this measures" text
both center on private renters as the group the indicator's story is about, while Owner-occupied
and Social rented only appear in the chart. **When you split an indicator into sub-series, adding
its baseName to `singleHeadlineFilter` is part of finishing the split, not an optional follow-up**
- a split that leaves every sub-series as its own headline card is incomplete even if the data and
chart are otherwise correct.
Implemented in `app.js` as a `singleHeadlineFilter` lookup (`{baseName: 'which sub-series
substring to match'}`) consulted when building `indicatorsToShow` - keyed by baseName rather
than by group position, so it isn't fragile to a dimension's indicators being reordered (an
earlier version of this logic hardcoded "the first group on the page", which broke the moment
a dimension's indicator order changed). **The trend chart itself is unaffected either way** -
it's called with the full, unfiltered indicator list, so every sub-series still gets its own
coloured line and legend entry even when the headline only surfaces one. **The surfaced
sub-series' label is the full indicator name, not just the suffix** (`indicatorsToShow.length
> 1` is what triggers stripping the base name down to e.g. "(Private rented)" - with a single
surfaced indicator the label renders in full, e.g. "% non-decent homes (Private rented)"), so a
bare suffix like "Private rented" is never shown on its own without the indicator it belongs to.

**Equality employment gaps (November 2026): the rule above, missed again.** Three sub-series
(women vs men, ethnic minority vs White, disabled vs non-disabled) went live with three big-value
cards. The user pointed back to this rule and chose disability as the most insightful gap; it is now
the only headline (`singleHeadlineFilter: {'Employment rate gap': 'Disabled'}`). The miss happened
because the rule lived only here and not in `SPEC_RULES.md`, which now carries it.

**Keep headline units short; a gap between two percentages is "points" (Equality, November 2026).**
The employment-gap headline read "23.7 percentage points". The user asked why not "%" and to keep
it concise. "%" would be wrong: a 23.7% gap reads as a relative difference (23.7% of 79.5%, about 19
points), not the 23.7-point difference between 79.5% and 55.8%. The headline unit is now "points",
and prose says "percentage points" once, then "points". General rule: use the shortest unit that
is still correct, and never put a long unit phrase in a headline.

**Keep the framework's own indicator; don't swap the measure to get fresher data (Equality,
November 2026).** The framework indicator is "% of wealth held by the poorest 50%", whose only
London series (GLA analysis of the ONS Wealth and Assets Survey) ends in 2016-18. To get a series
running to 2020-22 and satisfy the 10-year rule, it was replaced with ONS's 75th:25th percentile
wealth ratio. The user asked for the poorest-50% share back. General rule: the framework indicator
wins. If its only data is old, show it with its real year as the headline, say in the text that it
is the latest published, and keep older trend points when they are the only series for that
indicator (note the exception in `source.notes`). Offer a substitute measure to the user as a
question, not as a silent swap. Also check what a published figure actually measures: the GLA's
"poorest 50%" uses national (GB) deciles, so the London figure covers the 46% of London households
in Britain's poorest half, not London's own poorest half.

**Say "percentage points" where the reader first meets a points figure (Equality, November 2026).**
After the unit was shortened to "points", the user asked whether "24 points" was the same as a
percentage. The indicator is now named "Employment rate gap, percentage points (...)", so the label
under the "23.7 points" headline defines the unit. General rule: a short unit is fine in the
headline only if the label beside it says what the unit is; in summary prose, prefer the two
underlying percentages to a points gap.

**Community and social cohesion are one dimension: "Social cohesion" (November 2026).** Asked to
keep only loneliness, getting on across backgrounds and volunteering in social cohesion, the first
attempt moved loneliness over from the community dimension and left community standing with its
other two indicators. The user said the two dimensions are combined into one. The community
dimension was removed (its belonging and support-network indicators, cards and Get Involved items
with it), leaving Social cohesion with three indicators. General rule: when the user lists the
indicators a dimension should keep and one of them lives in another dimension, ask whether the
dimensions are meant to be merged before moving indicators between them.

**A rank out of tens of thousands is not a headline (Temperature regulation, December 2026).** The
heat vulnerability headline read "10,196 of 33,755 English LSOAs", and the text compared it with
4,895th and 5,257th. The user said this "doesn't mean anything" and that the numbers were too high
to picture. The headline is now "3 of 7" (Ladywell neighbourhoods in the most heat-vulnerable fifth
of England), the comparison is the share of Lewisham's neighbourhoods in the same fifth, and the
text says which factors set those three apart. General rule: turn a national rank into a count or
share of neighbourhoods in a named band, and keep the raw rank in `source.notes`. Don't average
ranks across neighbourhoods; the average hides that some are far more exposed than others.

**When the text names the parts of a total, chart them (Temperature regulation, December 2026).** The
emissions text said homes produced 45% and transport 28%, but the chart showed only the total. The
user asked for a second chart by source. General rule: when a published total has a sector split the
copy relies on, add it under the trend chart with the indicator's `breakdown` field (schema.py),
in the same unit, instead of making it a separate indicator.

**Map and chart details must work on hover and on tap (Temperature regulation, December 2026).** The
map's native SVG `<title>` tooltips didn't appear for the user. Use the shared `mark-tip` tooltip in
`app.js`, and test it with a mouse and with a phone-sized touch screen. **Keep the map tooltip to the place's name** (the area name only; the user found the LSOA code, "Lewisham 011A", unnecessary): a first version listed the
factors raising or lowering the risk, and the user said it added no value and should name the area.

**Say what the target is, or that there isn't one (Temperature regulation, December 2026).** The page
showed "No data" as its status and mentioned only the council's 2030 aim. The user asked whether any
targets exist. The emissions text now gives net zero by 2030 (borough and London) and 2050 (UK law),
with the Mayor's admission that London isn't on course, and the status is "Overshoot". The heat text
says the index has no target and gives the one proposed by the government's advisers. General rule:
for each indicator look for a local, London and national target; state the nearest one with whether
it is on course, and call a proposal a proposal.

**A plan named in the text needs its context card (Temperature regulation, December 2026).** The text
cited Lewisham's Climate Emergency Action Plan for the 2030 target, but the page had no card on it; the
user pointed out the gap. With three cards already there, the plan replaced the Local Plan card, and its
link to the Local Plan is one sentence inside the new card. General rule: if the text relies on a policy
for a target or cause, give that policy a card; at the limit, replace the card least tied to the text.
mySociety's CAPE database (cape.mysociety.org) holds copies of council climate plans when the council's
own site can't be read.

**Say what a partial measure leaves out, and add the national picture (Energy harvesting, December
2026).** The text said solar was "the only renewable source with published output". The user asked
whether other sources were pulled too, then asked for the UK renewable share on the same chart. The
text now names the waste-burning plant whose output is withheld, and the chart has a "UK renewables,
% of generation" line. General rule: name the missing source in the copy, and when a context line uses a
different measure, say so in its label and in `source.notes`.

**Prefer what the borough can build to a share that is always tiny (Energy harvesting, December 2026).**
Solar output as a share of electricity use (1.1%) sat flat beside a UK line at 50%. The user replaced it
with local renewable generation capacity, set in the context of the government's Local Power Plan, and
asked for the benefit of local generation over the national grid. General rule: when a comparison swamps
the local figure, use a measure the area can act on, and say why it matters. Two checks caught errors:
the 8 GW target quoted for the plan is only in a 2024 statement, not the final plan, so read the plan;
and the DESNZ local authority series isn't comparable before 2021, so check "unallocated" rows before
claiming growth. The user also changed "Making electricity" to "Generating electricity": plain wording
shouldn't replace the ordinary word for something. "Smaller per household: 90 watts against 113" also
needed explaining: say how the average is made ("shared equally among all households") and name both
places.
The user then pointed out that the benefits listed missed grid congestion and lower bills. When asked for
the benefits of something, check the list covers the system, bills and community before trimming to fit.

**Map land-based indicators (Biodiversity, December 2026).** The nature recovery indicator showed one
percentage. The user asked for a map like the heat one, separating APIBs from ACBs. The open APIB file
shows nothing in Ladywell because local wildlife sites are left out, which would have read as "nothing
here matters"; the metadata showed ACBs were made by cutting out every APIB, so the difference reveals
them. General rule: read the metadata before mapping an empty layer, and say on the map if a category
is inferred.

**A research card covers the dimension, and a plan near its end date needs a successor check (Energy
harvesting, December 2026).** The card was "Perspectives from global solar research" on a page also
about recycling and local ownership; the user asked why it was limited to solar. It now takes one
finding each on solar, food waste and community ownership. The user also asked whether a "2023-2025"
plan had been replaced: no successor was published, but the latest update runs to 2026, so the title was
out of date. General rule: match the research card to the indicators' themes, choose findings the page
doesn't already make, and title a plan card with the period in its latest update.

**A research card goes where there is insight, not across every indicator (Water, December 2026).** The
card had been about affordable water only, and the user asked about leaks and sanitation, remembering an
earlier Tokyo example. The first fix gave each indicator one line: Tokyo (leaks), Dublin (sewer
blockages) and Philadelphia (bills). The user: "I feel like the global research is now too diluted if we
are trying to cover every indicators. what about only include where there is actually insight to add",
and said leaks and sewage added more than bills, which the automatic discounts card already covered. The
card now covers only Tokyo and Dublin, with room to say how each did it. General rule: for each theme ask
what a reader would learn that the page doesn't already tell them; keep the one or two with the best
answer and explain how they worked. This replaces the advice to match the card to all the indicators'
themes (Energy harvesting, above), which still holds as a check that the best theme wasn't overlooked.

**Leave out a midpoint that doesn't change the lesson (Water, December 2026).** The Tokyo example read
"lost 10.2% of its water in 1992 and 3.5% in 2024, after a low of 2% in 2012". The low had been added so
the fall didn't look steady. The user: "this feels unnecessary extra noise? doesn't really add to the
narrative". It was cut. General rule: a before and an after carry the point; keep the detour in the
claims log unless leaving it out would make the claim wrong.

**Explain a contrast with elsewhere (Water, December 2026).** The card ended "Its food outlet inspections
are targeted at some businesses, while Dublin's programme covered them all." The user asked "why does
thames water only target some?" The page had shown a gap and left out the reason:
Thames Water doesn't normally license restaurants and takeaways, whereas Dublin's licence fees paid for its inspections. A second reason, from
Water UK's guidance (that companies have no right to enter a kitchen), was drafted and then dropped,
because section 171 of the Water Industry Act 1991 gives them one. Check legal claims against the Act. General rule: when a card contrasts London with a place
that does more, find and give the sourced reason for the difference.

**Summary facts must be findable below, and no firmer than the evidence (all pages, December 2026).** Asked to
"fix older summaries", we found Housing's quoted a private rented share, a rent rise and a cause of homelessness
that no indicator text mentioned; they were cut. Health said the life expectancy gap for men was "widening", but
the two estimates' margins of error overlap and the gap had been larger in 2016-18, so "widening" went too.
General rule: a reader should be able to find every summary fact lower on the page, and a change between two
survey estimates is only a trend if the margins of error allow it.

**One measure, one indicator; nothing found, nothing said (Erosion protection, December 2026).** The page had "68% of
steeper ground well covered by plants" and "81% of land beside the Ravensbourne well covered by plants", each with a map.
The user: "can you combine the two indicators?" They are the same measure in two places that overlap, so the figure was
recounted for both together (71%, against 66% across Lewisham) and drawn on one map. The brownfield text also said the
contaminated land register "has no entries, but that doesn't prove all soil is clean". The user: "no need to mention if
there's no entries". An empty result belongs in `source.notes`.

**Ratings, shortages, asides and links (Water provisioning, December 2026).** Four corrections from one review:
- The river's "Moderate" was a big headline above a chart about sewage. The user: "combine [it] into the description,
  but you can bold it so it stands out". The text also said the Agency "aims for good ecological health with low
  confidence", which was "hard to interpret for reader with no prior context". It now names the grade in bold, says it
  is the middle of five, and keeps the useful part: what is wrong with fish and phosphate.
- The water use text explained who may fit meters ("how important is this insight?"). The user wanted "the implication
  of water shortage" and "the factors contributing to this": it now gives the rain, population and climate, then the
  2026 drought and hosepipe ban.
- "Phosphorus feeds algae, and the Ravensbourne has too much of it" sat in the middle of Melbourne's results and
  "feels like a random insert". A local link belongs at the start or end of a story from elsewhere, or on its own indicator.
- Links in captions showed the browser's blue, which "stands out too much". One global `a` rule now covers every link.

**Every sentence must make sense on first read (Water provisioning, December 2026).** The Melbourne
research card opened "Holding rain back where it falls can make a city river cleaner." The user: "this
doesn't make any sense". It gave the result without the mechanism, so a reader couldn't see what rain has
to do with a dirty river. Two more failed: "In dry weather, where enough of the runoff had been dealt
with, phosphorus and summer temperatures fell to the levels of the healthier streams used for comparison"
(two conditions before the subject, study wording) and "The project also shows how much it takes" (a
teaser that says nothing). The rewrite starts with how the problem happens: rain runs off roofs and roads,
drains carry it to the river, and pollution goes with it. General rule: explain the mechanism first, put
one idea in each sentence, start with who or what, and turn study terms into what a person would see.

**A map says what is specific to each area (Biodiversity, December 2026).** The nature recovery map's
tooltips first gave only place names. The user asked for what is suggested in each area and for what
benefit, as the strategy's own map does. The tooltip now gives both, translated from codes ("Tree and
woodland management (M6)") into plain actions ("thin crowded trees") and from official benefit headings
into what they mean ("lower flood risk"). General rule: when the source holds area-specific detail, show it.

**Explain the benefit, and give a strategy's own principles (Biodiversity, December 2026).** The page said
how much land was marked for nature recovery, and what planners must do about it, but not why recovery
matters or what the strategy is trying to achieve. The user asked for the benefits, and expected the
strategy's six principles somewhere on the page, because they explain why it exists. The card had spent its
words on counts (30 priorities, 378 species) and legal status. General rule: say what the thing measured
does for people and wildlife, and list a strategy's stated principles before its powers.

**Score only what has a real target (Energy harvesting, December 2026).** The user asked whether the
energy indicators had targets, and to leave any without one out of the doughnut bar. Energy use per
resident and local generation capacity have none. Recycling did (40% by 2024/25), but it had not been
entered, so the bar showed a placeholder. General rule: enter a threshold when a published target covers
the same measure and area; otherwise leave it empty. (Since January 2027 the bar is set from the targets
Sheet, not from `threshold`: see 2.6.)

**Say where a doubt comes from (Biodiversity, December 2026).** The text said land "appears to be
counted as important for nature already" and the user asked why the uncertainty. Deleting the hedge was
tried first, and the fact-checker rejected it: the open data omits local wildlife sites, so the category
is our deduction. The fix was to say what the claim rests on ("the strategy's maps imply") and give the
reason in the map caption. General rule: a bare "appears" leaves the reader guessing; name the basis and
the reason, and never remove a hedge that is still true.

**Make the linking idea concrete (Energy harvesting, December 2026).** The research card opened with "How a
scheme is set up shapes what residents get from it", written to join studies on community energy and
recycling. The user called it "too abstract": it names no scheme, no resident and no benefit. The rewrite
says what makes the difference in each case: energy income invested locally, charges for
what people throw away, easier recycling. General rule: if an opening sentence would fit a card on any topic, it says nothing;
state the finding itself.

**Map every measure that varies locally, from data we may republish.** After seeing the heat and nature
maps, the user asked to "map all that could be mapped". The first answer had been too quick: it called
air pollution too coarse to map because the background model uses 1 km squares, when the London
Atmospheric Emissions Inventory publishes the same pollutant in 20-metre squares. So check the finest
resolution published by anyone before ruling a map out. Licence decides the rest. City Hall's 2024 tree
canopy and green cover shapes are free to download but marked "All Rights Reserved", so the tree map uses
Forest Research and Forestry Commission data under the Open Government Licence, the caption says it draws
on different surveys from the headline, and green cover has no map. Fuel poverty and digital exclusion
vary little inside Ladywell, so those maps colour all of Lewisham and outline the ward. All five are built
by `data/pipeline/build_area_maps.py` and drawn by `renderAreaMap()` from the `AREA_MAPS` list in `app.js`;
they sit under the trend chart and never replace it.

**A summary makes sense of the page (Energy harvesting, December 2026).** The first version gave each
indicator a sentence or two in page order. The user said it "reads very duplicative of the page just more
condensed, rather than a higher level sense making statement". The rewrite opens with one claim
("Lewisham could get more out of its own energy and waste"), uses a few figures to support it, and ends on
who gains and where the test lies. General rule: if the summary can be split into one chunk per indicator,
it is a condensed page; find the claim that joins them.

**Show who has solved it, and what transfers (Energy harvesting, December 2026).** The page said recycling
is harder in flats and stopped there; the user asked how places with mostly flats manage. Taipei, Seoul
and Lambeth answered it. English councils generally can't charge households for rubbish collection, so
the card says Lambeth is the closest model. General rule: pair a local difficulty with places that have
managed it, and say which lesson could work here.

**Explain a law in full (Energy harvesting, December 2026).** "Finishing the rollout is now a legal
matter" left the user asking for the legal context, and "whether the rest is collected separately" left
them asking what it meant. General rule: name the law, who must do what and since when, and end on an
action the reader can picture.

**On phones, charts fill the column and legends go underneath (December 2026).** Trend charts kept
their desktop 600px layout on phones, so the plot shrank beside its legend with tiny labels and
blank space above and below. The user asked for full-width charts with the legend under them.
General rule: draw charts with `chartFrame()` and `chartLegend()` in `app.js`, and check a 390px
screenshot of every dimension that has a chart when chart code changes.

### 2.6 No Separate "Target" Line or Marker

**As of July 2026, dimension pages do NOT render a standalone "Target: X" line or a dashed
target line/label on the trend chart.** This was tried and then deliberately removed
site-wide (both the `.target-line` div under the headline value, and the dashed
threshold line drawn on the SVG chart) because it read as a duplicate, disconnected
restatement of a number better explained in the narrative.

- The `threshold` field (value/unit/description) still exists in the data schema and should
  still be populated when a real benchmark exists - it's useful data and may be
  re-surfaced later - but **do not add UI that renders it as an isolated "Target: X" label**.
- Instead, weave the benchmark comparison into the "what this measures" narrative text
  itself (e.g. "...exceeds the 30% threshold that housing experts consider the ceiling for
  sustainable costs..." rather than a separate line reading "Target: 30%").
- If you're extending `app.js`, do not reintroduce `target-line` rendering or a target
  dashed-line/text pair inside `renderTrendChart` without this being an explicit, deliberate
  product decision (check with whoever's driving the session first).

**How the doughnut's bars are set (January 2027).** The ring used to average every indicator that had a
`threshold`. The user's Sheet scores each dimension on its worst indicator instead, because an average lets a
good result hide a bad one: air quality averaged 35% over the World Health Organization guidelines while
fine particles alone were 72% over. Averaging also meant that adding a better-performing indicator (clean
electricity, 23% short) would have shortened the bar set by recycling (32% short). Three rules follow:

- Targets are decided in the Sheet (link in `CLAUDE.md`) and mirrored into `site/data/doughnut_targets.json`
  by `scripts/sync_targets.py`. The Sheet may use a target that isn't official ("everyone", a widely used
  benchmark); its Basis column says which. `threshold` and `status` in the ward data no longer move the bar.
- A bar's length is exactly its score times the longest bar. Nothing is padded: met dimensions, and those
  with no target, are a thin cap. Before this, dimensions with no target were drawn half-length, longer than
  most that had been measured, and short bars were all stretched to one minimum length.
- Some indicators are scored on a different measure from the page's headline, because the headline can't be
  compared with a target: leakage and emissions as a cut since a base year, water per person rather than per
  household. Those entries carry their own `value`, which must be updated in the Sheet when the data is.

### 2.7 Geography Level Labelling

**Every indicator must clearly state the resolution of its underlying source data**, not
just imply it by being shown on a ward page. This is a `Dimension`'s `geography_of_data`
field (`data/pipeline/schema.py`, `GeographyLevel` enum), and it's rendered on-page in the
source line for every indicator group (`geographyLabel()` in `site/js/app.js`) - e.g.
"Source: MHCLG ... · Borough (Lewisham) · last updated 2026-07-14".

**Fixed taxonomy** (enum value → on-page label → meaning):

| Enum value | On-page label | Meaning |
|---|---|---|
| `ward` | Ward | Measured for Ladywell specifically - true ward-level granularity |
| `lsoa_aggregated` / `msoa_aggregated` | Neighbourhood (LSOA/MSOA) | Small-area statistical geography, aggregated up to/for the ward |
| `postcode_aggregated` | Postcode area | Aggregated from postcode-level data |
| `borough_inherited` | Borough (Lewisham) | Local-authority-level figure, applied uniformly to every ward in Lewisham |
| `water_company` | Water company (Thames Water) | Set by the water company's supply-area boundary, which doesn't align with borough or ward boundaries |
| `water_body` | River water body (Ravensbourne) | An Environment Agency river water body (Water Framework Directive classification unit), e.g. Ravensbourne (Catford to Deptford), which runs through Ladywell Fields. Added November 2026 for the local ecological water provisioning page |
| `london_inherited` | London-wide | Greater London figure, applied uniformly to every ward in the city |
| `england` | England-wide | England-only source (won't include Scotland/Wales/NI figures even if the source's title says "national" or "UK") |
| `uk` | UK-wide | Genuinely UK-wide source |

`national_inherited` still exists in the enum for older records but is **deprecated** -
it conflated England-only sources with genuinely UK-wide ones, which matters (e.g. DCMS's
Community Life Survey and MHCLG's English Housing Survey are both England-only; ONS
healthy life expectancy is UK-wide). Use `england` or `uk` explicitly for anything new, and
fix a `national_inherited` value to one of the two when you're already touching that
indicator.

**Why this matters**: a ward-page reader has no way to tell "measured for Ladywell" from
"Lewisham's borough-wide number, shown identically on all 15 ward pages" from "Thames
Water's supply-area classification, which doesn't follow council boundaries at all" unless
the label says so. Getting this wrong doesn't just mislabel a field - it lets contradictions
slip past unnoticed. Two examples found and fixed in a July 2026 audit of every indicator
in the live data:
- Three health indicators used the bare string `"local_authority"`, which isn't a valid
  `GeographyLevel` value at all (should have been `borough_inherited`) - a hand-splice typo
  that happened to still round-trip through `from_dict()`/`to_dict()` without erroring, so
  it went unnoticed until an explicit audit.
- Both water indicators were labelled `national_inherited`, even though one ("Per capita
  water consumption") is a genuine England-wide Defra/EA figure and the other ("Areas of
  water stress") is Thames Water's own company-specific regulatory classification - two
  different geographies wearing the same label. Split into `england` and `water_company`
  respectively.

**When adding a new indicator**: pick the taxonomy value that matches what the *source*
actually measured (check the source's own methodology/coverage notes, not just its name -
"National X Survey" is frequently England-only), not the value that sounds most authoritative.

### 2.8 "Why This Is Happening" Section (Local Causal Context)

**Added August 2026, after a user looked at the Healthy Life Expectancy chart and asked "why
is it declining?" - a question the page didn't answer anywhere.** Not every indicator needs
this section; add it only where a reader's obvious next question genuinely isn't covered by
"What this measures" or the council-context card, and only where you have real evidence to
answer it with (see the "don't pad with tangents" rule below).

**This section is for a real local causal story - a trend with a "why" worth explaining -
not a vehicle for every sourced fact you find.** If a council document gives you one good
supporting fact but there's no actual trend or pattern to build a causal narrative around,
fold that fact into "What this measures" (2.5) as a short clause instead of standing up a
full why-section for it. Caught on the Housing dimension's non-decent-homes-by-tenure split,
October 2026: research turned up a genuinely Ladywell-specific fact (the council placed
Ladywell under selective licensing specifically because a 2021 stock survey found 22.7% of
local private-rented homes had serious safety hazards) and it was first written up as a full
`getWhyThisIsHappening()` entry - a 128-word `localParagraphs` paragraph, its own
`localSources`, wired into the inline-rendering mechanism described below. The user then
pointed out the indicator has no significant trend to narrate (its chart shows 4 data points
moving around, not a clear directional story), so the fact didn't need a dedicated section -
it needed one clause. Fix: cut it to "...and Ladywell is one of five wards the council placed
under selective licensing specifically because of poor private-rented conditions, after a
2021 stock survey found serious safety hazards in 22.7% of local PRS homes" appended to the
existing "what this measures" text (70 words total, still under the word cap), and the
`getWhyThisIsHappening`/inline-rendering code added for the first version was reverted.
**The test**: does this fact explain a *pattern the reader will notice* (a trend, a
comparison, a gap), or is it one good standalone fact that's interesting on its own? The
former earns a why-section; the latter is a clause.

**Purpose**: bridge the gap between "what the number is" (2.5) and "what's being done about
it" (Section 3) by explaining, with real evidence, *why the pattern looks the way it does
locally*.

**Structure and sourcing**:
- Written as `getWhyThisIsHappening(baseName)` in `app.js`, returning
  `{ localParagraphs, localSources, nationalCard }`, rendered inside the same per-indicator
  loop as "What this measures" (immediately after it), not as a dimension-wide section - so
  the narrative reads **what → why → what's being done → wider evidence**, all under the one
  indicator it explains, rather than council context being stranded at the bottom of the whole
  dimension.
- `localParagraphs`: real Ladywell/Lewisham evidence. **One tight paragraph is usually
  right, capped at the same ~130-word budget as every other description block (2.1/2.2) -
  don't let it become two or three paragraphs just because there's more to say.** An early
  draft used two paragraphs (191 words combined) to fit in an extra dated ward-level stat;
  once asked to cap it like every other paragraph on the page, it consolidated to one 78-110
  word paragraph without losing the load-bearing facts.
- `localSources`: an **array**, not a single object - render as "Source:" when it has one
  entry, "Sources:" when it has more than one. **Attribute claims to the document that
  actually contains them, not to whichever document is most convenient to cite once.** A real
  bug caught in this session: a paragraph combined facts from two different Lewisham public
  health documents (a 2025 borough report for cause-of-death shares, and an older
  DPH report for a ward-level figure), but only the 2025 report's URL was attached as "the"
  source. A user asked "where is [claim] - I can't find it in the source link" and found the
  claim simply wasn't in that document. Fix: list every document actually drawn from, each
  labelled with which specific claims it supports if that's not obvious from the summary/date
  alone (e.g. `{ name: 'A Picture of Lewisham 2025 - ... (causes of death, deprivation gap)',
  url: '...' }`).
- `nationalCard`: an **optional fallback**, used only for the portion of the "why" that local
  data genuinely can't explain (e.g. no ward-level breakdown exists at all). Render it as a
  normal `.council-context` card - same title/date/summary/source-line structure as the local
  council-context card right above it - **not** a visually distinct box. An earlier version
  gave it a dashed border, a coloured left accent bar, and an uppercase "NOT LADYWELL-SPECIFIC"
  badge; all three were removed on request in favour of just an accurately worded `<h4>` title
  (e.g. "Global research consensus on healthy life expectancy") and one plain sentence in the
  summary itself. **If the heading text alone already tells the reader what they need to know,
  don't also add a badge, a border, and a repeated disclaimer sentence - pick one signal, not
  three.**
- Section heading: all dimensions head this block **"Local & Broader Context"** (the
  `council-context-heading` class is unchanged - only the display text was renamed). This
  was originally scoped only to the health-style case where a local council-context card and
  a `nationalCard` sit under the same indicator, since "Council & Government Context" stopped
  being accurate once a global research card sat under it too - but the label was later
  renamed everywhere for consistency, including dimensions with only a local council-context
  card.
- **Every optional field in a context-card object must be guarded in the template literal,
  not just assumed present.** `app.js` has two separate renderers for council-context cards
  (the dimension-wide one at the bottom of a dimension, and this section's inline one) and,
  as of October 2026, they'd drifted: the dimension-wide renderer correctly wrapped `ctx.year`
  in a ternary (`${ctx.year ? ... : ''}`) so a card without a year renders nothing, but the
  inline renderer had the bare interpolation `${ctx.year}` - a card missing that field would
  render the literal text "undefined" on the page. Same gap for `ctx.sources` vs `ctx.url`
  (two different ways a card can carry its citation): the dimension-wide renderer checked
  both, the inline one only checked `ctx.url`, so a `sources`-array card rendered inline would
  silently drop its source line entirely. Both caught only because a user noticed "undefined"
  rendered on the page - neither crashes, so neither shows up in a console-error check (see
  2.9/Section 2's testing guidance - this is exactly the kind of defect that only shows up by
  actually looking at the rendered page, not by checking for thrown errors). **When adding or
  editing either renderer, re-check both stay in sync**, and treat every field read from a
  context-card object as optional unless the object literal defining that card is guaranteed
  to set it.

**Don't pad it with tangential facts just because they're true.** Two things were cut from
the Health dimension's "why" paragraph after being added: a sentence naming smoking as a
"shared driver" (cut once the underlying comparative claim about Lewisham's smoking rate
turned out to be outdated - see 1.2's freshness rule above), and an opening throat-clearing
line ("Where local causal data runs out, two strands of research explain...") that described
the page's own research process rather than stating a finding (the same anti-pattern as
2.1's Bad example #4 and 2.2's "session narration" bullet - this section is not exempt from
those rules just because it's new). If a fact doesn't currently help explain the local trend,
leave it out rather than including it as general-knowledge colour.

---

### 2.9 Mandatory Adversarial Fact-Check

**Every single number or claim anywhere on the page must be independently verifiable - this is
a hard requirement, not a best-effort goal.** Verifiable doesn't mean "I found something like
this while researching" - it means you (or the dedicated fact-checker below) can currently
point to a specific, live, primary source and confirm the claim as stated - right geography,
right year, right causal relationship - matches what that source actually says.

**Why this exists**: this project has shipped wrong claims that read as entirely plausible
before a user caught them - a fabricated "top five boroughs for homelessness presentations"
ranking with no source anywhere in the repo, and a housing-tenure figure ("40% of Lewisham
residents" in the PRS) that turned out to be a single ward's number (Lewisham Central, 41.1%)
mistaken for a borough-wide one (see 2.1 Bad example #5). Neither was caught by the person who
wrote it, because a claim you've just written yourself is the hardest one to doubt - you
already believe it, or you wouldn't have written it that way.

**The fix: an adversarial check must be done by someone who did NOT write the text**, using a
dedicated subagent so the check is systematic rather than "did it look wrong to me on
re-reading" (re-reading your own prose rarely catches your own errors - if it did, the two
incidents above would have been caught before they shipped).

**Process - required, not optional, every time page text is written or edited:**
1. After writing or editing any user-facing text on a dimension page (top summary, "what this
   measures", "why this is happening", council-context summaries, "Get Involved" cards), spawn
   the `fact-checker` subagent (`.claude/agents/fact-checker.md`) via the Agent tool with
   `subagent_type: "fact-checker"`.
2. Give it the exact text, which dimension/indicator it's for, and any claim it's meant to
   support (e.g. "this is the top plain-English summary for the housing dimension - it should
   synthesize across all 4 housing indicators"). Don't summarise the text for it - give it the
   literal string that's about to go live.
3. It reports PASS/FAIL/UNVERIFIED per distinct claim, including causal/connective language
   between two individually-true facts (see Bad example #3 and #6 in 2.1) - not just the raw
   numbers.
4. **Do not consider the edit done until every FAIL and UNVERIFIED item is resolved** - either
   fixed to match what a real source says, or you've gone and independently re-checked and can
   explain in the commit/conversation why the fact-checker's finding was itself wrong (this
   should be rare; treat its findings as correct by default).
5. This applies to edits to *existing* text too, not just new indicators - see 2.2's "every
   specific factual claim needs a real source - including ones you didn't write."

**What this doesn't replace**: your own judgement while researching (1.1-1.5), and the reader
spot-checking things that surprise them - both incidents above were ultimately caught by a
human noticing something felt off. The fact-checker step exists to catch what slips past both
of those *before* a user has to be the one who finds it.

**Check a figure's internal arithmetic, its time basis, and which page it's actually on - not
just whether the number exists somewhere.** Added November 2026 after the culture dimension's
"£ local authority funding in art & culture" indicator shipped with three separate errors that
each traced to a real source, so none of them looked fabricated:
1. **Annual vs multi-year.** The snapshot read "£386,000, 3-year total" and the copy said the
   Arts & Culture Fund gave "£150,000 a year to The Albany, plus roughly £236,000 across eight
   others over the 2022-25 cycle." The arithmetic can't work: £150k/year x 3 alone is £450k,
   more than the claimed 3-year total. The council's Mayor & Cabinet report (2 Feb 2022, paras
   1.4 and 10.3) states £386,000 as a general-fund budget inside a grants programme costed "per
   annum" - it was an annual figure mislabelled as a cycle total. **Rule: whenever a page states
   both a per-year component and a total, multiply it out before publishing; and for any council
   budget figure, find the sentence that says "per annum"/"a year" or the multi-year framing -
   don't infer the time basis from the document's title (a "2022-25" programme mostly quotes
   annual budgets).**
2. **Wrong count.** "Eight others" was actually ten (the allocation table lists eleven grants,
   including a £1,000 one easy to skip). Count rows in the primary table; don't carry forward a
   count from an earlier summary.
3. **Right number, wrong citation, and a percentage glued to the wrong base.** The copy said
   English council arts spending fell "61% in real terms (£18.67 to £6.47 per resident)", citing
   the Equity tracker page - which only gives the Britain-wide figure (55%, £1.19bn to £539m).
   A fact-check reasonably flagged 61% as unsupported. It turned out to be real, but on a
   *different* Equity page (the 19 March 2026 news release), where 61% is the fall in England's
   *total* real spending; the per-person figures in the same paragraph (£18.67 to £6.47) are a
   ~65% fall. Pairing them as "61% (£18.67 to £6.47)" asserted a per-person percentage no source
   gives. **Rule: cite the exact page the figure appears on (a campaign's landing page and its
   press release often carry different headline numbers); and when a source gives a total-spend
   percentage and per-capita levels side by side, state them as two separate facts, never as
   "X% (from A to B)" unless A-to-B actually computes to X%.** Also prefer the geography that
   matches the ward: for a Lewisham page, England's 61% is the relevant comparator, not the
   Britain-wide 55%, as long as it's cited to the page that says it.

Practical note from the same fix: `lewisham.moderngov.co.uk` returns a bot-check 403 to
automated fetches. Don't try to get around it (e.g. by spoofing a browser user-agent). The same
committee documents, same `sNNNNNN` IDs, are served normally by the council's
`councilmeetings.lewisham.gov.uk/documents/sNNNNNN/...` mirror; a web search for the
document title usually turns up that URL.

---

## 3. Local & Broader Context Section

**CRITICAL REQUIREMENTS**:

### 3.1 Finding the Document(s)

**First, map indicators to policy areas - don't just search for "the" dimension strategy.**
A dimension with several indicators often has no single document that covers all of them.
For housing (rent affordability, temporary accommodation, rough sleeping, non-decent homes),
one search for "Lewisham housing strategy" only surfaces the homelessness/rough sleeping
angle - it takes a second and third targeted search (e.g. "Lewisham private rented sector
enforcement", "Lewisham housing strategy affordable homes supply") to find the documents
that actually cover rent affordability and housing conditions.

1. **List the dimension's indicators first**, then ask which policy area each belongs to.
   Group indicators that share an obvious policy owner (e.g. "temporary accommodation" +
   "rough sleepers" both belong to a homelessness strategy).
2. **Search per policy area, not just per dimension name**:
   - "[Council name] [dimension topic] strategy [year range]"
   - "[Council name] [specific indicator topic] policy/strategy" for indicators the first
     search didn't cover (e.g. "enforcement", "licensing", "supply", "conditions")
   - Look for official council website URLs, council meeting documents (ModernGov platforms)
   - Verify the year/version is the most recent
3. **Access each document**
   - Try direct PDF links from council websites (if a generic web-fetch tool 403s/404s on a
     council PDF, try `curl` with a normal browser User-Agent before giving up - council
     ModernGov/PDF hosts sometimes block fetch-tool user agents specifically)
   - Try HTML/web page versions if PDFs are blocked
   - Search for news articles or council meeting reports about the strategy
   - If a document truly cannot be accessed, search for summaries or announcements
4. **Hard cap at 3 documents total per dimension; 2 is often the right number, not just the
   fallback.** Don't treat 3 as a target to hit - if 2 solid documents already cover every
   indicator between them (as happened on housing: the Housing Strategy 2020-26 alone covers
   both affordability *and* housing conditions, once its summary is written to mention both),
   stop there. A 3rd document is only worth adding when it's genuinely the best source for an
   indicator the other two don't cover - not because "we're allowed up to 3." If the 3rd
   candidate is thinner or less substantively interesting than folding its ground into an
   existing document's summary (see 3.2), prefer the fold-in.

**Look for what superseded an old programme, not just the newest edition of the same document
(Equality, November 2026).** Both council-context cards were from 2017-18 (the Lewisham Poverty
Commission and the GLA's Workforce Integration Network). The user asked why the context was so
dated. Each was the latest edition of its own document, but both programmes had been absorbed into
newer ones: the Poverty Commission's work runs through the Lewisham Strategic Partnership (traced in
a February 2025 Poverty Reduction Approach report), and WIN sits within the GLA and London Councils'
Inclusive Talent Strategy (October 2025). General rule: if a card's document is more than about
five years old, search for what replaced or absorbed the programme before keeping it, and prefer
the current framework.

**Every dimension needs policy context, not only the research card (Temperature regulation, December
2026).** The page shipped with just the global research card, and the user flagged the missing policy
context. It now has the Local Plan's climate policies (emissions and heat) and London's heat plan.
General rule: before calling a dimension done, check it has at least one local or London policy card
covering its indicators. If the main document can't be opened, look for another official document
that can be, and record in `VERIFIED_CLAIMS_LOG.md` anything resting on secondary sources.

**Say why the protected thing matters, not only how it is protected (erosion protection, December 2026).** The first version explained how plants hold soil on slopes and riverbanks, but never why losing soil matters beyond pollution. The user asked for the page to "explain why soil health is important e.g. reduce run off risks, carbon storage, food production". The summary and first indicator text now open with what healthy soil does: grows food, stores carbon, filters water, supports wildlife and soaks up rain. The general rule: when a dimension protects something, say what that thing does for people before showing how well it is protected.

**Offer every pollutant the source maps, and give the main chart the room (air quality, December 2026).** The street map showed only nitrogen dioxide, though the same download also maps PM2.5 and PM10, which the chart above it plots. The user asked "why no2 and not pm2.5/10? maybe you can have a toggle". The map now has a button for each (`layers` in `AREA_MAPS`). The user also said the trend chart "feels small compared to" the map: its long legend sat beside the plot and took nearly half the width. Legends with labels over 20 characters now go under the chart. The general rule: a map and a chart on one page should cover the same measures, and a legend should never squeeze the plot. On dates: 2022 is the latest street-level edition; Defra's 2025 roadside model gives one figure per A road only.

**Leave out what a study controlled for (access to nature, December 2026).** The research card ended "How green people's own neighbourhood was did not explain the link". The user asked "what do you mean and does this contradict the page indicator on proximity". It was first rewritten as three plain sentences saying the link held in greener and less green areas alike, that people travel to reach nature, and that nature close to home spares them the journey. The user said: "this feels redundant and can be removed". The general rule: a statistical adjustment is the researchers' check, not a finding for the reader. If a sentence about one confuses, cut it rather than explain it.

**Use the adopted plan, not its draft (carbon sequestration and wellbeing, December 2026).** Two cards described the Local Plan from its 2023 pre-submission version, with "which may have changed on adoption", although the plan was adopted in July 2025. The council's site was blocked, and the draft was easier to reach. The user: "why are you using pre submission version when there's already adopted version?" A copy of the adopted text was available from a planning news publisher, and it did differ: the card said the council "will refuse the removal of protected trees", while the adopted Policy GR5 says developers "must look to retain" them. General rule: once a plan is adopted, only the adopted text counts. If the official site is blocked, look for a copy, check that it is labelled as adopted, and say in the source name who hosts it.

### 3.2 Content Requirements

**Dated commitments go stale; phrase them as commitments and check what happened.** Caught on
the energy retrofit card, November 2026: "retrofitting 250 council homes with government grant
funding by September 2025" still read as a future plan two months after the deadline. The user
asked for a progress update. None could be confirmed (the council's sites blocked automated
access), so the bullet now reads "committed to retrofitting 250 council homes ... by September
2025", in the past tense, which stays true whatever happened. **When a context card cites a target with
a date, check whether the date has passed; if it has, report the outcome from a source, or
reword it as a commitment and flag the outcome as a follow-up.**



**Cover every indicator/consideration in the dimension - across up to 3 documents (2 is
often enough), not just whichever one document is easiest to find.** The original rule ("one
section per dimension") under-covered dimensions with several indicators spanning different
policy areas: a housing page that only cites the homelessness strategy silently ignores rent
affordability and housing conditions, even though both have their own indicators on the same
page. Revised July 2026:

- **One document per distinct policy area, up to a maximum of 3** - but don't force a 3rd
  document just to reach the cap. Check first whether an existing document's summary can be
  extended by a sentence to cover a gap (e.g. the Housing Strategy already discusses housing
  conditions in its own Priority 3 - one added sentence covered the non-decent-homes
  indicator without a whole extra document). Only add a separate document when the gap is
  substantive enough that folding it in would be misleading or would overload one summary.
- Before finishing, check: does every indicator on this dimension page trace back to at least
  one of the council-context documents shown (directly, or via a sentence added to an
  existing summary)? If an indicator has no document addressing it, either find/fold in one
  (3.1) or note explicitly that no relevant strategy was found for it.
- **Always include a source line with a hyperlink**, for every document shown - see the
  render pattern below. This isn't optional polish; a claim without a traceable source is
  exactly the failure mode Section 2.2 warns about.

**Implementation pattern**: `getCouncilContext(dimensionName)` returns an **array** of
`{title, year, url, summary}` objects (length 1-3), not a single object. The render loop
iterates the array, rendering one `.council-context` card per entry, each ending with its own
`<div class="source-line">Source: <a href="${url}">${title}</a></div>`. See
`site/js/app.js`'s housing implementation for the reference version (3 documents covering
all 4 indicators).

**Word limit: keep a card's summary to roughly 165 words** (intro paragraph + bullets +
closing paragraph combined, counted with `len(text.split())` on the stripped text, same
method as every other word cap on this page). Added October 2026 when the Housing Strategy
card - the longest on the page, at 206 words - was trimmed to 166 (~80% of its original
length) after a user flagged it as too long and pointed out one bullet was genuinely hard to
follow (see the "plain English over jargon" rule immediately below for that specific fix).
165 words is this project's working ceiling for *this* card, not a universal constant each
new card must hit exactly - but if a new or edited summary is pushing past it, that's the
signal to cut, the same way the 130-word cap works for 2.1/2.5/2.8. A 4-5 priority strategy
can be covered in one tight sentence per bullet; it doesn't need every numeric detail from
the source document repeated (see 2.2's "don't restate every datapoint" principle - it
applies to a strategy's own stats just as much as an indicator's trend data).

**Plain English over jargon - don't quote council/ModernGov procedural terms without
translating them.** A phrase like "the report itself is explicitly 'for noting'" means
nothing to a reader without local-government process knowledge (ModernGov's "for noting"
status means a committee was shown something for information only, with no vote or approval
attached - the opposite of "for decision" or "for approval"). Caught on the Community-Led
Housing card, October 2026: the original sentence was *"But the report itself is explicitly
'for noting': no site, funding or land transfer has been approved yet..."* - the jargon
phrase added nothing the plain-English clause right after it didn't already say. Fixed by
cutting the jargon entirely and leading with the plain meaning: *"But nothing has been
approved yet: no site, funding or land transfer has been agreed, and a further report is due
around March 2027."* If you find yourself quoting a procedural label (for noting, key
decision, delegated authority, called-in, etc.) because it's the term the source document
uses, ask whether the reader needs the term itself or just what it means in practice - almost
always it's the latter.

**Section structure**:
- **Title**: Official strategy/report name (e.g., "Lewisham Health & Wellbeing Strategy — Going further with prevention")
- **Year**: Strategy time period (e.g., "2025-2030")
- **URL**: Link to official document (actual URL, not placeholder '#')
- **Summary**: Actionable insights extracted from the actual document

**Prose by default; bullets only when there are genuinely several distinct themes**
(revised July 2026 - the original "narrative only, never bullets" rule was too strict and
made a real four-priority strategy read as one dense wall of text).

- If the strategy has **one central thread**, write it as a flowing narrative paragraph -
  problem, response, approach - exactly as before.
- If the strategy organises itself around **three or more genuinely distinct themes/priorities**
  (as most council strategies explicitly do), use a short narrative lead-in, then a bullet
  per theme with a **bold theme label** followed by a dash and one connecting sentence of
  substance, then a short closing paragraph. Bullets replace disjointed labels/fragments,
  they don't replace sentences - each `<li>` should still read as a real sentence, not a
  telegraphic fragment.
- Either way, cut empty scene-setting connective phrases that don't carry information (see
  2.2's filler-language rule) - "Rather than treating X as inevitable, the council..." should
  become "The council..." unless the contrast itself is the point being made.
- **Always include a source line with a hyperlink to the source document**, styled like the
  indicator source line: `<div class="source-line">Source: <a href="${url}" target="_blank">${title}</a></div>`,
  placed at the bottom of `.council-context`, right after `.council-summary`.

**What to avoid**:
- ❌ Disjointed bullet points with labels and no connecting sentence: "Strategic aim: X. Key finding: Y. Priority actions: Z."
- ❌ Using bullets for a strategy that really only has one theme - that's just narrative broken up for no reason
- ❌ Bullet text as sentence fragments rather than full sentences with a verb and information
- ❌ Empty scene-setting phrases ("Rather than...") that could be deleted with no loss of information
- ❌ Omitting the source line/hyperlink

**Good example (multi-theme, bulleted)**:
*"The council assisted over 3,000 households experiencing homelessness in the past year, driven by cost-of-living pressures and the lasting impact of COVID-19 on vulnerable residents. It organises its response around four priorities:*
- *__Prevention first__ - early intervention, financial help with rent arrears, and protection from illegal eviction, connecting at-risk residents to support before they lose their home.*
- *__Expanding supply__ - building new council homes, bringing empty properties back into use, and increasing temporary accommodation capacity for families facing sudden housing loss.*
- *(two more priorities...)*

*Its stated commitment: "no individual should be forced to sleep on the streets" - despite 13 years of budget cuts constraining what the council can do alone."*
*[Source: Lewisham Homelessness and Rough Sleeping Strategy →]*

**Good example (multi-theme, bulleted - Health, August 2026 rewrite)**: an earlier version of
this card opened with the dimension's headline stats ("6.6-year gap in male life expectancy...
cancer and cardiovascular disease as the leading causes of death") before ever describing what
the strategy actually *does*. Once a "Why this is happening" section (2.8) existed to carry
those stats, the council-context card was rewritten to focus purely on the strategy's actions:

*"Rather than treating healthcare alone as the lever, the strategy organises action around four
priority areas, treating poverty, housing and education as the "core determinants" driving the
borough's health gap:*
- *__Poverty__ - embedding financial wellbeing and debt advice within GP and social care
  settings, plus an annual Warm Welcome Scheme.*
- *__Housing__ - a joint damp-and-mould protocol across health and housing providers, and
  closer working on hospital discharge.*
- *__Education__ - embedding prevention within schools for children and young people.*
- *__Prevention__ - targeting the borough's two leading causes of death directly, via new
  Neighbourhood Health Equity Teams for cancer and cardiovascular disease.*

*It commits to shifting resources upstream from treatment toward prevention over its 5-year
span."*

**Good example (multi-theme, bulleted - Housing, October 2026 fix)**: the Housing Strategy
2020-26 card originally listed its five priorities as a single run-on prose sentence
("sets out five priorities: delivering more genuinely affordable homes, preventing
homelessness, ..."), the exact "disjointed labels crammed into prose" failure this rule exists
to fix - it had five genuinely distinct themes (confirmed against the source PDF, which numbers
them "Priority 1" through "Priority 5") but read as a wall of text. Rewritten to match the
Homelessness Strategy pattern above, pulling one real action/figure per priority from the
source document rather than re-labelling the headline list:

*"Lewisham's housing strategy identifies the widening gap between private rents and incomes as
the single biggest driver of local homelessness - private rents grew 50% between 2011 and 2017,
against incomes up just 12% between 2010 and 2018 - and estimates a quarter of private rented
homes are non-decent. It organises its response around five priorities:*
- *__Delivering the homes Lewisham needs__ - building council-owned social rent homes through
  its Building for Lewisham programme, the only tenure that stays genuinely affordable for most
  residents, alongside its own private rented homes offering long-term secure tenancies and
  London Living Rent.*
- *(three more priorities...)*
- *__Strengthening communities and embracing diversity__ - introducing a residents' charter,
  backing a private renters' union, giving residents a say over estate redevelopment, and
  working toward sanctuary-borough status for refugees and migrants.*

*Its stated vision: "everyone has a safe, stable and genuinely affordable home where they can
live an independent and prosperous life" - against over 9,800 households on the housing
register and an estimated nine-year wait to house everyone on it at current rates."*

The lesson generalises: when a strategy's own section headings already number its priorities
(here, literally "Priority 1" ... "Priority 5" on their own PDF pages), that's the clearest
possible signal this rule applies - don't let it slip through as a single descriptive sentence
just because the original draft happened to summarise it that way.

This is also the general rule once a dimension has both 2.8 ("Why this is happening") and a
council-context card: **stats and causal explanation belong in 2.8; the council-context card
should describe what's being done, not re-explain why it's needed.** Splitting them this way
removed the duplication that existed when one card tried to do both jobs.

**Bad example** (do not write like this):
*"Strategic aim: Improve health and wellbeing. Three priority determinants: poverty, housing, education. Key finding: 6.6-year gap in life expectancy. Strategic approach: Population-level prevention interventions."*

**Visual**:
- Section divider before this section
- Use `.section-divider` class
- `.council-summary` supports `<p>` and `<ul>/<li>`/`<strong>` markup (rendered as raw HTML,
  not escaped) - see `.council-summary p/ul/li/strong` in `styles.css` for the spacing rules
  that keep bulleted and prose versions looking equally intentional

---

**Context cards describe the policy, not its process, and don't point back at the page (Political
Voice, November 2026).** The Local Democracy Review card opened with when the review was set up,
that it consulted residents and businesses, that 57 recommendations were agreed with the Mayor
and all councillors in spring 2019, and that an eight-councillor working group oversaw delivery
to 2021; it ended by saying a finding was "the sense of not being heard that the 'personally
influence local decisions' indicator on this page measures". The user said the process detail
was unnecessary and that context cards shouldn't link back to indicators on the page. General
rule: a card says what the policy sets out to do and what it found; leave dates of meetings,
counts of recommendations and governance arrangements out, and let the reader connect it to the
indicators themselves.

**Structure a council-plan card as problem, response, takeaway - not as a history (Equality,
November 2026).** The first Poverty Reduction Approach card walked through the Poverty Commission,
the Lewisham Deal, the Strategic Partnership and the Cost-of-Living Programme in date order. The user
said it read like a stream of consciousness and asked: what are the main problems or opportunities,
and what is the reader's main takeaway? It became three short paragraphs: the problem (one in three
residents in poverty after housing costs) and the response so far (mostly emergency cash support);
where the longer-term levers sit (the Strategic Partnership's workstreams); and an explicit takeaway
(a plan to reduce poverty rather than respond to crises was still being built in 2025, with three
stated priorities). General rule: lead with the problem, say what the plan does about it, and end
with one sentence the reader should remember; history only where it explains the present.

**Model a council-plan card on a card that already works (Equality, November 2026).** The
problem-response-takeaway version of the Poverty Reduction Approach card was still hard to follow;
the user pointed to the Inclusive Talent Strategy card on the same page as the model. That card is
one paragraph: what the plan is and who made it, its headline aims, what it does, and the evidence
behind it. The poverty card now follows the same order: the plan's status in one sentence, the
problem and aim, its main tool so far, where the older commitments now sit, and its priorities.
General rule: that order, with every sentence a plain statement about the plan. (This first said "one
paragraph", which overrode the bullets rule above and brought back walls of text; corrected December
2026, see below.)

**Policy cards must be scannable (Energy harvesting, December 2026).** The recycling and Local Power Plan
cards were single paragraphs of about 150 words, and the user asked why bullets had been lost when the
spec already asked for them. The "one paragraph" lesson above contradicted the bullets rule, and
nothing tested for it. General rule: three or more aims, actions or barriers get a lead-in, a
bold-labelled bullet each and a short close; `lint_copy.py` flags any card paragraph over 100 words.

**A passed target date needs a progress check (Energy harvesting, December 2026).** The recycling card
said the council "expected to reach all of them by April 2026", eight months after that date. The user
asked for progress. The rule existed, but nothing prompted the check. General rule: whenever a date in a
card has passed, find and state the outcome; `lint_copy.py` now flags passed dates with no outcome.
When the council's own site is blocked, a source quoting it can be used if it is named as such.

**A research card makes one argument (Energy harvesting, December 2026).** After it was broadened from
solar, the card read "A 2021 study found... On food waste, a 2019 study found... On ownership, a 2017
review found", and the user called it disjointed. The narrative rules covered summaries only. It now
opens with what links the studies (how a resource is used decides how much good it does) and drops the solar cost finding,
which didn't serve that. General rule: choose the argument first, then only the findings that build it.

**Don't answer a question the reader hasn't asked (Energy harvesting, January 2027).** The recycling card
ended "Lewisham is not among the councils given longer". The card never said that some councils had been
given longer, so the sentence only made sense to someone who had read the regulations. It was written to
record a check we had made. The user called it hard to understand without prior knowledge. It now says the
duty applies to "Lewisham and most other councils". General rule: if a sentence says something is not the
case, the reader must already know why it might be. Otherwise state the positive fact. Read each sentence
as someone who has seen only the sentences before it.

**Two policies in one card need one story (Energy harvesting, January 2027).** When the clean power target
was added at the three-card limit, two plans were put in bullets under "One plan cleans up the national
supply; the other helps communities generate their own". The user asked what the point of that sentence was and
called the card forced. Their model ran as a chain: most power comes from the grid, the grid is getting
cleaner, the lines get congested, so local power helps. General rule: when a card covers more than one
policy, join them by cause and effect in short paragraphs, each starting from the problem the last one left. Bullets
are for the parts of one plan. If no such chain exists, drop a policy. Cutting a background point
is better than cramming it in.

**Research cards: pick the page's biggest open question (Energy harvesting, January 2027).** The card covered Dutch
home energy, Taipei, Lambeth and community energy. The user repeated that it need not cover every point. It now
answers one question, what gets people in flats recycling, and its key finding (food waste made up over half of the
Lambeth rise) explains why the council's plan matters. General rule: write the question the card answers before
choosing studies, and use it as the title if it helps. A study that doesn't answer it goes.

**Don't label a closing sentence "The takeaway:" (local ecological, November 2026).** The first
local ecological context cards each ended with a sentence starting "The takeaway:", following the
problem-response-takeaway rule above. On the air quality card it read "The takeaway: the council's
plan works alongside mayoral schemes, which the Greater London Authority credits, with cleaner
vehicles, for most of the recent fall in nitrogen dioxide." The user said it added nothing to the
narrative and asked for the prefix to go on every dimension; the card should make its point through
a clear narrative, not announce it. All four such sentences (carbon sequestration, biodiversity, air
quality, wellbeing) only repeated what their cards already said, so they were cut rather than
reworded. General rule: never write "The takeaway:" or a similar label; if a closing sentence is
needed, it must add something new in plain prose, otherwise end on the card's last real point.

**Fold an indicator into another when they measure the same thing (Air quality, November 2026).**
The air quality page first had two indicators: "% of residents living where air pollution exceeds
legal limits" (0% in Lewisham, LAEI 2022) and "Annual average air pollution concentration". The
user asked for the first to be removed and its insight combined into the second, since both
describe the same pollution, and for a more up-to-date source. The exceedance facts (no resident
above the NO2 legal limit, 91% above the WHO interim target of 20) now sit in the concentration
text, and the series moved from two LAEI years (2019, 2022) to Defra's yearly PCM background
maps, 2015-2024, aggregated to the ward. General rule: one finding, one indicator; when a share
above a threshold is derived from the same measure as another indicator, report it in that
indicator's text rather than as a separate headline, and prefer the source with the longest,
most recent consistent series.

**Name the measure in the headline, and lead indicator text with thresholds and comparators
(Air quality, November 2026).** The air quality headline read "18.5 µg/m³ - Annual average air
pollution concentration (µg/m³) · 2024", without saying which pollutant, and its text opened by
listing the chart's numbers ("NO2 averaged 18.5 ... down from 25.4 in 2015 ... PM2.5 fell from 11.0
to 9.0 ...") and ended with a methodology aside ("it updates the model most years, so small
year-to-year changes may not be real"). The user asked for the pollutant to be named, pointed back
to the rule against narrating a chart, said the decade's change can be one percentage, and that
the most meaningful thing is the comparison with the legal and health thresholds and with
Lewisham and London; methodology like the model-update caveat should go. The indicator is now
three sub-indicators (NO2, PM2.5, PM10) on one chart, with NO2 as the headline, and the text
leads with NO2 against the legal limit and WHO guideline, then Lewisham and London. General rule:
a headline must say exactly what its number measures; where one chart carries several measures,
make them sub-indicators and headline one by name. Lead indicator text with the comparison that
gives the number meaning (thresholds, then comparator areas); give the trend as a single change.

**Don't repeat another dimension's indicator; give every dimension Get Involved cards (local
ecological, November 2026).** Tree canopy appeared on both the carbon sequestration and air
quality pages; the user asked for it to be removed from air quality. The user also noted some
local ecological dimensions had no Get Involved cards (air quality had none). General rule: an
indicator belongs to the one dimension it best explains; and every dimension needs at least one
verified Get Involved card, found before the page is called done.

**A summary makes sense of the page; it doesn't repeat it (Erosion protection, December 2026).** The user: "This reads
like a duplicate of what's on the page [rather] than high level sensemaking of key takeaways. Explain why you are doing
this despite spec". 44% of the summary was word for word from the indicator texts. Why it happened: the rule was already here,
but every scripted check tested for new facts, and copying is the easiest way to pass that; and when two indicators were
merged, one sentence was swapped in the summary without rereading the whole. The summary now leads with what the page adds
up to (soil is lost by washing away or by being built over, and parks prevent both), and `lint_copy.py` measures copying. Two sentences were also
corrected: "Plants keep it in place, and Ladywell's parks do this best" (parks don't "do" what plants do; say what the parks
protect) and "leaving riverbanks weaker, so volunteers pull it up" ("reads like an abrupt end"; the action is on its own card).

**Say it plainly and pick the right research (Water, December 2026).** Seven corrections from one review:
- Bold belongs in indicator texts: "no bolding in top summary but keep the bold in indicator descriptions".
- Water stress was explained as a share of rainfall. The user: "Isn't the main point that demand will outstrip supply?"
  It now leads with that and Thames Water's forecast shortfall.
- "In a severe drought, people could have to collect water from standpipes": "No need to bring in hypothetical?" The 2026
  drought and hosepipe ban made the point without it.
- "Sewage ... probably harm them": "don't use uncertain terms like probably". Attribute the finding to its source instead,
  which stays honest about who judged it.
- "Upstream, one monitored overflow": "Upstream of what". It now names South Norwood.
- "It doesn't normally license restaurants and takeaways" left the reader asking who licenses whom. Name the body in each city.
- The Melbourne card was about rain running off streets. The user: "It feels like in London the main pollution is from sewage
  not runoff?" The Environment Agency's reasons for the Ravensbourne in Ladywell list sewage and wrong connections, and not
  road drainage, so the card is now about sewage and water use (Boston and Denmark).

**Get Involved cards can repeat across dimensions (Water provisioning, December 2026).** Sharing river cards out one per
page left the river page without some of them. The user: "there were lots of get involved card around river previously.
you can duplicate get [involved] cards across dimensions". General rule: indicators belong to one dimension, but an action
belongs on every page it helps, in the same words, so an update is one search and replace.

**When two dimensions share a subject, split them by what each lens is for (Water, December 2026).**
The social water page and the ecological water provisioning page both showed water use and water
stress, and shared a context card and a Get Involved card. The user asked for the social page to be
about people's wellbeing and livelihoods (affordability, water quality, leaks, sewer flooding) and
the ecological page about the river, its catchment and consumption (household use, water stress,
river status, flood risk, land cover, which was removed later that month at the user's request), with the context and Get Involved cards split the same way.
General rule: on a social page, choose measures of what people experience; on an ecological page,
measures of the living system and the pressure on it. Give each its own indicators and cards.

**A label with no trend belongs in the text of the measure it explains (Water provisioning, December
2026).** "Seriously water stressed" had its own card beside water used per household. The user asked to
combine them: "there are too many indicators on the page". Household use stayed, as it has a trend, and
its text now says the area is seriously water-stressed and what that allows. General rule: a one-off
classification explains why a measure matters, so fold it in and link both sources.

**A cause and its effect can share a section (Water provisioning, December 2026).** Asked to combine
sewage pollution incidents with river status "if it makes sense": it did, because the Environment Agency
lists sewage as a probable reason the Ravensbourne falls short of good. Both headline values stay, with
one chart, one text and both sources. The local figure leads, and the text says the other covers the
whole company area.

**Don't show the same sign twice (December 2026).** The flood headline read "32% % of properties in areas
at long-term flood risk". The user: "unnecessarily 2 % signs I have mentioned this before". It had not
been written down, so it came back. General rule: the value carries the unit; the label beside it doesn't.

**Keep source lines short (December 2026).** The flood map had a five-line licence statement directly
above a source line naming the same data. The user: "so many data source reference, consolidate or make
more concise?" The Open Government Licence requires credits but allows a link to a page holding them, so
they moved to `site/credits.html`. Source lines now give publisher and dataset; table numbers and release
dates stay in the data files.

**Two measures of one story make one indicator, led by the one with a trend (Water, December
2026).** The water page had separate cards for households in water poverty (one year of data) and
customers with a discounted bill (five years). The user said they tell the same story and asked for
them to be combined, or for only the discounted bill to be kept because it has trend data. The card
now charts discounted bills, and its text gives the water poverty rate as the need the discount is
meant to meet, with both sources linked. General rule: when two indicators describe the same
problem from two sides, make one card. Chart the one with a trend and use the other in the text.

**A measure that is almost fully met is a sentence, not an indicator (Water, December 2026).** The
water page had an indicator for drinking water tests meeting legal standards (99.97%). The user
asked for it to go, with one line on the page saying that virtually everyone in the UK has safe
tap water. The summary now opens with that line. General rule: when nearly everyone already has
something and it barely changes, say so once in the summary and give the space to measures where
there is a gap. This is the one exception to the rule that every summary fact must be in an
indicator text; log its source in `data/VERIFIED_CLAIMS_LOG.md`.

**Explain every sharp change in a trend (Water, December 2026).** The discounted water bill chart
jumped from 6.8% to 9.1% in one year and the text said only that the share had doubled in four
years. The user asked why, and asked for sharp changes always to be explained. The text now gives
the two reasons: a 31% bill rise and the use of councils' data to find people. The same check found
three more on the water pages: storms in July 2021 (sewage floods), more leak repair teams in
2019/20 (leakage) and the pandemic (household use). General rule: when a chart jumps, drops or
spikes, a reader's first question is why, so the indicator text answers it with a sourced reason.
Check whether it is real first: a change of method, boundary or sample can cause a jump too. Here
the leakage chart's 2019/20 drop was partly a new way of measuring leaks, so the chart was rebuilt
from figures the company had republished on the current method. If a
reason is our own reasoning, word it as such ("help explain"). If no reason can be found, tell the
user and record it in `source.notes`; never guess. This isn't narrating the chart: name the change
once and spend the words on the cause. `python3 scripts/find_jumps.py <dimension>` lists them.

**Context cards: priorities and strategies, not how the map or method works (Biodiversity,
November 2026).** The London Local Nature Recovery Strategy card described the strategy's map
layers (Areas of Particular Importance for Biodiversity, potential measure locations, what the open
version leaves out). The user said they would rather hear what the priorities and strategies are,
and asked for the spec to say priorities and strategies matter more than methodology. The card now
says what the strategy is for, how its priorities are set (habitat priorities with measures, and
priority species such as the kingfisher), which habitats it targets most across London, and
which it assigns to Ladywell. General rule: a context card says what a plan prioritises and what
it will do; explain its method or data only where that changes what the reader understands.

**Name the causes and the remedies, not just that they exist (Biodiversity, November 2026).** The
research card said State of Nature 2023 "says the causes are clear and that conservation action
delivers results". The user asked what the causes are, and said always to explain the root cause
and the strategies where available. The card now names them: changes in how farmland is managed
and climate change as the main causes on land, and nature-friendly farming at scale, habitat
restoration, nature-based solutions such as native woodland and, in cities, Tiny Forests as the
responses. General rule: never refer to causes or solutions without naming them; if a source
gives them, state them.

**One comparison set per point; explain what a measure does to people; the summary adds nothing
new (Air quality, November 2026).** The air quality text said NO2 "is well under the legal limit
of 40 but almost double the WHO guideline of 10. It is slightly above Lewisham's 17.5, well above
London's 15.9, and has fallen since 2015, when it was 25.4." The user said that was too many
comparison points, already covered by the spec: once a figure has been set against the legal
limit and the health guideline, it doesn't also need Lewisham and London. They also said not to
presume the reader knows why nitrogen dioxide and fine particles matter, and supplied a model
text: "In 2024, Ladywell's nitrogen dioxide level was 18.5 micrograms per cubic metre of air.
That is well under the legal limit of 40, but almost double the World Health Organization's
(WHO) guideline of 10. Fine particles follow the same pattern: 9.0, against a legal limit of 20
and a WHO guideline of 5 ... Pollutants like this can irritate the airways and enter the lungs
and bloodstream, leading to a small but real added risk for residents, especially children and
older people." (The published version keeps this shape but states the health effects as the
gov.uk "Air pollution: applying All Our Health" guidance does.) On the summary, the user said
new information must not appear there first: the ULEZ attribution and "the European Union's legal
limit from 2030" were only in the summary. The opener "Ladywell's air is cleaner than it was, but
not clean" was too simplistic. The user's preferred summary: "Ladywell's air is cleaner than it
was in 2019, attributed to Ultra Low Emission Zone's expansion to inner London and cleaner
vehicles. Modelled background nitrogen dioxide, away from the busiest roads, has fallen to 18.5
micrograms per cubic metre of air in 2024, much lower than the legal limit of 40 micrograms but
still above [the WHO level]." (Its "above the 20 that the WHO set" was corrected to "almost double
the WHO guideline of 10", since 18.5 is below 20.) General rules: compare a figure with
thresholds or with other areas, not both, and never with more than two references; when a
measure isn't self-explanatory, say in one plain sentence what it does to people and who is most
affected; every fact in a summary must already be in an indicator text; open a summary with the
finding and its cause, not a slogan.

**Process: rules were being broken that the spec already covered (November 2026).** The user
reported a quality regression: rules stated in the spec several times (comparison points, chart
narration, methodology in copy) kept being broken. The causes were drafting from memory, a
fact-checker that checked facts but not editorial rules, and word caps being the only automated
check. Response: `scripts/lint_copy.py` tests the rules a script can test; the fact-checker now
runs it and reports spec breaches alongside facts; and CLAUDE.md sets a fixed quality gate
(re-read SPEC_RULES, lint, rule-by-rule self-review, fact-check) before any copy is reported done.

**Substance over process; a summary gives the so-what; end paragraphs on a point (Biodiversity,
November 2026).** Four corrections on one page. (1) The indicator text ended with "The strategy's
open data also maps existing sites of importance for biodiversity, but leaves out locally
designated wildlife sites for licensing reasons; on that open map no part of Ladywell qualifies":
methodology too granular for the copy. (2) The strategy card opened with "one of 48 such
strategies across England, meant to guide local action for nature and direct funding to it ...
Its Statement of Biodiversity Priorities sets habitat priorities, each with practical measures to
achieve it, and a list of species prioritised for recovery, chosen by specialists from 1,467
threatened or locally significant species": the user called it process fluff with no substance
and asked what the priorities and measures are. (3) The research card ended "In cities, it
highlights Tiny Forests: 600 native trees and shrubs planted in 200 square metres", which the user
found an abrupt way to finish. (4) The summary said "These are opportunities, not designations.
No part of the ward is a nationally designated nature site ..."; the user said a summary is an
overview, not methodology, and asked the so-what: what can people or government do with these
areas, and what would it mean for biodiversity? The rewrite: the summary and indicator text say
what the mapped places change (planning authorities must take them into account; Biodiversity Net
Gain scores habitat created there higher; community groups can use the map to target funding);
the card names the priorities (30 priorities and 378 focus species, with examples) and what the
strategy changes, instead of how it was made; the Tiny Forests sentence is framed by the problem
it answers. The measures themselves are only in the Statement on london.gov.uk, which this
environment cannot read, so they were left out rather than gestured at. General rules: name what a
plan prioritises and does, never just that it has priorities or measures; if you can't name them,
cut the reference; a summary gives the overview and the so-what (who can act and what it changes),
never data caveats; end a paragraph on a sentence that connects to its point, not a detached fact.

**Say plainly what a source recommends, and cover everyone a strategy is for (Biodiversity,
November 2026).** The research card said State of Nature 2023 "points to Tiny Forests: 600 native
trees and shrubs planted densely in 200 square metres"; the user asked whether that meant it
recommends Tiny Forests as a solution. The report presents them as a case study of urban
restoration, prioritised for deprived areas, so the card now says exactly that. On the strategy
card, the user said the developer-focused narrative (Biodiversity Net Gain) was narrow compared
with the strategy's own framing, and asked for its principles, priorities and measures to be listed
so the card is tangible and actionable. The card now presents the strategy as a shared tool for
anyone who uses, manages or develops land, with what it means for boroughs, developers and
community groups. The principles' names and the measures could not be added: they are only in the
Statement on london.gov.uk, which this environment cannot read. General rules: when a source
features an example, say whether it recommends it, presents it as a case study, or only mentions
it; describe a strategy through all the groups it is meant for, not the one easiest to source.

**Always answer "why?" and "so what?" (Education, November 2026).** The council standards card
reported results and a Progress 8 concern without saying why Lewisham trails London or what the
council is doing about it. The user asked for the reason and said always ask why and so what. The
card now says where the council sees the problem (uneven results between secondary schools, gaps for
disadvantaged, Black and Mixed-heritage pupils that open early) and what it is doing (sharing
practice through head teacher meetings and senior-leader networks, raising grade 5 passes), and the
GCSE indicator text adds DfE's breakdown showing the London gap is not explained by Lewisham having
more disadvantaged pupils. General rule: for every finding on the page, the reader should learn why
it is the case (from a source) and what follows from it (the response, or the consequence); if the
source gives no reason, say what the data does and doesn't explain.

## 4. "Get Involved" Section

**Replaced August 2026.** This section used to be "Neighbour Voices" - a fictional-but-realistic
quote feed ("Femi, Ladywell Road... Two of my neighbours have moved out this year") under a
"How might we" prompt, with an "Add your take" CTA. It was removed entirely (function, HTML,
CSS, ~560 lines) and replaced with something structurally different: **real, sourced, resident-
actionable ideas**, because invented quotes - however realistic-sounding - sit uneasily next to
a page otherwise built entirely from verified data and real citations. If you're extending an
older checkout of this codebase and still see `getNeighbourVoices`/`.voice-block`/"Neighbour
Voices", treat it as superseded by this section, not a pattern to keep building on.

### 4.1 Purpose and Content Rules

**Every idea must be real and independently checkable - never an invented or generic
scenario.** This is the same "no fabrication" discipline as the rest of the page (2.2, 2.8),
applied to a new content type. Concretely:

- Each idea names a **specific real thing** a resident can do - an event, a volunteer role, an
  organisation, a movement - not a generic instruction like "eat healthily" or "talk to your
  neighbours."
- Each idea is paired with a **real case study**, verified by you, not written from general
  knowledge of "this sort of thing exists somewhere." Search for it, fetch the source, confirm
  the specifics (numbers, dates, current status) before writing the card.
- **Never hardcode a specific recurring event's dates - they go stale within months.** The
  Water dimension's 3 Rivers Clean Up card originally read "...the river that runs straight
  through Ladywell Fields. 2026 dates: 27 June-17 July." - accurate when written, but wrong
  for every future year the page is live, with nothing to flag that it's gone stale. Fixed by
  cutting the specific dates entirely: "...Check the website for this year's dates." **The
  general rule: for any annual/recurring event (a clean-up campaign, a seasonal scheme, an
  AGM), name what it is and link to it, but don't state *which* specific dates it falls on -
  point the reader to the source for current dates instead.** This is different from a one-off
  historical fact with a fixed date (e.g. "designated in 2013") - the problem is specifically
  dates that describe a *future recurrence*, which a page with no update mechanism cannot keep
  current.
- **If no genuine local example exists, say so rather than implying one does.** The Health
  dimension's Men's Shed card is the worked example: "The UK Men's Sheds movement now has
  hundreds of active sheds nationally, but none listed for Ladywell or central Lewisham yet -
  a real gap a few residents could fill." That's honest inspiration (a real, checkable national
  movement) without pretending a local chapter exists.
- **Return `null` for a dimension you haven't researched real ideas for yet.** An empty or
  templated "get involved" card is worse than no section - don't pad every dimension just to
  have something under this heading.

**Think cross-dimension, not just the dimension's direct topic.** A reader's obvious next
question after "why is this happening" (2.8) is often answered by *root causes*, not just
direct interventions - and those root causes usually belong to other dimensions on this same
site. The Health dimension's five ideas illustrate this: two are health-direct (a parkrun,
becoming an NHS-linked community health volunteer), but the other three target the "core
determinants" the dimension's own council-context card already names - housing (joining the
local tenants' union branch), poverty/fuel poverty (volunteering at a winter warm space), and
social isolation (starting a Men's Shed). Look at what 2.8 and the council-context card already
identified as root causes, then find real, joinable local answers to those, not just to the
dimension's headline indicator.

**Aim for 5 ideas per dimension** once fully built out (fewer is fine while still researching -
don't pad to hit 5).

**Don't quote promotional lines at residents (Political Voice, November 2026).** The "Stand to
become a local councillor" card quoted the council's guide: "whatever needs changing in your
neighbourhood, you could be the person to change it." The user said this sounds condescending.
It was replaced with who can stand (Local Government Act 1972, s.79). General rule: a Get
Involved card states the practical facts of taking part (who can, what it involves, how to start),
never an organisation's slogan or pep talk.

### 4.2 Format and Length

**One merged paragraph per idea, roughly 25-30 words - not a description followed by a
separate "case study" block.** An earlier draft wrote a ~50-word description paragraph, then a
separately-labelled "CASE STUDY" paragraph underneath it for the same idea - functionally
correct but visually and editorially bloated once several ideas are stacked. Merge the action
context and the case-study evidence into one tight sentence-or-two, in the same spirit as the
130-word cap elsewhere on the page (2.1/2.2), just shorter because these cards are meant to be
scannable at a glance, not read like an indicator description.

**Good example** (Health dimension, actual live copy):
> **Show up (or volunteer) at Hilly Fields parkrun** - Free timed 5km every Saturday 9am in
> Hilly Fields, near Ladywell station. Part of the UK-wide parkrun model linked to better
> fitness and less loneliness.

**Bad example** (an earlier draft of the same idea, before being asked to cut it down): a
~50-word description paragraph ("A free, timed 5km run/walk every Saturday at 9am in Hilly
Fields, a short walk from Ladywell station - open to any pace from first-timers to regulars,
with just a one-off online registration needed before your first go.") followed by a separate
~55-word "Case study" paragraph repeating and expanding on the same parkrun-movement fact. Two
paragraphs saying related things about one idea is padding, not two pieces of information.

**No separate "Source:" line - the whole card is the link.** Unlike indicator descriptions,
council-context cards, and the "why this is happening" section (all of which use an explicit
`Source: <a>...</a>` line because they're citing evidence for a claim), a "get involved" card
*is* an invitation to go somewhere - so the natural interaction is the whole card being
clickable (`<a class="involve-card" href="${idea.url}" target="_blank">`), not a citation
pattern. Signal "this is a link" with a hover state (title underline + shadow lift), not with
link-blue text - and if you make a block-level element like `<a class="involve-card">` a flex/
block container, explicitly set `color: var(--ink)` on it, or child headings will inherit the
browser's default link-blue rather than the page's ink colour. This exact bug shipped once in
this session (an unstyled `<h4>` inside the new `<a>` wrapper rendered blue) before being
caught and fixed.

**Leave out status details that will date quickly.** Caught on the culture Get Involved cards,
November 2026: the Heart n Soul card ended "currently full, so joining means the waiting list".
The user removed it: waiting lists, "recruiting now" and "this year's dates" go stale without
anyone noticing. Describe what the group does and how to join; let the linked page carry the
current status.

### 4.3 Visual Treatment: Horizontal Scroll, Not a Vertical List

**Deliberately different from every other card pattern on the page**, added for visual variety
rather than functional necessity - council-context cards, the "why this is happening" section,
and indicator cards are all vertically stacked full-width blocks; this section scrolls
horizontally instead.

- `.involve-scroll`: `display: flex; overflow-x: auto; scroll-snap-type: x mandatory;` with a
  visible thin scrollbar (`::-webkit-scrollbar` styled, not hidden) so it reads as scrollable
  rather than looking cut off. Bleeds to the container's edges via negative margin matching
  `.overlay-content`'s own padding (22px mobile, 48px desktop - override both breakpoints, see
  `.involve-scroll` in `styles.css`).
- `.involve-card`: fixed width (`flex: 0 0 250px`), `scroll-snap-align: start`, same
  noticeboard-collage treatment as `.dimension-card` (2px ink border, drop shadow) rather than
  the softer `.council-context` card look - this is what makes the section visually distinct
  from the rest of the page, not just structurally distinct.
- **Colour variety via a cycling top border, not the whole card**: `border-top: 5px solid`
  cycling through `var(--ringA)` / `var(--ringB)` / `var(--met)` via
  `:nth-child(3n+1/2/3)`. Added specifically because an early all-one-colour version of this
  section was flagged as visually monotonous next to the page's otherwise-varied palette.
  Keep it to the border/accent, not the card background or heading text colour - those stay
  the page's standard ink/paper so the cards don't clash with the rest of the page.

### 4.4 Section Heading

**"Get Involved"**, not "How might we" or "Neighbour Voices". This section went through both
those names during development: "Neighbour Voices" no longer fit once the quotes were replaced
with actionable cards, and "How might we" (a design-thinking-style open question) stopped
fitting once the cards became concrete answers rather than a prompt still being posed. The
rule of thumb: **name the heading for what's actually under it, and re-check the name whenever
the content type changes** - the same issue happened with "Council & Government Context" once
a global-research card was added alongside it (2.8) and had to be renamed "Local & Broader
Context" for the dimensions where both exist.

### 4.5 The "Share your ideas" CTA

The CTA button (`.add-take-btn`, unchanged styling from the old "Add your take" button) sits
directly below the `.involve-scroll` carousel, positioned so that resident-submitted ideas
would conceptually extend the same card set, not populate a separate list. There is currently
no backend to actually persist submitted ideas - the button is a placeholder for that future
capability, styled and positioned as if it already worked. Don't wire it to do anything until
that backend exists; don't remove it either, since the positioning next to the real cards is
itself communicating the intended behaviour.

**Currently hidden (2026-10-31).** The render line in `renderDimensionDetail()` is commented
out rather than deleted, so the button doesn't appear on any dimension page for now. The CSS
and markup are untouched - re-enabling it is a one-line uncomment in `app.js`, not a rebuild.
Don't delete the commented-out line or the `.add-take-btn` CSS while it's hidden.

---

## 5. Technical Implementation

### 5.1 JavaScript Structure
**File**: `js/app.js`

**Functions required**:
- `getCouncilContext(dimensionName)` - Returns council strategy info for the dimension
- `getWhyThisIsHappening(baseName)` - Optional, per-indicator (not per-dimension) local causal
  explainer; returns `null` for indicators that don't need one. See 2.8.
- `getWaysToGetInvolved(dimensionName)` - Returns array of real, sourced, resident-actionable
  ideas for the "Get Involved" section, or `null` if none researched yet. See Section 4.

### 5.2 CSS Requirements
**File**: `css/styles.css`

**Classes needed**:
- `.section-divider` - Visual separator between sections
- `.plain-english` - Top description paragraph
- `.hmw-prompt`, `.hmw-eyebrow` - "Get Involved" section heading (class names predate the
  August 2026 rename from "How might we" - not renamed in code, just in the displayed text)
- `.involve-scroll`, `.involve-card` - Horizontal-scroll "Get Involved" cards (Section 4.3)
- `.add-take-btn` - CTA button (must be prominent)

**Gotcha: shared classes need context-specific overrides, not new classes.** `.source-line`
is used both under an indicator card and under `.council-context`, but the right spacing
differs in each place (a council-context card already has its own padding/margin, so the same
`margin-bottom` that's correct for an indicator's source line becomes double-spacing inside a
card). Don't invent a second class - scope an override to the parent: `.council-context
.source-line { margin-top: 14px; margin-bottom: 0; }`. Check spacing in both contexts
whenever you touch a shared class.

### 5.3 Cache Busting
- Increment version numbers in `ward.html` when updating CSS or JS
- Format: `css/styles.css?v=N` and `js/app.js?v=N`
- **Both files have their own independent version number - bumping one does not cover the
  other.** Caught October 2026: a session added new `.loti-*` rules to `styles.css` while also
  editing `app.js` in the same pass; `app.js?v=N` got bumped (since JS was the file most
  obviously "being worked on") but `styles.css?v=N` was left unchanged, so the new CSS rules
  silently didn't apply for anyone with the old stylesheet cached - the new HTML rendered with
  no styling at all (bars collapsed to plain unstyled text) even after a hard refresh of the
  page, because the browser was still serving the old `styles.css?v=N` response for that
  unchanged URL. **Whenever a change touches `styles.css`, bump its version number too, even
  if the same session's JS version is already being bumped for an unrelated reason** - treat
  the two version numbers as fully independent, not "one covers both."

---

## 6. Quality Checklist

Before completing a dimension page, verify:

**Data Quality & Freshness:**
- [ ] **All indicators present** - count in `dimension_data_sources.json` matches count in `ladywell.json` for this dimension
- [ ] **All data fetched fresh from official sources** (not copied from old analysis)
- [ ] **No hardcoded values** - every figure retrieved from live source during this session
- [ ] **Historical data extracted for EACH indicator** (minimum 3 data points where available)
- [ ] **Trend arrays populated** with time series data in proper format
- [ ] **Data publication dates recorded** for all indicators
- [ ] **Time periods documented** for all values (e.g., "2022-2024", "Q4 2023")
- [ ] **Targets/benchmarks fetched fresh** from same sources as indicator data
- [ ] All data is from verified sources (not speculative)
- [ ] Comparison periods match exactly between ward and regional data
- [ ] Trend data extracted from source (not manually created)
- [ ] Charts display trend lines for each indicator showing historical trajectory

**Content Quality:**
- [ ] Composite measures have detailed methodology explanations
- [ ] Latest version of council strategy has been found and verified
- [ ] Council context includes specific targets, actions, findings, and approach
- [ ] Strategy URL is real (not placeholder '#')
- [ ] All gender-specific data handled appropriately
- [ ] Trend shifts are explained with context

**Technical Implementation:**
- [ ] Section dividers are in place
- [ ] "Get Involved" cards (Section 4) scroll horizontally and snap correctly; every card's
      heading renders in ink colour, not link-blue (check after wrapping cards in `<a>` - see
      4.2's gotcha)
- [ ] "Share your ideas" button is highly visible - **currently N/A, button is hidden, see 4.5**
- [ ] No JavaScript syntax errors (apostrophes escaped in strings)
- [ ] Vertical spacing is adequate (48px+ between chart and cards)
- [ ] Cache versions bumped in ward.html

**Editorial Quality (see Section 2.1, 2.2, 2.6, 3.2):**
- [ ] Every description is ≤130 words (actually counted, not estimated)
- [ ] No sentence just restates a datapoint the chart already shows
- [ ] **Every single number or claim on the page - without exception - must be independently
      verifiable.** This covers the top summary, indicator descriptions, "why this is
      happening" text, every council-context summary, and every "Get Involved" card - top
      summary and council-context blocks routinely carry fresh numeric claims (e.g. "27% of
      residents in PRS", "civil penalties up to £30,000") that need the same source-checking as
      anything else, precisely because they feel like "just framing" and are easy to wave
      through unverified. A claim you inherited from existing text is not pre-verified just
      because it's already there (see 2.2). "I recall this is roughly right" is not
      verification - if you cannot currently point to a source you have actually checked, the
      claim is unverified regardless of how it got there or how long it's been live.
- [ ] **The `fact-checker` subagent (`.claude/agents/fact-checker.md`) has been run on any new
      or edited page text before the edit is considered done - this is a required step, not an
      optional check.** Spawn it with the Agent tool (`subagent_type: "fact-checker"`), give it
      the exact new/changed text plus which dimension/indicator it belongs to, and do not ship
      the edit until every claim it flags is resolved (fixed, or you've independently confirmed
      its finding is wrong and can say why). Treat its FAIL and UNVERIFIED items the same way -
      "unverified" is not "probably fine," it's "not checked yet." See 2.9 below for exactly
      when in the workflow to run it.
- [ ] **Check the connective tissue, not just the individual stats.** When a sentence links
      two real, individually-sourced facts with causal language ("X, which is why Y", "X,
      and that's part of why Y"), that causal link is itself a claim needing its own source -
      two sourced facts next to each other don't make the sentence connecting them sourced
      (see Bad example #3 in 2.1). If no source states the connection, either find one, soften
      to something like "may contribute to" / "sits alongside", or present the facts in
      parallel without claiming either causes the other.
- [ ] The top summary has 1-3 sharply chosen, borough-specific facts - not zero (see Bad
      example #2 in 2.1) and not a full stat-dump (Bad example #1)
- [ ] No empty scene-setting filler phrases that could be deleted with no loss of information
- [ ] No separate "Target: X" line or dashed target marker anywhere (removed site-wide,
      see 2.6) - benchmark comparisons live in the narrative text instead
- [ ] Council context: up to 3 documents, but only as many as are actually needed (2 is often
      enough - don't force a 3rd, see 3.2); bullets used only if there are 3+ genuinely
      distinct themes within a document; every document has a hyperlinked source line
- [ ] **No data point older than 10 years is cited anywhere on the page**, including in a
      "Why this is happening" section (2.8) - not even a rare ward-level figure with no
      more-recent equivalent (see 1.2). If the only local data is stale, say plainly that no
      recent figure is published rather than citing the old one.
- [ ] **Every claim in a multi-source paragraph is attributed to the specific document that
      actually contains it** - if a "Why this is happening" paragraph draws on two documents,
      both are listed in `localSources`, not just whichever one is cited as "the" source (2.8).
      Test: for any claim a reader might ask "where does this come from?", could you point to
      one of the listed sources and actually find it there?
- [ ] Comparative/"driver" claims ("X is significantly higher/lower than Y") are checked
      against *current* data, not just assumed still true because an older source states them
      and the underlying mechanism is permanent (see 1.2's smoking-prevalence example)
- [ ] No unexplained acronyms anywhere on the page, including inside source/citation names
      (see 2.2)
- [ ] If a "Why this is happening" section (2.8) exists for an indicator with its own
      council-context card, stats and causal explanation live in 2.8, not duplicated into the
      council-context summary - the latter should describe actions, not re-argue why they're
      needed (see 3.2's Health example)

**Pipeline & Multi-File Sync (see Section 13):**
- [ ] `site/data/wards/ladywell.json`, `data/wards/ladywell.json`, and
      `data/wards/ladywell_local_social.json` are identical for this dimension after your
      edit (diff them, don't assume)
- [ ] The Python `build_<dimension>_dimensions()` function reproduces exactly what's in the
      JSON (verified via `to_dict()`, not just eyeballed)
- [ ] `dimension_data_sources.json` updated in the same pass if indicators were added/removed
- [ ] You did not run `assemble.py` unless every dimension it touches has been migrated (13.2)

---

## 7. Common Pitfalls to Avoid

**CRITICAL DATA ERRORS:**
1. **NEVER HARDCODE DATA VALUES** - Always fetch from live official sources, never copy old figures
2. **NEVER USE CACHED DATA** - Do not use saved/downloaded data from previous sessions without checking for updates
3. **NEVER COPY TARGETS FROM MEMORY** - Always extract benchmarks (London avg, national avg) fresh from current datasets
4. **NEVER SKIP HISTORICAL DATA** - For EACH indicator, extract the full time series (5-10 years), not just the latest value
5. **NEVER CREATE FAKE TRENDS** - If historical data doesn't exist, state this explicitly; don't fabricate or estimate trends
6. **NEVER SKIP INDICATORS** - All indicators in `dimension_data_sources.json` MUST be present in `ladywell.json` for the dimension. Verify counts match before completing the page.

**Content & Research Errors:**
7. **Do not speculate** - If you can't find data or a strategy document, state this clearly rather than making up plausible-sounding content
8. **Do not use placeholder URLs** - "#" links are unacceptable for government strategies
9. **Do not create generic strategy summaries** - Must be based on actual document content with specific targets and findings
10. **Do not make assumptions about gender data** - Always check if male/female data differ significantly before averaging
11. **Do not skip composite measure explanations** - Indices and composite scores must explain their methodology

**Technical Errors:**
12. **Do not forget apostrophe escaping** - JavaScript strings containing apostrophes must escape them: `dad's` → `dad\'s`
13. **Do not use faint/invisible CTAs** - Buttons must be prominent with adequate contrast and size
14. **Do not forget version bumps** - Always increment CSS/JS version numbers after changes

**Editorial Errors (added July 2026, see Section 2.2, 2.6):**
15. **Do not exceed 130 words** in any description block - count it
16. **Do not narrate the chart's own datapoints in prose** - explain meaning, not shape
17. **Do not trust inherited text as pre-verified** - audit every specific claim (rankings,
    named statistics) in text you're editing for a real source, even if you didn't write it
18. **Do not add a "Target: X" line or dashed target marker** - this was removed site-wide;
    weave benchmarks into the narrative instead
19. **Do not leave empty scene-setting filler** ("Rather than X, the council...") - cut it if
    deleting it loses no information

**Pipeline Errors (added July 2026, see Section 13):**
20. **Do not hand-edit only `site/data/wards/ladywell.json`** - splice changes into all three
    ward JSON files (13.3), or the pipeline silently drifts out of sync again
21. **Do not run `assemble.py`** unless you've verified every dimension it will touch has a
    Python builder that matches the live JSON (13.2) - it does a full overwrite
22. **Do not run scripts with relative output paths from inside `data/pipeline/`** - always
    run from the repo root and verify the output landed in `data/wards/`, not
    `data/pipeline/wards/` (13.5)

**Editorial Errors (added August 2026, see Section 1.2, 2.2, 2.8):**
23. **Do not cite any data point more than 10 years old**, even a rare ward-level figure with
    no more-recent equivalent - state the gap instead of reaching for a stale number (1.2)
24. **Do not trust a comparative claim ("higher/lower than England") just because the general
    mechanism behind it is still true** - re-verify the comparison itself against current data;
    a driver can remain real while a decade-old magnitude claim about it goes stale (1.2)
25. **Do not attach one document's URL as "the" source for a paragraph that actually draws on
    two** - list every source actually used, or a claim will be uncheckable against the source
    given (2.8)
26. **Do not over-signal "this isn't local data"** with a badge, coloured border, *and* a
    repeated disclaimer sentence - an accurately worded heading is usually enough on its own
    (2.8)
27. **Do not leave unexplained acronyms anywhere**, including inside source/citation names, not
    just body prose (2.2)

---

## 8. Example Workflow

### Step 1: Data Collection - ALWAYS FETCH FRESH DATA

**CRITICAL: You must download, extract, and parse data files directly. Do not rely solely on web scraping.**

1. **Read `data/lookups/dimension_data_sources.json`**
   - Filter for your target dimension
   - Get list of all indicators and their source URLs
   - **Count the total number of indicators** for this dimension

2. **CRITICAL: Verify indicator completeness**
   - Check how many indicators exist in `dimension_data_sources.json` for your dimension
   - Check how many indicators exist in `data/wards/ladywell.json` for the same dimension
   - **These counts MUST match** - if they don't, you're missing indicators
   - Example: If `dimension_data_sources.json` has 4 housing indicators, `ladywell.json` must also have 4 housing indicators

   **Verification commands:**
   ```bash
   # Count indicators in dimension_data_sources.json
   cat data/lookups/dimension_data_sources.json | jq '[.[] | select(.dimension=="housing")] | length'

   # Count indicators in ladywell.json
   cat data/wards/ladywell.json | jq '[.local_social[] | select(.dimension=="housing")] | length'

   # These numbers MUST be equal
   ```

3. **For each indicator:**
   - Access the `source_url` from the JSON
   - If `source_url` is null, web search for the indicator
   - Navigate to the latest dataset - check publication dates

4. **Verify source is current:**
   - Check if URL still works (sources move/update)
   - Look for newer versions of the dataset
   - Update JSON file if you find a better source

5. **Search for Lewisham data** at the specified granularity:
   - Ward-level: "Ladywell" or ward code E05013725
   - Borough-level: "Lewisham" or LA code E09000023
   - LSOA: Download full dataset and filter/aggregate to ward

6. **Extract exact figures** from the live source (not from memory or old notes)

7. **Extract historical data for each indicator:**
   - Look for time series data in the source
   - **Download data files directly** (ODS, XLSX, CSV, PDF) using curl/wget
   - **Parse downloaded files** to extract Lewisham-specific historical values
   - Structure as trend array: `[{"period": "2020", "value": 65.2}, ...]`
   - Note if no historical data available

   **How to download and parse data files:**

   a. **For ODS files** (OpenDocument Spreadsheet):
   ```bash
   # Download the file
   curl -s "https://data.source.gov.uk/file.ods" -o /tmp/data.ods

   # Extract XML (ODS is a ZIP archive)
   cd /tmp && unzip -q data.ods

   # Parse with Python
   python3 << 'EOF'
   import xml.etree.ElementTree as ET

   tree = ET.parse('/tmp/content.xml')
   root = tree.getroot()

   ns = {
       'table': 'urn:oasis:names:tc:opendocument:xmlns:table:1.0',
       'text': 'urn:oasis:names:tc:opendocument:xmlns:text:1.0'
   }

   # Find the relevant sheet
   sheets = root.findall('.//table:table', ns)
   for sheet in sheets:
       sheet_name = sheet.get('{...}name')
       rows = sheet.findall('.//table:table-row', ns)

       for row in rows:
           cells = row.findall('.//table:table-cell', ns)
           row_data = []
           for cell in cells:
               text = cell.find('.//text:p', ns)
               if text is not None and text.text:
                   row_data.append(text.text)

           # Check if row contains "Lewisham"
           if 'Lewisham' in ' '.join(row_data):
               print(row_data)
   EOF
   ```

   b. **For Excel files** (XLSX):
   ```bash
   # Download and parse with pandas
   python3 << 'EOF'
   import pandas as pd

   df = pd.read_excel('https://source.gov.uk/data.xlsx', sheet_name='Sheet1')
   lewisham_data = df[df['Area'] == 'Lewisham']
   print(lewisham_data.to_json(orient='records'))
   EOF
   ```

   c. **For CSV files**:
   ```bash
   # Download and filter
   curl -s "https://source.gov.uk/data.csv" | grep -i "lewisham"
   ```

   **Example - CHAIN Rough Sleeping Data:**
   ```bash
   # Download ODS file
   curl -s "https://data.london.gov.uk/download/2n88x/jk5/CHAIN%20annual%20data%20tables%202025-26.ods" -o /tmp/chain.ods

   # Extract and parse for Lewisham
   cd /tmp && unzip -q chain.ods
   python3 << 'EOF'
   import xml.etree.ElementTree as ET
   tree = ET.parse('/tmp/content.xml')
   # ... parse to find Lewisham row in P1 sheet
   EOF
   ```

8. **Find comparison benchmarks** from the same source:
   - London average (same time period)
   - National average (same time period)
   - Extract benchmark trends if available

9. **Record all metadata**:
   - Exact value
   - Time period (e.g., "2022-2024", "2023/24")
   - Confidence intervals if available
   - Source publication date
   - Data accessed date
   - Number of historical data points retrieved

10. **Update JSON file** if needed:
   - Update `source_url` if you found a newer/better source
   - Update `granularity` if data availability has changed
   - Add new indicators if you discover additional relevant data sources

### Step 2: Plain English Description
1. State what indicator measures
2. Give current ward value with context (% of total life expectancy)
3. Compare to London average
4. Identify trend (decline/improvement, magnitude, time period)
5. Explain any sharp changes with context

### Step 3: Indicator Details
1. For each indicator, explain "what this measures"
2. For composite measures, expand methodology significantly
3. Compare current to baseline values
4. **Extract and display historical trend data:**
   - Retrieve time series from source (5-10 years ideal)
   - Create trend visualization showing trajectory over time
   - Calculate trend direction: improving/declining/stable
   - Note magnitude of change from baseline to current
5. **Explain trend patterns:**
   - Identify any sharp changes or inflection points
   - Document contextual factors (e.g., pandemic, policy changes)
   - Compare ward trend to London/national trends if available

### Step 4: Council Strategy Research
1. Search: "Lewisham health wellbeing strategy 2025 2030"
2. Verify this is the latest version
3. Attempt to access document (PDF, web page, meeting reports)
4. Extract: targets, priority actions, key findings, strategic approach
5. Verify year is correct (e.g., 2025-2030 not 2023-2028)
6. Get actual URL to document

### Step 5: "Get Involved"
1. Identify the dimension's real root causes (from 2.8's "why this is happening" and the
   council-context card) as well as its direct topic - ideas should span both
2. Research and verify 5 real, checkable local/inspirational examples, one per idea - search,
   fetch the source, confirm specifics before writing anything
3. Write one merged ~25-30 word paragraph per idea (action + case study together, not two
   separate blocks) - see 4.2
4. Wire each card as a whole-card link (`<a class="involve-card" href="...">`) to its source,
   no separate "Source:" line
5. Return `null` for any dimension without real researched ideas yet, rather than padding

### Step 6: Testing & Verification
1. Check JavaScript syntax: `node -c js/app.js`
2. **Run the `fact-checker` subagent (see 2.9) on every piece of new/edited page text** - do
   not skip this because you already checked sources while researching; the point is an
   independent second pass by something that didn't write the text
3. Resolve every FAIL/UNVERIFIED the fact-checker reports before moving on
4. Verify all data against sources
5. Confirm strategy year and URL are correct
6. Test pagination functionality
7. Review button visibility
8. Bump version numbers
9. Cross-check against quality checklist

---

## 9. File Locations

- **HTML**: `/site/ward.html`
- **JavaScript**: `/site/js/app.js`
- **CSS**: `/site/css/styles.css`
- **Chart**: `/site/js/chart.js`

---

## 10. Data Sources Reference - ALWAYS CHECK `dimension_data_sources.json`

**⚠️ CRITICAL: This section is a REFERENCE ONLY. The single source of truth for all data sources is:**

```
data/lookups/dimension_data_sources.json
```

**Before building any dimension page:**
1. **Read `dimension_data_sources.json`** to get the current list of indicators and sources
2. **Filter by dimension** using the `"dimension"` field (e.g., `"dimension": "health"`)
3. **Access the `source_url`** field for each indicator
4. **Check the `granularity`** field to understand data availability
5. **Never hardcode** - always fetch from the JSON file first

### How to use dimension_data_sources.json

The JSON structure:
```json
{
  "lens": "local_social",
  "dimension": "health",
  "category": "Healthy",
  "indicator": "Healthy life expectancy at birth",
  "source_url": "https://www.ons.gov.uk/...",
  "granularity": "LA"
}
```

**Workflow:**
1. Parse the JSON file
2. Filter records where `"dimension"` matches your target dimension
3. For each indicator:
   - Visit the `source_url`
   - Check if the URL is still valid (sources may move)
   - Verify data is available at the specified `granularity`
   - Extract latest data for Lewisham
4. If `source_url` is `null`, search for the indicator using web search
5. Update the JSON file if you find better/newer sources

### Dimension-to-Indicator Mapping

**To find indicators for a dimension:**
```bash
# Example: Get all health indicators
cat data/lookups/dimension_data_sources.json | jq '.[] | select(.dimension=="health")'
```

The JSON file currently contains indicators for these dimensions:
- health
- housing
- food
- water_and_sanitation
- connectivity
- community
- culture
- mobility
- education
- energy
- income_and_work
- peace_and_justice
- political_voice
- social_cohesion
- equality

---

### 10.16 Official UK Data Sources (General)

- **ONS (Office for National Statistics)**: Life expectancy, healthy life expectancy, health indices, EPC data
- **OHID Fingertips (Office for Health Improvement and Disparities)**: Public health profiles, obesity, smoking, disease prevalence
- **Trust for London**: Comprehensive London borough poverty profiles (housing, income, work, education, equality)
- **Food Foundation**: Health and diet inequalities dashboard (constituency level)
- **NOMIS**: Labour market and census data
- **Gov.uk statistics**: Various departmental data (DCMS, DfE, DESNZ, etc.)

### 10.17 Local Council Sources

- **Council strategy documents**: lewisham.gov.uk or lewisham.moderngov.co.uk
- **Joint Strategic Needs Assessments (JSNAs)**: Health and wellbeing data
- **Health and Wellbeing Board reports**: Meeting minutes and strategy documents
- **Local authority data portals**: Open data platforms

### 10.18 London-specific Sources

- **London Datastore (data.london.gov.uk)**: GLA data and statistics
- **TfL Open Data**: Transport accessibility, PTAL
- **GLA Topic Pages**: Cultural infrastructure, digital exclusion, crime data
- **Healthy Streets Scorecard**: Sustainable transport mode share

---

## 11. Data Extraction Workflow

**CRITICAL: Always fetch live data from official sources. Never use hardcoded values.**

When building a dimension page:

1. **Read `data/lookups/dimension_data_sources.json`**
   - This is the single source of truth for all indicators and data sources
   - Filter by your target dimension name

2. **For each indicator in the filtered list:**
   - Get the `source_url` field
   - Get the `granularity` field (tells you data availability level)
   - Get the `indicator` name (exact text to search for)

3. **Access source URLs** directly from the JSON
   - **DO NOT** use cached/saved data
   - **DO NOT** copy values from previous analysis
   - **ALWAYS** fetch fresh from the live source

4. **Verify data publication date** on the source website
   - Note when the source was last updated
   - Check if newer data is available than what's in the JSON
   - **Update `dimension_data_sources.json`** if you find newer sources or URLs have changed
5. **Extract ward-level data** where possible, or:
   - Use Lewisham borough data and note it's "borough_inherited"
   - Use London/regional data and note it's "london_inherited" or "national_inherited"
   - **Always record the exact time period** of the data (e.g., "2022-2024", "Financial year 2023/24")
6. **Download underlying datasets** where granular data (LSOA/postcode) exists:
   - IMD scores (LSOA → aggregate to ward)
   - PTAL (postcode → aggregate to ward)
   - EPC ratings (postcode → aggregate to ward)
   - Crime data (ward level available)
   - **Always use the latest available vintage** of these datasets
7. **Extract targets/thresholds** from the same fresh source:
   - London average (from same dataset, same time period)
   - National average (from same dataset, same time period)
   - Official targets (from government strategy documents)
   - **DO NOT** use old benchmark values - always fetch current ones
8. **Document data confidence**:
   - High: Ward or borough-specific actual data
   - Medium: LSOA aggregated or modeled estimates
   - Low: Regional or city-wide inherited figures
9. **Compare to benchmarks**: London average, national average, or specific targets
   - Ensure comparison periods match exactly
10. **Extract trend data for EACH indicator** - this is mandatory, not optional:
    - Look for time series datasets at the source
    - Download full historical series (aim for 5-10 years minimum)
    - Structure as trend array: `"trend": [{"period": "2020", "value": 65.2}, ...]`
    - Do not truncate or cherry-pick time periods
    - Extract comparison benchmark trends if available (London/England over time)
    - If no historical data exists, document this explicitly
11. **Validate trend data quality**:
    - Ensure all historical data points are from the same geographic unit (ward/borough/LA)
    - Verify methodology is consistent across time periods
    - Note any breaks in series or methodology changes
    - Document confidence intervals for each historical point if available

---

---

## 12. Living Data Source Registry

**Single Source of Truth:** `data/lookups/dimension_data_sources.json`

This JSON file is the authoritative, living registry of all data sources. It should be:
- **Read first** before building any dimension page
- **Updated** when you find newer/better data sources
- **Kept current** with latest source URLs and availability information
- **Never bypassed** - always check the JSON before accessing data

**Do not rely on this markdown file for specific URLs or indicators.** Section 10 provides general guidance, but `dimension_data_sources.json` is the only source you should trust for current, up-to-date data source information.

---

## 13. Multi-File Data Sync & Pipeline Safety

**Read this before editing anything under `data/wards/` or `site/data/wards/`.** This
section exists because the housing dimension's data quietly diverged across three files
before anyone noticed (July 2026), and reconciling it after the fact was expensive. Don't
let it happen again.

### 13.1 The three files, and why there are three

| File | Role |
|---|---|
| `site/data/wards/ladywell.json` | **What the live site actually reads.** This is the only file that matters to a visitor. |
| `data/wards/ladywell.json` | A duplicate `assemble.py` also writes, kept alongside the pipeline's other outputs. |
| `data/wards/ladywell_local_social.json` | The pipeline's **intermediate** per-lens file - the direct output of `data/pipeline/build_local_social_with_real_data.py`, and the input `assemble.py` reads to build the two files above. |

`assemble.py` reads the intermediate per-lens files (`ladywell_local_social.json`,
`ladywell_local_ecological.json`; the global lenses were removed in November 2026) and does a **full overwrite**
of both `data/wards/ladywell.json` and `site/data/wards/ladywell.json` from them, in one run.

### 13.2 Do NOT run `assemble.py` yet - check this first

As of July 2026, `build_local_social_with_real_data.py`'s `build_*()` functions each return
**one** `Dimension` per dimension, but several dimensions in the live site file already carry
**multiple** indicators (health: 4 entries, income: 5 entries) that predate the current
Python source and aren't reproduced by it. Housing is the one dimension where the Python
source (`build_housing_dimensions()`, returning a list) actually matches the live data.

**Before running `assemble.py` for any reason**, verify every dimension's Python builder
output matches the live site file for that dimension (same indicator count, same values).
If it doesn't, running `assemble.py` will silently regress every dimension you haven't
migrated yet back to one flattened indicator. Migrate a dimension's builder fully (see 13.3)
before trusting `assemble.py` to touch it.

### 13.3 The pattern for adding/editing indicators in a dimension

Use `build_housing_dimensions()` in `build_local_social_with_real_data.py` as the template:

1. Write (or extend) a `build_<dimension>_dimensions()` function that returns a **list** of
   `Dimension` objects - one per indicator - using `create_targeted_dimension(...)` or
   `create_descriptive_dimension(...)`. Both now accept:
   - `trend=[{"period": "2020", "value": 65.2, "note": "optional caveat"}, ...]` - historical
     series, included in `to_dict()` only when set
   - `target_text=` - override the auto-generated "No official GLA or UK Government target
     established for this dimension/indicator" wording when you need it to read differently
2. Sanity-check it in isolation before touching any JSON file:
   ```bash
   PYTHONPATH=data/pipeline python3 -c "
   from build_local_social_with_real_data import build_<dimension>_dimensions
   for d in build_<dimension>_dimensions():
       print(d.to_dict()['indicator'], len(d.to_dict().get('trend') or []))
   "
   ```
3. **Splice the result into all three JSON files at once** - don't hand-edit just the site
   copy. A safe splice replaces only that dimension's entries and leaves everything else in
   each file untouched:
   ```python
   import json
   from build_local_social_with_real_data import build_<dimension>_dimensions

   new_entries = [d.to_dict() for d in build_<dimension>_dimensions()]
   for path in ['site/data/wards/ladywell.json', 'data/wards/ladywell.json',
                'data/wards/ladywell_local_social.json']:
       d = json.load(open(path))
       idx = next(i for i, e in enumerate(d['local_social']) if e['dimension'] == '<dimension>')
       d['local_social'] = (d['local_social'][:idx] + new_entries +
                             [e for e in d['local_social'][idx:] if e['dimension'] != '<dimension>'])
       json.dump(d, open(path, 'w'), indent=2)
   ```
4. **Verify all three are now identical for that dimension, and that the schema round-trips**:
   ```python
   from schema import Dimension
   site = json.load(open('site/data/wards/ladywell.json'))
   dw = json.load(open('data/wards/ladywell.json'))
   pipeline = json.load(open('data/wards/ladywell_local_social.json'))
   def dim(d): return {e['indicator']: e for e in d['local_social'] if e['dimension']=='<dimension>'}
   assert dim(site) == dim(dw) == dim(pipeline)
   for e in dim(pipeline).values():
       assert Dimension.from_dict(e).to_dict() == e
   print('OK')
   ```
5. Only after this passes should you consider the dimension "migrated" for the purposes of
   13.2.

### 13.4 Keep `dimension_data_sources.json` in lockstep

Adding or removing an indicator from the ward JSON files without also updating
`data/lookups/dimension_data_sources.json` recreates exactly the kind of drift this section
exists to prevent. Update both in the same pass, every time.

### 13.5 Don't create stray output copies

`data/pipeline/wards/` and `data/pipeline/site/data/wards/` existed as dead, silently stale
duplicate copies of the ward JSON (traced to a script once being run with the working
directory set to `data/pipeline/` itself, landing a relative output path inside the pipeline
folder instead of at the repo root) until they were found and deleted in July 2026. If a
script's output path is relative, run it from the repo root and verify with `git status`
afterwards that it landed in `data/wards/` and nowhere else - not from inside `data/pipeline/`.

---

*This specification is based on the Health dimension implementation (July 2026), and revised
after the Housing dimension deep-dive (July 2026) which surfaced most of the pipeline-sync,
sourcing-discipline, and editorial issues addressed in sections 1.5a, 2.1, 2.2, 2.6, 3.2, and
13. Revised again after a second Health dimension pass (August 2026) that added the "Why This
Is Happening" section (2.8) and surfaced the 10-year data-freshness cutoff, per-claim source
attribution, and stale-comparative-claim issues addressed in sections 1.2, 2.2, 2.8, 3.2, 6,
and 7. Revised a third time in the same August 2026 session, which replaced the invented-quote
"Neighbour Voices" section with the real, sourced, cross-dimension "Get Involved" section
(Section 4, fully rewritten) and updated the JS/CSS technical references in 5.1/5.2
accordingly. Follow these requirements for all future dimension pages to maintain consistency
and quality.*
