"""
Build Local Ecological dimensions for Ladywell (Lewisham).

Eight dimensions, built November and December 2026 from directly downloaded primary files. Each
build_<dimension>() returns a list of Dimension objects (one per indicator) and is
spliced into the ward JSON files with:

    python3 scripts/splice_dimension.py <dimension>

which writes the lens 'local_ecological' in site/data/wards/ladywell.json,
data/wards/ladywell.json and data/wards/ladywell_local_ecological.json.

Ladywell geographies used here:
- Ward boundary: ONS Wards (December 2022) Boundaries UK BFC, E05013725 (204.2 ha).
- 7 best-fit LSOAs (2021): E01003273, E01003274, E01003275, E01003276, E01003278,
  E01003279, E01003291. Together they cover about 160 ha, less than the ward's 204 ha,
  so LSOA aggregates are labelled lsoa_aggregated, not ward.

Statuses: the ecological ring maps descriptive_only to "Overshoot" (spec 2.4). Household
water use is set to OVERSHOOT, because it is above the national per-person target.
Wellbeing's green/blue space access is MET: 99.8% of Ladywell households are within a
15-minute walk, against the Environmental Improvement Plan 2025 commitment.
"""
from dataclasses import replace

from schema import (
    Target, Threshold, Snapshot, Source,
    Lens, Status, GeographyLevel, Confidence,
    create_targeted_dimension, create_descriptive_dimension
)

WARD = "Ladywell"
WARD_CODE = "E05013725"
ECO = Lens.LOCAL_ECOLOGICAL
ACCESSED = "2026-11-19"

# ---------------------------------------------------------------------------
# Shared sources
# ---------------------------------------------------------------------------

GLA_CANOPY_2024 = dict(
    name="Greater London Authority - Tree Canopy Cover, 2024 edition, based mainly on 2022 aerial images (ward and borough statistics)",
    url="https://data.london.gov.uk/dataset/tree-canopy-cover-2024-2w4m3",
)
GLA_GREEN_2024 = dict(
    name="Greater London Authority - Green Cover, 2024 edition, based mainly on 2022 aerial images (ward and borough statistics)",
    url="https://data.london.gov.uk/dataset/green-cover-2024-e56n0",
)
GLA_METHOD_NOTE = (
    "Both 2024 maps were modelled by the GLA from 25cm colour and infrared aerial imagery plus height data, "
    "captured mainly in 2022 (GLA Methodology Report, Canopy & Green Cover 2024, June 2024). Typical standard "
    "error for an average-sized ward is about 0.6 percentage points for canopy and 1.2 for green cover. "
    "The GLA says the 2024 estimates should not be compared with the 2018 Curio Canopy map (2016 imagery): the "
    "new model uses height data, and the apparent London-wide fall from 21.06% to 19.56% is 'not an indication "
    "of true change' (section 4.3). No time series is therefore drawn. Checked 29 December 2026: the 2024 edition is still the latest on the London Datastore."
)


def build_water_provisioning():
    """
    Water provisioning - 4 indicators on the river, its catchment and how much water is taken:
    household use (with water stress in its text), river health, sewage pollution and flood risk. What water means for
    people (cost, quality, leaks, sewer flooding) is on the social water page.
    """
    household_use = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="water_provisioning",
        target=Target(
            text="National target: cut use to 122 litres per person a day by March 2038 (Environmental Improvement Plan 2025), and 110 litres by 2050.",
            source_body="Defra, Environmental Improvement Plan 2025; Thames Water's government-approved Water Resources Management Plan 2024",
            has_official_target=True,
        ),
        indicator="Water used per household (litres a day)",
        threshold=Threshold(value=None, unit=None, description="The national target is per person, not per household, so no household threshold is set."),
        snapshot=Snapshot(value=379, unit="litres", year="2025/26"),
        status=Status.OVERSHOOT,
        source=Source(
            name="Environment Agency - Water Resources Management Plan (WRMP) Annual Review Data, published December 2026",
            url="https://www.data.gov.uk/dataset/87b59684-3da3-45cf-8881-e4727cfd1415/wrmp-annual-review-data",
            accessed="2026-12-29",
            notes=(
                "Worked out from the workbook for Thames Water: measured plus unmeasured household consumption, divided by measured plus "
                "unmeasured occupied household properties. 2025/26 (actual outturn): 863.16 + 611.18 Ml/d over 2,476,268 + 1,413,557 homes = 379.0 litres. "
                "People per household 2.73. Per person 139.0 litres (127.2 with a meter, 160.0 without), as published. The 2024/25 and 2025/26 figures use the "
                "actual ('OT') tabs, like earlier years. Earlier years in litres: 397.3, 395.9, 391.7, 392.1, 417.5, 393.0, 377.5, 374.6, 373.8. "
                "Leaks from customers' own supply pipes are counted separately. "
                "Water stress is folded into this indicator's text (user request, December 2026): Thames Water's area was classed as in serious water stress in 2013 and "
                "again on 1 July 2021 (Environment Agency / Defra, Water stressed areas: 2021 classification). The class decides which companies may consider compulsory metering; it has no trend. "
                "Causes and effects of shortage: rainfall and standpipes from the overview of Thames Water's Water Resources Management Plan 2024; population, climate and wildlife from the "
                "Environment Agency's National Framework for Water Resources 2025; hosepipe ban (23 July 2026) and drought (29 July 2026) from Thames Water news, July and November 2026."
            ),
        ),
        geography=GeographyLevel.WATER_COMPANY,
        confidence=Confidence.HIGH,
        trend=[
            {"period": "2016/17", "value": 397},
            {"period": "2017/18", "value": 396},
            {"period": "2018/19", "value": 392},
            {"period": "2019/20", "value": 392},
            {"period": "2020/21", "value": 418},
            {"period": "2021/22", "value": 393},
            {"period": "2022/23", "value": 378},
            {"period": "2023/24", "value": 375},
            {"period": "2024/25", "value": 374},
            {"period": "2025/26", "value": 379},
        ],
    )

    flood_risk = create_descriptive_dimension(
        ward=WARD,
        ward_code=WARD_CODE,
        lens=ECO,
        dimension_name="water_provisioning",
        indicator="% of properties in areas at long-term flood risk",
        snapshot=Snapshot(value=32, unit="%", year="2026"),
        source=Source(
            name="Environment Agency - Risk of Flooding from Rivers and Sea (December 2026) and Risk of Flooding from Surface Water (November 2026)",
            url="https://www.gov.uk/check-long-term-flood-risk",
            accessed="2026-12-29",
            notes=(
                "Same data as the government's 'Check your long term flood risk' service. The Environment Agency publishes property counts "
                "by borough, not ward, so the ward share is worked out here (run `build_area_maps.py flood`) from the 8,501 Ladywell "
                "addresses in the ONS UPRN Directory, September 2026 (2022 ward E05013725). Rivers and sea: the Environment Agency's list of properties "
                "at risk (dataset 4c8981b3-11c1-40ca-b7a2-7c3f45a97397), matched by address number; 21,186 of its 21,460 Lewisham "
                "properties matched. Surface water: no property list is published, so each address point is looked up on the published map "
                "(dataset b5aaa28d-6eb9-460e-8d6f-43caa71fbe0e, 2 m cells). At risk (low or above) 32.0% (high 11.3%, medium 6.3%); rivers 12.9% (high 6.3%), surface "
                "water 28.8% (high 6.3%). Lewisham by the same method: 28.0%, high 5.9%, medium 6.6%; rivers 5.9% (high 1.4%), "
                "surface water 25.8% (high 5.3%). Check: the Environment Agency's own Lewisham counts are 25.7% for surface water (high 5.2%) and 6.8% for rivers (high 1.6%). 'Very low' river risk (under 1 in 1,000 a year) is not counted; it covers 7.5% of Lewisham's properties but almost none of Ladywell's. "
                "Addresses include some that are not separate buildings, so shares are approximate. High = 3.3% or more a year (1 in 30), "
                "medium = 1-3.3%, low = 0.1-1%. Risk is to the area, not to an individual building. No trend: the Environment Agency says "
                "changes since its earlier maps come mostly from better data and methods. Health effect: Public Health England, English National Study of Flooding and Health (March 2020), 20.1% of people flooded at home had probable depression after a year, 5.8% of those unaffected."
            ),
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.MEDIUM,
        target_text="No official target covers the share of properties at flood risk in a ward or borough."
    )

    river = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="water_provisioning",
        target=Target(
            text="Good ecological status by 2027 (current 2022 plan, low confidence; also proposed in the draft 2026 plan).",
            source_body="Environment Agency - Thames River Basin Management Plan objectives (Catchment Data Explorer)",
            has_official_target=True,
        ),
        indicator="River water body status (Ravensbourne, Catford to Deptford)",
        threshold=Threshold(value=None, unit=None, description="Good ecological status (Water Framework Directive scale: high, good, moderate, poor, bad)"),
        snapshot=Snapshot(value="Moderate", unit=None, year="2025", date="Cycle 4 classification"),
        status=Status.OVERSHOOT,
        source=Source(
            name="Environment Agency - Catchment Data Explorer, Ravensbourne (Catford to Deptford) water body GB106039023270",
            url="https://environment.data.gov.uk/catchment-planning/WaterBody/GB106039023270",
            accessed="2026-12-29",
            notes=(
                "Classifications, reasons and objectives CSVs, 2025 classification (published by the EA on 6 August 2026; read 29 December 2026). The water body's geometry was intersected with the ONS 2022 ward "
                "boundary: it runs through Ladywell (Ladywell Fields); the upstream Keston-to-Catford water body (GB106039023260) does not. "
                "Ecological status: 2009 Poor, 2010 Poor, 2011 Bad, 2012 Bad, 2013 Poor (cycle 2; cycle 1 rated 2013 Moderate), 2014 Moderate, 2015 Moderate, 2016 Moderate, "
                "2019 Moderate, 2022 Moderate, 2025 Moderate (cycles 3 and 4). Classification methods change between planning cycles, so no line is drawn. "
                "In 2025: fish Bad (rolled forward from 2016), invertebrates Moderate (from 2022), macrophytes Poor (from 2019), phosphate Poor, ammonia Good, dissolved "
                "oxygen High. Chemical status failed in 2025 (PFOS and PBDE), as in 2019; 2022 is listed as 'does not require assessment'. "
                "Designated heavily modified. Runoff: Thames21, 'urban runoff continues to affect water quality' (thames21.org.uk, restoring the river Ravensbourne in Ladywell Fields). Reasons for not achieving good status (draft 2026 plan data): barriers (fish, confirmed), land drainage structures (fish, probable), "
                "flood protection and urbanisation (confirmed), sewage discharges, incidents and leaking sewers (probable), and misconnected household "
                "drains (confirmed for invertebrates, probable for phosphate). Objectives: ecological Good by 2027 in the current 2022 plan (low confidence) and in the draft 2026 plan published 21 December 2026, which gives overall Good by 2063."
            ),
        ),
        geography=GeographyLevel.WATER_BODY,
        confidence=Confidence.HIGH,
    )

    pollution = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="water_provisioning",
        target=Target(
            text="Environment Agency target (green status) for Thames Water in 2025: 212 or fewer sewerage pollution incidents.",
            source_body="Environment Agency - Environmental Performance Assessment, 2025",
            has_official_target=True,
        ),
        indicator="Sewage pollution incidents, Thames Water area",
        threshold=Threshold(value=212, unit=None, description="Environment Agency target for Thames Water, 2025: 212 or fewer incidents"),
        snapshot=Snapshot(value=379, unit=None, year="2025"),
        status=Status.OVERSHOOT,
        source=Source(
            name="Environment Agency - Thames Water Environmental Performance Assessment data report 2025 (November 2026)",
            url="https://www.gov.uk/government/publications/water-and-sewerage-companies-in-england-environmental-performance-report-2025/thames-water-epa-data-report-2025",
            accessed="2026-12-29",
            notes=(
                "Shown inside the river status section of the page (user request, December 2026), because sewage is a probable reason for that status. "
                "Total pollution incidents (sewerage), categories 1 to 3, calendar years. The target tightens each year (223 in 2024, 256 in 2021). "
                "Per 10,000 km of sewer: 35, against 41 for the sector. Adding 85 incidents from water supply pipes and works gives 464. "
                "Serious incidents (categories 1 and 2, all assets): 24 in 2025, 33 in 2024, 14 in 2023; the most of any company. "
                "Star rating: 1 in 2024 and 2025, 2 in 2021 to 2023. Permit compliance 88.2% (45 failing works), 98.7% in 2024; 43 sewage works failed new or tightened "
                "phosphorus limits because Thames Water's upgrades were late (Environment Agency sector report 2025; Thames Water Annual Performance Report 2025/26, page 20). "
                "Causes of 2025 incidents, same report page 18: blockages 162 of 386 (its total differs slightly from the Agency's 379; the reason isn't stated). "
                "2024 jump: for the whole sector, the Environment Agency's 2024 report names a very wet year, underinvestment and poor maintenance, and more monitoring and inspection. "
                "2025 fall (page 19): Thames Water credits lower flows, sewer cleaning and faster response to alarms. "
                "Storm overflow: South Norwood CSO, permit CGLR.0019, into Chaffinch Brook (Pool River, which joins the Ravensbourne at Catford, above Ladywell): "
                "20 spills in 2021, 9 in 2022, 13 in 2023, 12 in 2024, 4 in 2025 (12/24-hour count), Environment Agency storm overflow annual returns. "
                "It is the only overflow the 2025 return lists in the Pool or upper Ravensbourne water bodies. Crofton Road (31 spills in 2025) drains to the Quaggy, which joins below Ladywell. "
                "Storm overflow spills within permit are not counted as pollution incidents."
            ),
        ),
        geography=GeographyLevel.WATER_COMPANY,
        confidence=Confidence.HIGH,
        trend=[
            {"period": "2016", "value": 357},
            {"period": "2017", "value": 303},
            {"period": "2018", "value": 297},
            {"period": "2019", "value": 325},
            {"period": "2020", "value": 292},
            {"period": "2021", "value": 271},
            {"period": "2022", "value": 331},
            {"period": "2023", "value": 350},
            {"period": "2024", "value": 470},
            {"period": "2025", "value": 379},
        ],
    )
    return [household_use, river, pollution, flood_risk]


def _canopy(dimension):
    return create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name=dimension,
        target=Target(
            text="London Environment Strategy (2018): increase London's tree canopy cover by 10% by 2050.",
            source_body="Mayor of London - London Environment Strategy",
            has_official_target=True,
        ),
        indicator="% tree canopy coverage",
        threshold=Threshold(value=None, unit="%", description="London average 19.56% (2022 imagery)"),
        snapshot=Snapshot(value=25.0, unit="%", year="2022", date="aerial imagery captured mainly in 2022"),
        status=Status.DESCRIPTIVE_ONLY,
        source=Source(
            accessed=ACCESSED,
            notes=(
                "Ladywell (2022 ward E05013725): 50.97 ha of canopy in 204.26 ha = 24.95%. Lewisham 19.60% (SE 0.36), London "
                "19.56% (SE 0.30). Cross-check: Forest Research's UK Ward Canopy Cover (citizen-science i-Tree Canopy sampling on Google aerial imagery, published via data.gov.uk dataset 43ca8e70, updated February 2026) gives Ladywell (pre-2022 ward E05000446, 160.6 ha) 26% +/- 2.53 SE from 300 points, surveyed 2020. Not used as the headline: older survey, older boundary, larger error, one survey per ward (2018-2022), so no time series. Canopy means tree crowns about 4m tall or more; young and newly planted trees are mostly not "
                "detected. Uptake against emissions: 51 ha x 0.205 kg of carbon per square metre a year (Nowak et al. 2013, net of dead trees) x 3.67 = about 380 tonnes of carbon dioxide, "
                "against about 33,000 tonnes from 15,576 residents (Census 2021) at Lewisham's 2.1 tonnes each, so about 1%. " + GLA_METHOD_NOTE
            ),
            **GLA_CANOPY_2024,
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.HIGH,
    )


def build_carbon_sequestration():
    green = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="carbon_sequestration",
        target=Target(
            text="London Environment Strategy (2018): increase green cover to at least 50% of London by 2050.",
            source_body="Mayor of London - London Environment Strategy",
            has_official_target=True,
        ),
        indicator="% green cover",
        threshold=Threshold(value=50.0, unit="%", description="At least 50% of London green by 2050 (London-wide aim)"),
        snapshot=Snapshot(value=46.6, unit="%", year="2022", date="aerial imagery captured mainly in 2022"),
        status=Status.DESCRIPTIVE_ONLY,
        source=Source(
            accessed=ACCESSED,
            notes=(
                "Green cover = all vegetation (trees, shrubs, grass, gardens, green roofs). Ladywell: 95.16 ha of 204.26 ha = 46.59%. "
                "Lewisham 39.06% (SE 1.14), London 51.68% (SE 1.11). The 2019 'How green is London' baseline (2016 imagery) gave "
                "London only as a range, 47.6-50.7%, so no comparable earlier ward figure exists. " + GLA_METHOD_NOTE
            ),
            **GLA_GREEN_2024,
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.HIGH,
    )
    return [_canopy("carbon_sequestration"), green]


def build_biodiversity_support():
    lnrs = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="biodiversity_support",
        indicator="% of land identified for nature recovery (London Local Nature Recovery Strategy)",
        snapshot=Snapshot(value=26.5, unit="%", year="2026", date="London LNRS published March 2026"),
        source=Source(
            name="Greater London Authority / GiGL - London Local Nature Recovery Strategy (LNRS) open data layers (April 2026)",
            url="https://data.london.gov.uk/dataset/london-local-nature-recovery-strategy-lnrs-20gj6",
            accessed=ACCESSED,
            notes=(
                "Area of the union of 'Potential measure locations' polygons inside the ONS 2022 ward boundary, divided by ward area: "
                "54.2 ha of 204.2 ha = 26.5%. Lewisham 19.5% (683.7 of 3,514.8 ha, ONS LAD BFC); Greater London 28.4% (44,618 of 157,340 ha, ONS Region December 2022 BFC, the same boundary basis as ward and borough). "
                "Priorities assigned to the Ladywell locations: parks and open spaces, woodland, floodplain, lowland meadow, rivers "
                "and streams, ponds and lakes, scrub and urban mosaic habitat. "
                "Areas of Particular Importance for Biodiversity (APIB) in the open layer cover 0% of Ladywell (3.2% of Lewisham, "
                "6.2% of London), but the open layer includes only nationally designated sites, Local Nature Reserves and ancient "
                "woodland: Local Wildlife Sites (SINCs) are excluded for licensing reasons (GiGL metadata, 7 April 2026), so local "
                "sites in Ladywell are not counted. The 'Areas that could become of particular importance' (ACB) layer covers 1.9 ha (0.9%). "
                "GiGL made the ACB layer from the potential measures minus APIBs; we infer this was the full APIB layer, with confirmed and proposed Local Wildlife Sites, so 52.0 ha "
                "(96%) is treated as APIB already (build_nature_recovery_map.py); the Lewisham Local Plan (adopted July 2025), Schedule 8, is consistent with this: it lists as wildlife sites Brockley and Ladywell Cemeteries, River Ravensbourne at Ladywell Fields and "
                "St Mary's Churchyard (borough importance) and Hilly Fields (local importance). Lewisham Park was proposed in the draft plan (December 2020) but is not on the adopted list. "
                "Potential measure locations are opportunities, not designations."
            ),
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.MEDIUM,
        target_text="No numeric target. The LNRS sets London's biodiversity priorities and maps where nature recovery could happen.",
    )
    return [lnrs]


def build_energy_harvesting():
    energy = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="energy_harvesting",
        indicator="Energy consumption per resident (MWh per year)",
        snapshot=Snapshot(value=10.1, unit="MWh", year="2024"),
        source=Source(
            name="DESNZ - Total final energy consumption at regional and local authority level: 2005 to 2024 (July 2026)",
            url="https://www.gov.uk/government/statistics/total-final-energy-consumption-at-regional-and-local-authority-level-2005-to-2024",
            accessed=ACCESSED,
            notes=(
                "All fuels total (domestic, transport, industrial and commercial) in ktoe, converted at 1 ktoe = 11.63 GWh, divided by "
                "the ONS mid-year population carried in DESNZ's 2005-2024 local authority greenhouse gas workbook (Table 1.1). "
                "Lewisham 2024: 261.7 ktoe (3,044 GWh) for 301,255 residents = 10.1 MWh; domestic use 5.3 MWh per resident. London domestic use 5.4 MWh per resident (E12000007 all fuels domestic, London Total population). London "
                "(E12000007) 14.0 MWh; England (E92000001) 19.2 MWh. By use, 2024, MWh per resident (homes / transport / industrial, commercial and other): "
                "Lewisham 5.3 / 2.4 / 2.4; London 5.4 / 3.0 / 5.6; England 6.1 / 6.5 / 6.5. Workplaces are therefore about four-fifths of the gap with "
                "London (3.2 of 3.9 MWh). Change 2015-2024: Lewisham -17.8%, London -16.3%, England -15.9% (from unrounded values). Jobs per resident aged 16-64, 2024: Lewisham "
                "0.44, London 1.05, England 0.86 (ONS jobs density, Nomis NM_57_1). Reasons for London's low emissions per person: DESNZ local "
                "authority greenhouse gas statistical release 2005-2024 (June 2026). Targets: SDG 7.3 is measured by indicator 7.3.1, energy supplied "
                "per unit of GDP, so it gives no per-resident figure to compare with. The 2022 national aim of using 15% less energy in "
                "buildings and industry by 2030 is a UK total, leaves out transport and isn't repeated in the Warm Homes Plan (January 2026). Borough is the smallest geography published."
            ),
        ),
        geography=GeographyLevel.BOROUGH_INHERITED,
        confidence=Confidence.HIGH,
        trend=(
            [{"period": str(y), "value": v, "series": "Lewisham"} for y, v in zip(range(2015, 2025),
                [12.3, 12.1, 12.1, 12.1, 12.1, 11.4, 11.2, 10.5, 10.4, 10.1])]
            + [{"period": str(y), "value": v, "series": "London"} for y, v in zip(range(2015, 2025),
                [16.8, 16.6, 16.7, 16.6, 16.4, 15.3, 15.5, 14.6, 14.3, 14.0])]
            + [{"period": str(y), "value": v, "series": "England"} for y, v in zip(range(2015, 2025),
                [22.8, 22.4, 22.6, 22.5, 22.3, 20.6, 20.8, 19.9, 19.5, 19.2])]
        ),
    )

    local_power = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="energy_harvesting",
        indicator="Local renewable generation capacity (megawatts)",
        snapshot=Snapshot(value=46.0, unit="MW", year="2025"),
        source=Source(
            name="DESNZ - Regional Renewable Statistics: renewable electricity by local authority 2014-2025 (September 2026); Digest of UK Energy Statistics, Table 6.2 (July 2026)",
            url="https://www.gov.uk/government/statistics/regional-renewable-statistics",
            accessed="2026-12-29",
            notes=(
                "Installed capacity at the end of each year, all technologies. Lewisham 2025: 45.98 MW = solar 10.98 + municipal solid waste "
                "35 (one site, the SELCHP energy-from-waste plant; no wind, hydro or other renewables). The 35 MW is the whole plant: DUKES 6.2 "
                "notes that around half of municipal waste is biodegradable and so counts as renewable. Solar per household uses the "
                "household counts in the same table: Lewisham 10.98 MW / 122,400 = 90 W; London, sum of 33 authorities, 386.6 MW / 3,423,700 = "
                "113 W (the table repeats the same household counts for 2022-2025). Solar growth 2021-2025: Lewisham 6.77 to 10.98 (+62%), London 236.1 to 386.6 (+64%). Starts at 2021 because earlier years "
                "aren't comparable: 134,195 solar sites in Great Britain had no local authority in 2018, against 1,158 in 2019, and the 2020 capacity figures "
                "drop below 2019 (Lewisham 5.49 to 3.94 MW) while the number of sites rises. 2025 is slightly low: 31,900 "
                "of 1.93 million UK solar sites not yet assigned to an authority. UK renewable share of generation 2025: 52.1% (DUKES 6.2). "
                "Benefits of local generation: Local Power Plan and its evidence annex, sections 4.2.1 and 5.2.1 to 5.2.3 (February 2026), "
                "which adds that losses can rise if power is exported across local networks. Grid congestion: National Energy System Operator, "
                "Outturn Balancing Costs 2025/26 (November 2026): GBP 2.0bn on thermal constraints in Great Britain, up 15%; about 75% of the "
                "cost linked to turning wind down went to other generators, typically gas, for replacement power."
            ),
        ),
        geography=GeographyLevel.BOROUGH_INHERITED,
        confidence=Confidence.HIGH,
        target_text="No local capacity target. Local Power Plan (February 2026): over 1,000 local and community energy projects supported by 2030. The 8 GW in the Great British Energy founding statement (July 2024) is not repeated in the plan.",
    )
    local_power.breakdown = {
        "title": "Renewable generation capacity in Lewisham (megawatts)",
        "unit": "MW",
        "note": "Capacity is the most a site can generate at full output. The waste figure is for the whole plant, though only around half of such waste counts as renewable.",
        "periods": ["2021", "2022", "2023", "2024", "2025"],
        "parts": [
            {"label": "Solar panels", "values": [6.77, 7.71, 8.86, 9.89, 10.98]},
            {"label": "Burning waste", "values": [35, 35, 35, 35, 35]},
        ],
    }

    # No numeric threshold: the 95% target would qualify, but the ring averages indicators that have
    # one, so adding this would shorten the bar set by recycling (32% short). The user's targets
    # sheet scores each dimension on its worst indicator, which is still recycling (this is 23% short).
    clean_power = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="energy_harvesting",
        indicator="% of Great Britain's electricity from clean sources",
        snapshot=Snapshot(value=73.3, unit="%", year="2025"),
        source=Source(
            name="DESNZ - Clean Power 2030 metrics: data tables (April 2026), Table 1; Energy Trends Table 6.1 (December 2026), generation by nation",
            url="https://www.gov.uk/government/statistics/clean-power-2030-metrics",
            accessed="2026-12-31",
            notes=(
                "Official measure of the Clean Power 2030 target: clean = nuclear and renewables, as a share of Great Britain's generation. Leaves "
                "out Northern Ireland, energy from waste, combined heat and power, and power released from storage. 2025: 171,907 of 234,436 GWh = 73.3%. "
                "Actual generation, not adjusted for weather, whereas the target is for a typical weather year. Fuel split: "
                "nuclear and fossil/other are from Table 1. Wind, solar and hydro (with a trace of tidal) are the England, Scotland and Wales "
                "sums in Energy Trends 6.1; bioenergy is what is left of Table 1's renewables, because 6.1's bioenergy includes the waste and "
                "combined heat and power that Table 1 leaves out. 'Gas and other fuels' = fossil fuels 26.42% + other (coke oven and blast furnace gas) "
                "0.25% in 2025; coal is included until the last station closed on 30 September 2024. "
                "Target: Clean Power 2030 Action Plan (December 2024), p.10 and p.25. "
                "Changes: 2022 exports were unusually high because of French nuclear outages (DUKES 2026, chapter 5; that gas plants ran more as a result is our inference); 2021 fell because 2020 had been unusually windy and wet (Energy Trends, March 2025) and nuclear output dropped; "
                "2025 nuclear output fell 12% with problems at several reactors, and net imports fell 11% because exports rose while gross imports were flat (Climate Change Committee, 2026 progress report, section on electricity supply). "
                "Offshore wind: same report, 'nearly on track for its 2030 ambitions of 43-50 GW of offshore wind, but delayed delivery is likely without further action'. "
                "Gas sets the wholesale price around 60% of the time: government response to that report (December 2026)."
            ),
        ),
        geography=GeographyLevel.GREAT_BRITAIN,
        confidence=Confidence.HIGH,
        target_text="Clean Power 2030 Action Plan: clean sources to produce at least 95% of Great Britain's generation in 2030, in a typical weather year.",
    )
    clean_power.breakdown = {
        "title": "How Great Britain's electricity is generated (% of the total)",
        "unit": "%",
        "note": "Everything except gas and other fuels counts as clean. Bioenergy means burning wood, other plant material and gas from landfill or sewage.",
        "periods": ["2020", "2021", "2022", "2023", "2024", "2025"],
        "total": {"label": "All clean sources", "values": [68.1, 62.3, 62.7, 68.3, 73.7, 73.3]},
        "parts": [
            {"label": "Wind", "color": "#7A9BE0", "values": [29.13, 25.04, 28.89, 33.50, 35.26, 35.64]},
            {"label": "Nuclear", "color": "#E09A2E", "values": [20.24, 18.75, 17.82, 17.18, 17.69, 15.29]},
            {"label": "Bioenergy", "color": "#3F8F5B", "values": [11.04, 11.51, 8.95, 9.07, 11.82, 11.66]},
            {"label": "Hydro", "color": "#2F66B5", "values": [2.76, 2.19, 1.90, 2.36, 2.49, 2.29]},
            {"label": "Solar", "color": "#E8542D", "values": [4.94, 4.81, 5.14, 6.17, 6.42, 8.44]},
            {"label": "Gas and other fuels (not clean)", "color": "#8A8A8A", "values": [31.89, 37.68, 37.28, 31.72, 26.33, 26.67]},
        ],
    }

    years = ["2015/16", "2016/17", "2017/18", "2018/19", "2019/20", "2020/21", "2021/22", "2022/23", "2023/24", "2024/25"]
    recycling = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="energy_harvesting",
        target=Target(
            text="Lewisham Reduction and Recycling Plan 2023-2026: 40% of household waste recycled by 2024/25.",
            source_body="Lewisham Council",
            has_official_target=True,
        ),
        indicator="Household recycling and composting rate",
        threshold=Threshold(value=40.0, unit="%", description="Lewisham Reduction and Recycling Plan target for 2024/25"),
        snapshot=Snapshot(value=27.2, unit="%", year="2024/25"),
        status=Status.OVERSHOOT,
        source=Source(
            name="Defra - Local authority collected waste management: annual results 2024/25 (March 2026), Tables 3 and 3a",
            url="https://www.gov.uk/government/statistics/local-authority-collected-waste-management-annual-results",
            accessed=ACCESSED,
            notes=(
                "Percentage of household waste sent for reuse, recycling or composting (ex NI192). Lewisham (E09000023) Table 3: "
                "2010/11 18.1%, 2011/12 17.2%, 2012/13 20.0%, 2013/14 17.7%, 2014/15 17.1%, then as charted. London and England "
                "from Table 3a. England 2024/25: 42.0%. It alone sets "
                "how far the energy harvesting bar extends (see the comment on clean power above)."
            ),
        ),
        geography=GeographyLevel.BOROUGH_INHERITED,
        confidence=Confidence.HIGH,
        trend=(
            [{"period": p, "value": v, "series": "Lewisham"} for p, v in zip(years,
                [18.0, 17.7, 21.8, 28.0, 26.6, 28.4, 27.2, 23.0, 26.8, 27.2])]
            + [{"period": p, "value": v, "series": "London"} for p, v in zip(years,
                [32.0, 33.0, 33.1, 33.4, 33.5, 33.0, 32.7, 32.7, 32.7, 32.6])]
            + [{"period": p, "value": v, "series": "England"} for p, v in zip(years,
                [43.0, 43.7, 43.2, 43.5, 43.8, 42.3, 42.5, 41.7, 42.3, 42.0])]
        ),
    )
    return [energy, clean_power, local_power, recycling]


def build_air_quality_regulation():
    """
    Air quality regulation - one concentration indicator split into NO2 / PM2.5 / PM10 sub-indicators (December 2026 revision). The separate 'residents above
    legal limits' indicator was folded into the concentration indicator at the user's request (one
    finding, one indicator). The concentration series runs on Defra's yearly PCM background maps,
    2015-2024, with 2025 added as a separate series: Defra replaced PCM with a new model,
    CMAQ-Urban, for the 2025 compliance assessment (published on GOV.UK, not the old
    uk-air.defra.gov.uk/data/pcm-data archive, which now points there for 2025+), so 2025 is not
    joined to the PCM line (spec 2.5, "mixing geographies or survey versions"). The 2025 ward/LA/
    region figures are self-computed (area-weighted mean of the 1x1km CMAQ-Urban background grid
    cells overlapping each boundary, Ladywell 7 cells / Lewisham 52 cells / London 1,725 cells, the
    same method as the PCM series), since Defra doesn't publish ward or London-region means
    directly - only each local authority's *maximum* background cell (Local_Authority_Statistics
    table), which is used below only as a sanity check (it must exceed the computed Lewisham mean,
    and did for all three pollutants).
    """
    conc = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="air_quality_regulation",
        indicator="Annual average air pollution concentration (µg/m³)",
        snapshot=Snapshot(value=13.3, unit="µg/m³", year="2025", date="nitrogen dioxide (NO2), background, CMAQ-Urban model"),
        source=Source(
            name="Defra - Air quality compliance assessment 2025: modelled data and reports (CMAQ-Urban); UK-AIR PCM background maps, 2015-2024",
            url="https://www.gov.uk/government/publications/air-quality-compliance-assessment-2025-modelled-data-and-reports",
            accessed="2026-12-28",
            notes=(
                "2015-2024 (Defra UK-AIR, Modelled background pollution data, PCM 1x1 km annual mean maps, uk-air.defra.gov.uk/data/pcm-data): "
                "area-weighted mean of the 1x1 km background cells overlapping the ONS 2022 Ladywell ward boundary (7 cells), "
                "from mapno2YYYY.csv, mappm25YYYYg.csv and mappm10YYYYg.csv. Ladywell NO2 2015-2024: 25.4, 26.3, 25.4, 24.0, 23.5, 21.0, 22.3, 21.4, 18.3, 18.5; "
                "PM2.5: 11.0, 12.4, 12.3, 12.5, 12.0, 10.1, 8.8, 9.4, 8.3, 9.0; PM10: 17.2, 18.5, 17.8, 18.6, 18.4, 16.6, 15.2, 17.1, 14.0, 14.4. "
                "2024 comparators (same PCM method): Lewisham NO2 17.5, PM2.5 9.0, PM10 14.2; London (ONS region) NO2 15.9, PM2.5 8.5, "
                "PM10 13.7. Background maps represent levels away from the immediate influence of busy roads. Defra: 'The models are "
                "continually updated and improved and so the methodology often changes each year... Users should be mindful of these "
                "year to year changes when comparing model outputs between years.' "
                "2025 (Defra, Air quality compliance assessment 2025: modelled data and reports, gov.uk, published 9 October 2026, from a "
                "new model, CMAQ-Urban - a different emissions/meteorology/chemistry model chain (NAEI/MEGAN emissions, WRF meteorology, "
                "CMAQ chemical transport regridded from 2km to the 1km UK grid), not a continuation of PCM, hence the separate series): "
                "NO2_OSGBgrid_2025.shp, PM2.5_OSGBgrid_2025.shp and PM10_OSGBgrid_2025.shp (1x1 km background grid, µg/m3, confirmed by the "
                "accompanying 'Air Pollution in the UK 2025' table workbooks' Model_Metadata sheet), area-weighted mean of the grid cells "
                "overlapping each boundary (ONS Dec 2022 Ladywell ward, ONS LAD May 2024 Lewisham, ONS Dec 2023 London region; all three "
                "gave 100% cell-overlap coverage of the boundary area, confirming no gaps). Ladywell 2025: NO2 13.3, PM2.5 8.6, PM10 14.9. "
                "Comparators (same CMAQ-Urban method): Lewisham NO2 13.0, PM2.5 8.6, PM10 14.9; London (ONS region) NO2 13.8, PM2.5 8.8, "
                "PM10 15.0. Sanity check against Defra's own published figures (Air Pollution in the UK 2025 table workbooks, "
                "Local_Authority_Statistics sheet, Table 8/9, 'Maximum Background Annual Mean 2025'): Lewisham's maximum single background "
                "cell is NO2 16.0, PM2.5 8.9, PM10 15.3, each above the computed Lewisham area-weighted mean as expected. The CMAQ-Urban "
                "NO2 figures are noticeably lower than the final PCM year (Ladywell 13.3 vs 18.5 in 2024) - this is consistent with it being "
                "a different model, not a one-year drop in pollution, so the two series must not be read as a continuous fall. "
                "Exceedance (moved from the former separate indicator; TfL/GLA LAEI 2022 Population Exposure statistics, November "
                "2025, data.london.gov.uk/dataset/london-atmospheric-emissions-inventory-laei-2022-2lg5g): in 2022, 0 of Lewisham's "
                "298,700 residents lived where NO2 exceeded the 40 µg/m³ legal limit; 272,900 (91.4%) lived above 20 µg/m³, the WHO's "
                "strictest interim target and the EU limit from 2030 (London 70.2%); every Londoner lived above the WHO 2021 guideline "
                "of 10. London: about 161,000 people above the NO2 legal limit in 2019, just over 1,000 in 2022. LAEI's 20m model gave "
                "a Ladywell area mean of 21.9 µg/m³ NO2 in 2022 (27.6 in 2019), including roadside cells, so it is not joined to either "
                "background series. WHO 2021 guidelines: NO2 10, PM2.5 5, PM10 15 (Ladywell PM10 was below 15 in 2023, 2024 and 2025). "
                "Each pollutant's threshold.value and status (used for the ecological-ceiling ring's overshoot bar and the page's "
                "severity label) is set from this WHO guideline, not the legal limit: NO2 13.3 vs 10 and PM2.5 8.6 vs 5 are Overshoot; "
                "PM10 14.9 vs 15 is Met. "
                "Health effects text: OHID/UKHSA, 'Air pollution: applying All Our Health' (gov.uk, February 2022): short-term exposure can cause coughing, wheezing, shortness of breath and exacerbation of asthma; long-term exposure can cause cardiovascular and respiratory disease and lung cancer; children, the elderly and people with existing cardiovascular or respiratory disease are more susceptible. ULEZ attribution: GLA LAEI 2022 Summary Note (May 2026), London-wide NO2 fall 2019-2022."
            ),
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.MEDIUM,
        target_text="UK legal annual limits: NO2 40 µg/m³, PM10 40 µg/m³, PM2.5 20 µg/m³ (10 µg/m³ by 2040). WHO 2021 guidelines: NO2 10, PM2.5 5, PM10 15.",
        trend=[
            {"period": "2015", "value": 25.4, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2016", "value": 26.3, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2017", "value": 25.4, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2018", "value": 24.0, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2019", "value": 23.5, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2020", "value": 21.0, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2021", "value": 22.3, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2022", "value": 21.4, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2023", "value": 18.3, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2024", "value": 18.5, "series": "Nitrogen dioxide (NO2)"},
            {"period": "2025", "value": 13.3, "series": "Nitrogen dioxide (NO2), CMAQ-Urban model"},
            {"period": "2015", "value": 17.2, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2016", "value": 18.5, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2017", "value": 17.8, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2018", "value": 18.6, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2019", "value": 18.4, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2020", "value": 16.6, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2021", "value": 15.2, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2022", "value": 17.1, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2023", "value": 14.0, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2024", "value": 14.4, "series": "All particles up to 10 microns (PM10)"},
            {"period": "2025", "value": 14.9, "series": "All particles up to 10 microns (PM10), CMAQ-Urban model"},
            {"period": "2015", "value": 11.0, "series": "Fine particles (PM2.5)"},
            {"period": "2016", "value": 12.4, "series": "Fine particles (PM2.5)"},
            {"period": "2017", "value": 12.3, "series": "Fine particles (PM2.5)"},
            {"period": "2018", "value": 12.5, "series": "Fine particles (PM2.5)"},
            {"period": "2019", "value": 12.0, "series": "Fine particles (PM2.5)"},
            {"period": "2020", "value": 10.1, "series": "Fine particles (PM2.5)"},
            {"period": "2021", "value": 8.8, "series": "Fine particles (PM2.5)"},
            {"period": "2022", "value": 9.4, "series": "Fine particles (PM2.5)"},
            {"period": "2023", "value": 8.3, "series": "Fine particles (PM2.5)"},
            {"period": "2024", "value": 9.0, "series": "Fine particles (PM2.5)"},
            {"period": "2025", "value": 8.6, "series": "Fine particles (PM2.5), CMAQ-Urban model"},
        ],
    )
    # One chart, three sub-indicators (grouped on the page by their bracketed suffix), so the
    # headline can name its pollutant (NO2). Tree canopy was removed from this dimension at the
    # user's request (it stays in carbon sequestration). The legend has no business naming a
    # modelling methodology on a page already split by pollutant, so the 2025 CMAQ-Urban point
    # isn't a second named `series` (no legend entry) - it just carries `break: True` so
    # renderTrendChart draws it as a disconnected point, not joined to the PCM line. The method
    # change itself is explained in source.notes and the "what this measures" text instead.
    #
    # Threshold/status (December 2026, at the user's request): each pollutant now carries a real
    # numeric threshold - the WHO 2021 guideline, not the much weaker UK legal limit - so the
    # ecological-ceiling ring draws a genuine data-driven overshoot bar instead of the fixed short
    # grey "descriptive_only" tick it drew before. WHO is used because the framework's ecological
    # ceiling is meant to be the safe/health-based boundary, not a compliance limit Ladywell is
    # nowhere near; status is set per pollutant by direct comparison, so PM10 (14.9 vs 15) comes
    # out Met while NO2 and PM2.5 come out Overshoot - the chart's blended wedge and the page's
    # severity label both average across all three, same as every other multi-indicator dimension.
    who_guideline = Target(
        text="UK legal annual limits: NO2 40 µg/m³, PM10 40 µg/m³, PM2.5 20 µg/m³ (10 µg/m³ by 2040). WHO 2021 guidelines, used here as the ecological ceiling: NO2 10, PM2.5 5, PM10 15 µg/m³.",
        source_body="World Health Organization - WHO global air quality guidelines (2021)",
        has_official_target=True,
    )
    parts = []
    for label, pcm_series, cmaq_series, value, who_value, status in [
        ("Nitrogen dioxide, NO2", "Nitrogen dioxide (NO2)", "Nitrogen dioxide (NO2), CMAQ-Urban model", 13.3, 10.0, Status.OVERSHOOT),
        ("Fine particles, PM2.5", "Fine particles (PM2.5)", "Fine particles (PM2.5), CMAQ-Urban model", 8.6, 5.0, Status.OVERSHOOT),
        ("All particles up to 10 microns, PM10", "All particles up to 10 microns (PM10)", "All particles up to 10 microns (PM10), CMAQ-Urban model", 14.9, 15.0, Status.MET),
    ]:
        parts.append(replace(
            conc,
            indicator=f"Annual average air pollution, micrograms per cubic metre ({label})",
            target=who_guideline,
            threshold=Threshold(value=who_value, unit="µg/m³", description=f"World Health Organization 2021 guideline for annual mean {label.split(', ')[0].lower()}"),
            snapshot=Snapshot(value=value, unit="µg/m³", year="2025", date="background, away from the busiest roads, CMAQ-Urban model"),
            status=status,
            trend=[
                {"period": t["period"], "value": t["value"], "break": True}
                if t["series"] == cmaq_series else
                {"period": t["period"], "value": t["value"]}
                for t in conc.trend if t["series"] in (pcm_series, cmaq_series)
            ],
        ))
    return parts


def build_temperature_regulation():
    yrs = range(2015, 2025)
    ghg = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="temperature_regulation",
        indicator="Territorial greenhouse gas emissions per resident (tonnes CO2e)",
        snapshot=Snapshot(value=2.1, unit="tonnes", year="2024"),
        source=Source(
            name="DESNZ - UK local authority and regional greenhouse gas emissions statistics, 2005 to 2024 (June 2026), Table 1.1",
            url="https://www.gov.uk/government/statistics/uk-local-authority-and-regional-greenhouse-gas-emissions-statistics-2005-to-2024",
            accessed=ACCESSED,
            notes=(
                "Territorial emissions, with electricity attributed to where it is used and waste (including landfill) to where the waste "
                "arises rather than where it is managed; not emissions embodied in goods. DESNZ says 2005-2009 landfill emissions are "
                "under-allocated for some areas, so the fall since 2005 may be larger than shown. Lewisham 2024: 637.4 kt CO2e, 2.12 t per resident; 2005: 1,382.7 kt "
                "(-54%); 2015: 1,107.9 kt (-42%). 2024 by sector: domestic 286.6 kt (45%), transport 179.4 kt (28%), commercial "
                "87.3, public sector 26.5, industry 30.0, waste 25.3 (191.5 in 2015). London Total 3.01 t, England Total 4.67 t per "
                "resident. Borough is the smallest geography published."
            ),
        ),
        geography=GeographyLevel.BOROUGH_INHERITED,
        confidence=Confidence.HIGH,
        target_text="Net zero: Lewisham's Climate Emergency Action Plan (approved 2020; 2024 edition) aims for a net zero borough by 2030; the Mayor's target for London is 2030 (he said on 21 May 2026 that London is not on course); the Climate Change Act 2008 sets UK net zero by 2050.",
        trend=(
            [{"period": str(y), "value": v, "series": "Lewisham"} for y, v in zip(yrs,
                [3.75, 3.80, 3.49, 3.15, 3.10, 2.58, 2.55, 2.32, 2.17, 2.12])]
            + [{"period": str(y), "value": v, "series": "London"} for y, v in zip(yrs,
                [4.73, 4.39, 4.16, 4.05, 3.83, 3.46, 3.72, 3.40, 3.14, 3.01])]
            + [{"period": str(y), "value": v, "series": "England"} for y, v in zip(yrs,
                [6.90, 6.43, 6.23, 6.11, 5.84, 5.32, 5.52, 5.13, 4.81, 4.67])]
        ),
    )

    # Real targets exist (net zero), and the borough is still emitting, so the status is
    # overshoot. threshold.value stays empty: a deviation from zero can't be graded.
    ghg.status = Status.OVERSHOOT
    ghg.target.source_body = "Lewisham Council; Mayor of London; UK Climate Change Act 2008"
    ghg.target.has_official_target = True
    ghg.threshold.description = "Net zero by 2030 (Lewisham and London aims) and by 2050 (UK law)"

    # Parts of the per-resident total above, from the same Table 1.1 rows.
    ghg.breakdown = {
        "title": "Where Lewisham's emissions come from (tonnes per resident)",
        "unit": "tonnes",
        "note": "Farming and land use, under 1% of the total, are left out.",
        "periods": [str(y) for y in yrs],
        "parts": [
            {"label": "Homes", "values": [1.42, 1.33, 1.24, 1.21, 1.15, 1.15, 1.19, 1.03, 0.94, 0.95]},
            {"label": "Transport", "values": [0.9, 0.93, 0.93, 0.91, 0.87, 0.74, 0.72, 0.67, 0.62, 0.6]},
            {"label": "Businesses and industry", "values": [0.58, 0.49, 0.46, 0.49, 0.46, 0.41, 0.47, 0.45, 0.43, 0.39]},
            {"label": "Public buildings", "values": [0.2, 0.17, 0.14, 0.12, 0.11, 0.09, 0.1, 0.1, 0.09, 0.09]},
            {"label": "Waste", "values": [0.65, 0.87, 0.71, 0.41, 0.49, 0.18, 0.06, 0.06, 0.08, 0.08]},
        ],
    }

    ehvi = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="temperature_regulation",
        indicator="Neighbourhoods in the most heat-vulnerable fifth of England",
        snapshot=Snapshot(value="3 of 7", unit="", year="2026"),
        source=Source(
            name="OCSI - Extreme Heat Vulnerability Index (August 2026), LSOA scores and ranks",
            url="https://ocsi.uk/2026/08/28/mapping-vulnerability-to-extreme-heat-a-new-neighbourhood-level-index-for-england/",
            accessed="2026-12-29",
            notes=(
                "Extreme Heat Vulnerability Index (EHVI). Headline: 3 of Ladywell's 7 LSOAs rank in the most vulnerable fifth of England's 33,755 "
                "(rank 6,751 or lower); the other 4 are in the middle fifth (13,503-20,253). Same count for Lewisham: 111 of 175 LSOAs (63.4%); "
                "London 55.7% of 4,994. Domain ranks, same fifths: all 7 are in the most vulnerable fifth for outdoor environment (London 81.9%, "
                "Lewisham 99.4%); the housing domain is in the most vulnerable fifth for exactly the 3 headline LSOAs (ranks 1,907, 3,910, 4,383) and "
                "none of the other 4; 6 of 7 are in the least vulnerable fifth for access to cool spaces (011C is in the middle fifth). "
                "The rank averages below are kept for reference and no longer shown on the page. Unweighted mean of the EHVI score (continuous, higher = more vulnerable) across Ladywell's 7 LSOAs (E01003273/74/75/76/78/79/91), "
                "relocated within the full ranked list of all 33,755 English LSOA scores to give a single 'Ladywell area' rank. Per the index's own "
                "methodology report (p.21): 'For the final Index rank, 1 represents the LSOA with the highest Extreme Heat Vulnerability, with "
                "progressively larger rank values representing lower relative levels of vulnerability' - i.e. a LOWER rank number is MORE vulnerable "
                "(confirmed directly from the downloaded scores/ranks workbook, cross-checked against the methodology PDF; an earlier automated "
                "summary of the source's own web page had this backwards). Ladywell's 7 LSOAs individually: E01003291 (Lewisham 041D) rank 4,100 "
                "(score 173.53, most vulnerable of the 7), E01003275 (014C) 5,269 (161.59), E01003278 (011C) 6,217 (154.08), E01003276 (014D) "
                "13,915 (111.38), E01003274 (014B) 14,784 (107.61), E01003273 (011A) 15,634 (104.17), E01003279 (011D) 19,274 (90.22, least "
                "vulnerable of the 7). Ladywell mean score 128.94 -> implied rank 10,196 of 33,755 (30.2% from the most-vulnerable end). Comparators, "
                "same method: Lewisham (175 LSOAs) mean score 165.28 -> implied rank 4,895 (14.5%); London (4,994 LSOAs) mean score 161.70 -> "
                "implied rank 5,257 (15.6%); England mean score 108.46 -> implied rank 14,572 (43.2%). So Ladywell is more vulnerable than the "
                "England average but less vulnerable than its own borough or region. The Index combines five equally-weighted domains (exponentially transformed "
                "domain ranks, summed): low ability to respond/prepare (income deprivation, private/social renting, English proficiency, "
                "healthcare connectivity), access to cool spaces (green/blue space), enhanced physical risk (residents 75+, under-5s, limiting "
                "disability/long-term condition), outdoor environment (tree cover, air quality, projected days over 28C), and housing (EPC rating, "
                "overcrowding, lack of private outdoor space). First release (August 2026), built from indicators of varying vintage (mostly "
                "2021-2025), so there is no earlier edition to trend against. A map of Ladywell's 7 LSOAs, coloured by EHVI score, is built by "
                "data/pipeline/build_heat_vulnerability_map.py from this same workbook plus ONS LSOA (Dec 2021) boundaries, written to "
                "site/data/ladywell_heat_vulnerability_map.json."
            ),
        ),
        geography=GeographyLevel.LSOA_AGGREGATED,
        confidence=Confidence.MEDIUM,
        target_text="No target for the index, which ranks neighbourhoods against each other. The Climate Change Committee (A Well-Adapted UK, 2026) proposed that by 2050 the most vulnerable people should be protected from overheating and most UK homes should not overheat, and that heat deaths should be no higher than today; these are proposals, not government targets.",
    )
    return [ghg, ehvi]


def build_wellbeing():
    access = create_targeted_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="wellbeing",
        target=Target(
            text="Environmental Improvement Plan 2025: everyone in England should have access to green or blue space within a 15-minute walk from home.",
            source_body="Defra - Environmental Improvement Plan 2025",
            has_official_target=True,
        ),
        indicator="% of households within a 15-minute walk of green or blue space",
        threshold=Threshold(value=100.0, unit="%", description="Everyone within a 15-minute walk (EIP 2025 commitment)"),
        snapshot=Snapshot(value=99.8, unit="%", year="2026", date="published 4 March 2026"),
        status=Status.MET,
        source=Source(
            name="Defra - Access to green and blue space in England (official statistics in development, March 2026)",
            url="https://www.gov.uk/government/statistics/access-to-green-and-blue-space-in-england",
            accessed=ACCESSED,
            notes=(
                "Output Area table, worksheet 1 (green and blue space, 15-minute commitment): households (residential addresses, "
                "UPRNs) within walking-network distance of a qualifying space, summed over the Output Areas in Ladywell's 7 LSOAs: "
                "5,276 of 5,288 = 99.8%. Lewisham 63.4% (137,698 households), London 73.2%, England 80.1%. Green space only: "
                "Ladywell 93.9%, Lewisham 57.5%. Blue space only: Ladywell 94.1%, Lewisham 25.3%. Doorstep standard (small space "
                "very close to home): Ladywell 25.2%, Lewisham 17.8%. First edition, so no time series yet."
            ),
        ),
        geography=GeographyLevel.LSOA_AGGREGATED,
        confidence=Confidence.HIGH,
    )
    return [access]


PLANT_COVER_NOTE = (
    "Plant cover: median vegetation index (NDVI, from red and near-infrared light) of four clear Sentinel-2 images in 10 m squares: 25 May, "
    "24 June, 29 July and 13 August 2026. 'Well covered' is 0.5 or more, 'partly covered' 0.3 to 0.5, 'little or no cover' under 0.3. "
    "Check against City Hall's 2022 green cover map across Lewisham: squares in the three bands average 76%, 33% and 6% green, the two maps agree on "
    "whether a square is at least half green 84% of the time, and the satellite share for the whole ward (46.3%) matches City Hall's 46.6%. "
    "Grass browned in late summer, so single dates vary: 72%, 76%, 58% and 53% of steeper ground alone. Computed by data/pipeline/build_area_maps.py. "
    "Summer cover only: winter cover is lower where plants die back. "
)


def build_erosion_protection():
    open_ground = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="erosion_protection",
        indicator="% of slopes and riverside land well covered by plants",
        snapshot=Snapshot(value=71, unit="%", year="2026", date="satellite images from May to August 2026"),
        source=Source(
            name="Our calculation from Copernicus Sentinel-2 satellite images (May to August 2026), the Environment Agency's laser-scanned height map (2022 edition) and Ordnance Survey's OS Open Rivers",
            url="https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-data/sentinel-2",
            accessed="2026-12-29",
            notes=(
                "One measure since December 2026 (user request), replacing separate slope and riverside indicators. Counts 10 m squares that are 7 degrees or steeper "
                "(about 1 in 8), or within 20 m of the Ravensbourne's centre line, or both; squares that are both count once. Ladywell: 2,482 squares (12.1% of the ward): "
                "71.2% well covered, 20.6% partly, 8.1% little or none. Lewisham: 26,899 squares (8.1%): 66.3%, 22.1%, 11.5%. By place: Hilly Fields 100% (326 squares), "
                "Ladywell Fields 98% (415), streets, gardens and smaller green spaces 59% (1,730). Parts: steeper ground 68.0% in Ladywell (1,906 squares) and 67.5% in "
                "Lewisham (23,942); riverside 81.4% (662) and 58.9% (3,405); both at once, 86 squares in Ladywell. So the lead over Lewisham comes from the riverside, not the slopes. Sensitivity: 78% (Lewisham 73%) at a cut-off of 0.45, 63% (59%) at 0.55. "
                "Slope from the LIDAR Composite Digital Terrain Model 2022, https://environment.data.gov.uk/survey (2 m, averaged to 10 m squares, buildings and trees removed); includes railway "
                "cuttings and embankments. The riverside strip includes the water itself where it is wide. Squares without plants are mostly built over, so this is a "
                "measure of protection, not of soil being lost; no erosion rate is published for Ladywell. "
                "What healthy soil does: Environment Agency, The state of the environment: soil (2019), https://www.gov.uk/government/publications/state-of-the-environment. " + PLANT_COVER_NOTE
            ),
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.MEDIUM,
    )
    brownfield = create_descriptive_dimension(
        ward=WARD, ward_code=WARD_CODE, lens=ECO,
        dimension_name="erosion_protection",
        indicator="Previously built-on land listed for new homes (hectares)",
        snapshot=Snapshot(value=1.5, unit="hectares", year="2025", date="latest entries dated December 2025"),
        source=Source(
            name="Lewisham Council's brownfield land register, via the government's Planning Data platform",
            url="https://www.planning.data.gov.uk/dataset/brownfield-land",
            accessed="2026-12-29",
            notes=(
                "The council's own register file, as collected by planning.data.gov.uk, entries with no end date whose point falls in the ONS ward boundary: 7 sites, 1.53 ha of "
                "204.7 ha (0.75%), up to 195 net homes, 102 of them at PLACE/Ladywell. 2 are marked as approved; 3 permissions have lapsed and 2 sites are Local Plan allocations. "
                "Lewisham: 167 sites, 116.6 ha of 3,518 ha (3.3%); 4 have no area given. The platform's combined file is not used: it still shows completed sites as current "
                "(such as 93-99 Ladywell Road and 70-70a Loampit Hill). The register covers sites of at least 0.25 ha or able to take at least five homes, judged suitable for "
                "housing, so it is not a list of all brownfield land, and it does not say which sites are polluted. No time series: past editions are only partly kept. "
                "Soil sealing, industrial contamination: Environment Agency, The state of the environment: soil (2019). Local Plan (adopted July 2025), paragraph 3.26 and "
                "Policy SD11 (ground conditions). Contaminated land is not mentioned on the page, because the register is empty (user request, December 2026): the council's land quality searches page (https://lewisham.gov.uk/myservices/environment/contaminated-land/land-quality-searches) says its "
                "contaminated land register has no entries; read in a browser on 29 December 2026, as the site blocks automated access. The register records formal action under Part 2A of the Environmental Protection Act 1990, such as remediation notices and special site designations, so land with lesser or uninvestigated pollution would not appear."
            ),
        ),
        geography=GeographyLevel.WARD,
        confidence=Confidence.MEDIUM,
    )
    return [open_ground, brownfield]
