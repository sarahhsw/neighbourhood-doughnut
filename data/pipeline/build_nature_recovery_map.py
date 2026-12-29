"""
Builds the biodiversity map for Ladywell: land the London Local Nature Recovery Strategy (LNRS)
treats as already important for nature (APIB) and land that could become so (ACB).

How the two are told apart: the open APIB file leaves out Local Wildlife Sites for licensing
reasons, so on its own it shows nothing in Ladywell. But GiGL made the ACB layer by merging all
the 'potential measure' areas and cutting out the APIBs (see LNRS_Metadata_Open.pdf in the
download). The metadata doesn't say which APIB version was cut out, but the gaps in the ACB layer are
much larger than the open APIB file explains, so we infer it was the full one, with Local Wildlife
Sites. A potential measure area missing from the ACB layer is therefore treated as an APIB. This script uses:
    already important = open APIB layer + (potential measures - ACB layer)
    could become      = ACB layer
It can't show an APIB that has no potential measure and isn't in the open file. River measures are
skipped in the subtraction: they are drawn wider than the matching ACB line, so the difference is
only a drawing margin.

Needs: pip install geopandas pyogrio shapely requests
Run from the repo root:  python3 data/pipeline/build_nature_recovery_map.py
"""
import io
import json
import tempfile
import warnings
import zipfile
from pathlib import Path

import geopandas as gpd
import requests
from shapely.geometry import box

warnings.filterwarnings("ignore")

WARD = "E05013725"
LNRS_ZIP = "https://data.london.gov.uk/download/20gj6/2v9/OGL_LNRS_SentToDefra_Apr2026.zip"
GREENSPACE_ZIP = ("https://api.os.uk/downloads/v1/products/OpenGreenspace/downloads"
                  "?area=TQ&format=ESRI%C2%AE+Shapefile&redirect")
WARDS_URL = ("https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/"
             "WD_MAY_2025_UK_BGC_V2/FeatureServer/0/query")
RIVERS_URL = "https://services.arcgis.com/qHLhLQrcvEnxjtPr/arcgis/rest/services/OS_OpenRivers/FeatureServer/0/query"
OUT = Path(__file__).parent.parent.parent / "site" / "data" / "ladywell_nature_recovery_map.json"

SIZE, MARGIN = 400, 350      # svg units; metres shown around the ward
MIN_HA = 0.02                # smaller pieces are slivers left by the overlay
MIN_HABITAT_SHARE = 0.05     # a habitat priority must cover this much of an area to be listed for it

# Places without a name in OS Open Greenspace, called after the nearest street
# (OpenStreetMap contributors): BNG point -> label
STREET_NAMES = {
    (538273, 175040): "Land near Courthill Road",
    (537286, 174644): "River corridor near Chudleigh Road",
    (537296, 175051): "Land near Eastern Road",
    (537134, 175127): "Land near Adelaide Avenue",
    (536868, 175160): "Land near St Margaret's Square",
    (537519, 174718): "Green space at Slagrove Place",
    (537839, 175052): "Land near Church Grove",
}


# Sites of Importance for Nature Conservation (local wildlife sites) in the ward, from Schedule 8 of
# the Lewisham Local Plan (adopted July 2025). GiGL's boundary data for these sites is licensed, so
# only the council's published names and grades are used, matched by name to the areas on the map.
LOCAL_PLAN_SITES = {
    "Brockley Cemetery and Ladywell Cemetery": "wildlife site of borough importance, the middle of three grades.",
    "Ladywell Fields": "the river here and St Mary's Churchyard are wildlife sites of borough importance, the middle of three grades.",
    "Hilly Fields Park": "wildlife site of local importance, the lowest of three grades.",
}


def fetch_zip(url, folder):
    r = requests.get(url, timeout=100)
    r.raise_for_status()
    zipfile.ZipFile(io.BytesIO(r.content)).extractall(folder)


def fetch_geojson(url, **params):
    r = requests.get(url, params={"outFields": "*", "outSR": "27700", "f": "geojson", **params}, timeout=60)
    r.raise_for_status()
    return gpd.GeoDataFrame.from_features(r.json()["features"], crs=27700)


def polygons(geom):
    return [g for g in getattr(geom, "geoms", [geom]) if g.geom_type == "Polygon" and not g.is_empty]


def main():
    wards = fetch_geojson(WARDS_URL, where="LAD25CD='E09000023'")
    ward = wards[wards.WD25CD == WARD].union_all()
    x0, y0, x1, y1 = ward.buffer(MARGIN).bounds
    side = max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    frame = box(cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)
    fx0, _, _, fy1 = frame.bounds
    k = SIZE / side

    def path(geom, closed=True):
        geom = geom.simplify(1.5)
        out = []
        for g in getattr(geom, "geoms", [geom]):
            for ring in ([g.exterior, *g.interiors] if g.geom_type == "Polygon" else [g]):
                out.append("M" + "L".join(f"{(x - fx0) * k:.1f},{(fy1 - y) * k:.1f}" for x, y, *_ in ring.coords)
                           + ("Z" if closed else ""))
        return "".join(out)

    with tempfile.TemporaryDirectory() as tmp:
        fetch_zip(LNRS_ZIP, tmp)
        fetch_zip(GREENSPACE_ZIP, tmp)

        def layer(pattern):
            d = gpd.read_file(next(Path(tmp).rglob(pattern)), bbox=frame.bounds)
            d["geometry"] = d.make_valid()
            return d
        apib, acb, measures = layer("APIB_Open.shp"), layer("ACB_Open.shp"), layer("Measures_Open.shp")
        green = layer("*GreenspaceSite.shp")

    acb_all = acb.union_all()
    land_measures = measures[measures.Priority != "Rivers and Streams"].union_all()
    # -1 m then +1 m removes hairline differences between the layers' edges
    inferred = land_measures.difference(acb_all.buffer(0.2)).buffer(-1).buffer(1)
    important = inferred.union(apib.union_all())

    name_col = "distName1"
    named = green[green[name_col].notna()]

    def label(poly):
        hits = named[named.intersects(poly)].copy()
        hits["a"] = hits.intersection(poly).area
        # list every named place that fills a real part of the polygon, largest first
        hits = hits[hits.a > 0.2 * poly.area].sort_values("a", ascending=False)
        if len(hits):
            return " and ".join(dict.fromkeys(hits[name_col]))
        near = {n: poly.distance(gpd.points_from_xy([x], [y])[0]) for (x, y), n in STREET_NAMES.items()}
        best = min(near, key=near.get)
        return best if near[best] < 45 else None

    def habitats(poly):
        # the strategy's habitat priorities for this area; largest share first, the generic parks one last in a tie
        share = (measures.intersection(poly).area / poly.area).groupby(measures.Priority).sum()
        share = share[share > MIN_HABITAT_SHARE].round(1)
        return sorted(share.index, key=lambda h: (-share[h], h == "Parks and Open Spaces", h))

    areas, totals = [], {}
    for kind, geom in (("important", important), ("could", acb_all)):
        totals[kind] = round(geom.intersection(ward).area / 1e4, 1)
        for inside, part in ((False, geom.intersection(frame).difference(ward)), (True, geom.intersection(ward))):
            for p in polygons(part):
                if p.area / 1e4 < MIN_HA:
                    continue
                if inside:
                    name = label(p)
                    if not name:
                        raise RuntimeError(f"No name for a {kind} area at {p.centroid}")
                    print(f"{kind:10} {p.area / 1e4:6.2f} ha  {name}")
                    area = {"kind": kind, "inside": True, "name": name, "habitats": habitats(p), "path": path(p)}
                    if kind == "important" and name in LOCAL_PLAN_SITES:
                        area["localPlan"] = LOCAL_PLAN_SITES[name]
                    areas.append(area)
                else:
                    areas.append({"kind": kind, "inside": False, "path": path(p)})

    fb = frame.bounds
    rivers = fetch_geojson(RIVERS_URL, where="1=1", geometry=",".join(map(str, fb)),
                           geometryType="esriGeometryEnvelope", inSR="27700", spatialRel="esriSpatialRelIntersects")
    river = rivers[rivers.name1.fillna("").str.strip() == "Ravensbourne River"].union_all().intersection(frame)

    OUT.write_text(json.dumps({
        "source": "London Local Nature Recovery Strategy open data (GiGL / Greater London Authority, April 2026), OGL v3; "
                  "names from OS Open Greenspace and OpenStreetMap contributors; wildlife site grades from the Lewisham Local Plan, Schedule 8 (July 2025)",
        "viewBox": f"0 0 {SIZE} {SIZE}",
        "wardHectares": totals,
        "wardPath": path(ward),
        "riverPath": path(river, closed=False),
        "areas": areas,
    }, indent=1))
    print(totals, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
