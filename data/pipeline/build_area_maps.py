"""
Builds the maps drawn by renderAreaMap() in site/js/app.js, one JSON file each in site/data/maps/:

    trees.json      tree crowns (Forest Research trees outside woodland v2 + National Forest Inventory 2025)
    air.json        nitrogen dioxide in 20 m squares (London Atmospheric Emissions Inventory 2022); same for
                    air_pm25.json and air_pm10.json, the other two choices on that map
    doorstep.json   % of homes with a green space of 0.5 ha within a 200 m walk (Defra, March 2026), by Output Area
    fuel.json       % of households in fuel poverty (DESNZ, 2024 data), by LSOA, whole borough
    flood.json      flood risk from rivers and surface water, High/Medium/Low (Environment Agency, late 2026)
    erosion.json    plant cover on ground steeper than 7 degrees or within 20 m of the Ravensbourne
                    (Environment Agency LiDAR 2022, Sentinel-2 summer 2026)
    brownfield.json sites on the council's brownfield land register (planning.data.gov.uk)
    digital.json    Digital Exclusion Risk Index v1.5 score (GMCA), by 2011 LSOA, whole borough

The flood maker also prints the share of properties at risk that the Water provisioning page's headline uses; erosion
prints the shares that the Erosion Protection page uses.

Each map's `source` credit is shown on site/credits.html, not under the map: update that page when a source changes.
All sources are under the Open Government Licence, except the Sentinel-2 images (free, full and open Copernicus licence). City Hall's own tree canopy and green cover shapes
(Datastore 2w4m3 and e56n0) are "All Rights Reserved", so they are not used here.

Tree cover here (about 18% of the ward) is lower than City Hall's 25%, which is the page's headline:
different surveys, dates and methods. The page says so.

Needs: pip install geopandas shapely requests openpyxl numpy pandas pillow rasterio
Run from the repo root:  python3 data/pipeline/build_area_maps.py [map ...]
Downloads are kept in the folder named by MAP_CACHE (default: a temporary folder).
"""
import csv
import io
import json
import os
import subprocess
import sys
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import geopandas as gpd
import numpy as np
import openpyxl
import pandas as pd
import requests
from PIL import Image, ImageFilter
from shapely.geometry import box

sys.path.insert(0, str(Path(__file__).parent))
from build_heat_vulnerability_map import EHVI_XLSX_URL, LADYWELL_LSOAS  # noqa: E402
from build_nature_recovery_map import GREENSPACE_ZIP, RIVERS_URL, WARD, WARDS_URL, fetch_geojson, fetch_zip  # noqa: E402

ROOT = Path(__file__).parent.parent.parent
OUT = ROOT / "site" / "data" / "maps"
CACHE = Path(os.environ.get("MAP_CACHE") or tempfile.mkdtemp())
SIZE = 400
ONS = "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/"
LSOA21 = ONS + "LSOA_2021_EW_BSC_V4_RUC/FeatureServer/0/query"
OA21 = ONS + "OA_2021_EW_BGC_V2_RUC/FeatureServer/0/query"
OA11 = ONS + "OA_DEC_2011_BGC_EW_joined/FeatureServer/0/query"
OA11_LOOKUP = ONS + "OA11_LSOA11_MSOA11_LAD11_EW_LUv2_b3fe7c68f4b2420185eaff6284d4c125/FeatureServer/0/query"
ROADS = "https://services.arcgis.com/qHLhLQrcvEnxjtPr/arcgis/rest/services/OS_OpenRoads/FeatureServer/1/query"
NFI = ("https://services2.arcgis.com/mHXjwgl3OARRqqD4/arcgis/rest/services/"
       "National_Forest_Inventory_England_2025/FeatureServer/0/query")
TOW = "https://environment.data.gov.uk/spatialdata/national-trees-outside-woodland-map-v2/wfs"
TOW_LAYER = "dataset-bcf02d42-7467-44f2-aa23-43819c9a3526:FR_TOW_V2_London"
LAEI_ZIP = "https://data.london.gov.uk/download/2lg5g/d44/LAEI2022-Concentrations-Data-ASCII.zip"
GREEN_ODS = "https://assets.publishing.service.gov.uk/media/69a184aef534e7e99adaeab4/Access_to_green_and_blue_space_England_data_table.ods"
FUEL_XLSX = "https://assets.publishing.service.gov.uk/media/6a02febf81a251700a20b42a/fuel-poverty-sub-regional-2026-2024-data-tables.xlsx"
DERI = "https://raw.githubusercontent.com/GreaterManchesterODA/Digital-Exclusion-Risk-Index/main/Version%201.5/"
DERI_SCORES = "LSOA calculations and scores (Great Britain level)_v1.5.csv"
DERI_DATA = "DERI dataset_v1.5.csv"


def cached(name, url):
    path = CACHE / name
    if not path.exists():
        r = requests.get(url, timeout=120)
        r.raise_for_status()
        path.write_bytes(r.content)
    return path


def in_box(url, geom, **extra):
    """Every feature of an ArcGIS layer that touches geom's bounding box, page by page."""
    pages = []
    while True:
        page = fetch_geojson(url, where="1=1", geometry=",".join(map(str, geom.bounds)), inSR="27700",
                             geometryType="esriGeometryEnvelope", spatialRel="esriSpatialRelIntersects",
                             resultOffset=sum(map(len, pages)), resultRecordCount=1000, **extra)
        pages.append(page)
        if len(page) < 1000:
            break
    out = gpd.pd.concat(pages) if len(pages) > 1 else pages[0]
    out["geometry"] = out.make_valid()
    return out


class Frame:
    """A square window on the British National Grid, drawn as a 400 x 400 SVG."""

    def __init__(self, geom, margin):
        x0, y0, x1, y1 = geom.bounds
        side = max(x1 - x0, y1 - y0) + 2 * margin
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        self.box = box(cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)
        self.x0, self.y1, self.k = cx - side / 2, cy + side / 2, SIZE / side

    def path(self, geom, tolerance=1.5, digits=1):
        out = []
        for g in getattr(geom.simplify(tolerance), "geoms", [geom.simplify(tolerance)]):
            if g.is_empty or g.geom_type not in ("Polygon", "LineString"):
                continue
            for ring in ([g.exterior, *g.interiors] if g.geom_type == "Polygon" else [g]):
                pts = [f"{(x - self.x0) * self.k:.{digits}f},{(self.y1 - y) * self.k:.{digits}f}" for x, y, *_ in ring.coords]
                out.append("M" + "L".join(pts) + ("Z" if g.geom_type == "Polygon" else ""))
        return "".join(out)


def river(frame):
    r = in_box(RIVERS_URL, frame.box)
    return frame.path(r[r.name1.fillna("").str.strip() == "Ravensbourne River"].union_all().intersection(frame.box), 3)


def save(name, data):
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{name}.json"
    path.write_text(json.dumps({"viewBox": f"0 0 {SIZE} {SIZE}", **data}, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"{name}: {len(data['areas'])} areas, {path.stat().st_size // 1024} KB")


def band(value, limits):
    """Index of the first limit the value is below; the last band is open-ended."""
    return next((i for i, top in enumerate(limits) if value < top), len(limits))


BOUNDARY_CREDIT = (". Boundaries: Office for National Statistics licensed under the Open Government Licence v3.0. "
                   "Contains Ordnance Survey data © Crown copyright and database right 2026.")


def pct(x):
    return f"{x:.0f}%"


def lsoa_names():
    """LSOA code -> the House of Commons Library name of the wider area it sits in."""
    ws = openpyxl.load_workbook(cached("ehvi.xlsx", EHVI_XLSX_URL), read_only=True, data_only=True)["Data"]
    rows = ws.iter_rows(values_only=True)
    head = next(rows)
    code, name = head.index("LSOA Code"), head.index("MSOA Name")
    return {r[code]: r[name] for r in rows}


# ---------------------------------------------------------------- maps

PLACES = {
    "Brockley and Ladywell Cemeteries": ["Brockley Cemetery", "Ladywell Cemetery"],
    "Hilly Fields": ["Hilly Fields Park"], "Ladywell Fields": ["Ladywell Fields"], "Lewisham Park": ["Lewisham Park"],
}


def trees(ward):
    f = Frame(ward, 60)
    target = CACHE / "tow.json"
    if not target.exists():
        b = ",".join(map(str, ward.buffer(50).bounds))
        r = requests.get(TOW, timeout=60, params={
            "service": "WFS", "version": "2.0.0", "request": "GetFeature", "typeNames": TOW_LAYER,
            "bbox": b + ",EPSG:27700", "srsName": "EPSG:27700", "outputFormat": "application/json"})
        r.raise_for_status()
        target.write_bytes(r.content)
    t = gpd.read_file(target).set_crs(27700, allow_override=True)
    t["geometry"] = t.make_valid()
    t = t[t.intersects(ward)]
    woods = in_box(NFI, ward)
    woods = woods[woods.CATEGORY == "Woodland"].union_all().intersection(ward)
    lone = t[t.woodland_type == "Lone Tree"].union_all().intersection(ward).difference(woods)
    groups = t[t.woodland_type != "Lone Tree"].union_all().intersection(ward).difference(woods).difference(lone)
    cover = woods.union(lone).union(groups)

    fetch_zip(GREENSPACE_ZIP, CACHE / "greenspace")
    g = gpd.read_file(next((CACHE / "greenspace").rglob("*GreenspaceSite.shp")), bbox=ward.bounds)
    zones, rest = [], ward
    for name, sites in PLACES.items():
        z = g[g.distName1.isin(sites)].make_valid().union_all().buffer(8).buffer(-8).intersection(ward)
        zones.append((name, z))
        rest = rest.difference(z)
    zones.append(("Everywhere else: streets, gardens and smaller green spaces", rest))
    for name, z in zones:
        print(f"  {name}: {100 * cover.intersection(z).area / z.area:.1f}% of {z.area / 1e4:.1f} ha")
    print(f"  ward: {100 * cover.area / ward.area:.1f}%; crowns {len(t)}; lidar years {t.lidar_year.value_counts().to_dict()}")
    save("trees", {
        "source": "Forest Research, Trees Outside Woodland Map v2, and Forestry Commission, National Forest Inventory England 2025, Open Government Licence v3. "
                  "© Forestry Commission copyright" + BOUNDARY_CREDIT,
        "wardPath": f.path(ward), "riverPath": river(f),
        "areas": [{"band": i, "path": f.path(geom, 0.8)} for i, geom in enumerate((woods, groups, lone))],
        "zones": [{"name": n, "path": f.path(z), "rows": f"About {pct(100 * cover.intersection(z).area / z.area)} is under trees"}
                  for n, z in zones],
    })


# One map per pollutant: file name, layer in the inventory's download, name, band limits, legal limit, WHO guideline
POLLUTANTS = [
    ("air", "NO2", "nitrogen dioxide", [21, 22, 24, 30, 40], 40, 10),
    ("air_pm25", "PM25", "fine particles, PM2.5", [9.2, 9.4, 9.8, 10.5], 20, 5),
    ("air_pm10", "PM10m", "particles up to 10 microns, PM10", [16, 16.5, 18, 20], 40, 15),
]
MAIN_ROADS = ["Lewisham High Street", "Brockley Road", "Loampit Vale", "Loampit Hill", "Ladywell Road", "Courthill Road", "Adelaide Avenue"]


def air(ward):
    for pollutant in POLLUTANTS:
        air_map(ward, *pollutant)


def air_map(ward, name, layer, label, limits, legal, guideline):
    f = Frame(ward, 60)
    grid_file = CACHE / f"{layer.lower()}.npy"
    head_file = CACHE / f"{layer.lower()}.json"
    if not grid_file.exists():
        with zipfile.ZipFile(cached("laei.zip", LAEI_ZIP)).open(f"ASCII/LAEI2022_V1_{layer}.asc") as fh:
            lines = io.TextIOWrapper(fh)
            head = {k.lower(): float(v) for k, v in (next(lines).split() for _ in range(6))}
            np.save(grid_file, np.loadtxt(lines))
        head_file.write_text(json.dumps(head))
    grid, h = np.load(grid_file), json.loads(head_file.read_text())
    cs, left, top = h["cellsize"], h["xllcorner"], h["yllcorner"] + h["nrows"] * h["cellsize"]

    x0, y0, x1, y1 = ward.bounds
    cells = []
    for row in range(int((top - y1) / cs), int((top - y0) / cs) + 1):
        for col in range(int((x0 - left) / cs), int((x1 - left) / cs) + 1):
            x, y = left + col * cs, top - row * cs
            cells.append((grid[row, col], box(x, y - cs, x + cs, y)))
    c = gpd.GeoDataFrame({"v": [v for v, _ in cells]}, geometry=[g for _, g in cells], crs=27700)
    c = c[c.intersects(ward)].copy()
    c["band"] = [band(v, limits) for v in c.v]
    centre = c[c.within(ward) | c.centroid.within(ward)]
    print(f"  {layer}: ward mean {centre.v.mean():.1f}, min {centre.v.min():.1f}, max {centre.v.max():.1f}; over legal limit: "
          f"{(centre.v > legal).sum()} of {len(centre)} squares; over WHO guideline: {(centre.v > guideline).mean():.0%}; "
          f"deciles {np.percentile(centre.v, range(10, 100, 10)).round(1).tolist()}")

    roads = in_box(ROADS, ward)
    lines = []
    digits = 0 if layer == "NO2" else 1  # particles vary too little for whole numbers
    for road in MAIN_ROADS:
        line = roads[roads.name1 == road].union_all().intersection(ward)
        parts = [g for g in getattr(line, "geoms", [line]) if g.length]
        along = [grid[int((top - p.y) / cs), int((p.x - left) / cs)]
                 for g in parts for p in (g.interpolate(d) for d in np.arange(0, g.length, 1))]
        rows = f"Average along the road: {np.mean(along):.{digits}f}|Highest point: {max(along):.{digits}f}"
        print(f"  {road}: {rows}")
        lines.append({"name": road, "path": f.path(line, 2), "rows": rows})
    save(name, {
        "source": f"Greater London Authority and Transport for London, London Atmospheric Emissions Inventory 2022 ({label}, 20 m grid), Open Government Licence v3" + BOUNDARY_CREDIT,
        "wardPath": f.path(ward), "riverPath": "",
        "areas": [{"band": int(b), "path": f.path(s.union_all().intersection(ward), 0.5)} for b, s in c.groupby("band")],
        "lines": lines,
    })


DOORSTEP_LIMITS = [0.01, 25, 50, 75]


def green_space_table():
    """Defra's row for every Lewisham Output Area; it also says which LSOA each one is in."""
    csv_dir = CACHE / "green"
    if not (csv_dir / "1.csv").exists():
        ods = cached("green.ods", GREEN_ODS)
        subprocess.run([sys.executable, str(ROOT / "scripts" / "ods2csv.py"), str(ods), str(csv_dir)], check=True, stdout=subprocess.DEVNULL)
    with open(csv_dir / "1.csv", newline="") as fh:
        rows = csv.reader(fh)
        head = next(r for r in rows if r and r[0] == "OA21CD")
        return {r[0]: dict(zip(head, r)) for r in rows if len(r) > 5 and r[head.index("LAD25NM")] == "Lewisham"}


def lewisham_output_areas(data):
    oas = in_box(OA21, fetch_geojson(LSOA21, where="LSOA21NM LIKE 'Lewisham%'").union_all())
    oas = oas[oas.OA21CD.isin(data)].drop_duplicates("OA21CD").copy()
    oas["lsoa"] = [data[c]["LSOA21CD"] for c in oas.OA21CD]
    if len(oas) != len(data):
        raise RuntimeError(f"{len(oas)} boundaries for {len(data)} Output Areas")
    return oas


def doorstep(ward):
    data = green_space_table()
    oas = lewisham_output_areas(data)
    lsoas = oas[oas.lsoa.isin(LADYWELL_LSOAS)].union_all()
    f = Frame(lsoas, 150)
    oas = oas[oas.intersects(f.box)]
    roads = in_box(ROADS, f.box)
    roads = roads[roads.name1.fillna("").str.strip() != ""]
    areas = []
    for _, o in oas.iterrows():
        d = data[o.OA21CD]
        inside = d["LSOA21CD"] in LADYWELL_LSOAS
        homes, near = int(d["total_uprn"]), int(d["uprn_in_doorstep"])
        a = {"band": band(100 * near / homes, DOORSTEP_LIMITS), "path": f.path(o.geometry.intersection(f.box)), "inside": inside}
        if inside:
            here = roads.assign(m=roads.intersection(o.geometry.buffer(6)).length).groupby("name1").m.sum()
            a["name"] = f"Around {here.idxmax()}"
            a["rows"] = f"{near} of {homes} homes have a green space on the doorstep"
        areas.append(a)
    shown = [d for d in data.values() if d["LSOA21CD"] in LADYWELL_LSOAS]
    homes, near = (sum(int(d[k]) for d in shown) for k in ("total_uprn", "uprn_in_doorstep"))
    print(f"  7 neighbourhoods: {near} of {homes} = {100 * near / homes:.1f}%; {len(shown)} groups, "
          f"{sum(int(d['uprn_in_doorstep']) == 0 for d in shown)} with none, {sum(d['uprn_in_doorstep'] == d['total_uprn'] for d in shown)} with all")
    if sum(a["inside"] for a in areas) != len(shown):
        raise RuntimeError("Some Output Areas have no boundary")
    save("doorstep", {
        "source": "Defra, Access to green and blue space in England (March 2026), Open Government Licence v3" + BOUNDARY_CREDIT,
        "wardPath": f.path(lsoas), "riverPath": river(f), "areas": sorted(areas, key=lambda a: a["inside"])})


FUEL_LIMITS = [8, 10, 12, 14]  # on whole percentages, as the legend shows


def fuel(ward):
    ws = openpyxl.load_workbook(cached("fuel.xlsx", FUEL_XLSX), read_only=True, data_only=True)["Table 4"]
    data = {r[0]: r for r in ws.iter_rows(values_only=True) if r[2] == "E09000023"}
    geo = lewisham_output_areas(green_space_table())[["lsoa", "geometry"]].dissolve("lsoa").reset_index().rename(columns={"lsoa": "LSOA21CD"})
    names = lsoa_names()
    f = Frame(geo.union_all(), 150)
    areas = []
    for _, a in geo.iterrows():
        share = data[a.LSOA21CD][7]
        areas.append({"band": band(round(share), FUEL_LIMITS), "path": f.path(a.geometry, 4), "inside": a.LSOA21CD in LADYWELL_LSOAS,
                      "name": names[a.LSOA21CD], "rows": f"About {share:.0f}% of households are fuel poor"})
    print("  bands:", np.bincount([a["band"] for a in areas]), "Ladywell:", sorted(round(data[c][7], 1) for c in LADYWELL_LSOAS))
    print("  highest:", sorted({a["name"] for a in areas if a["band"] == 4}), "lowest:", sorted({a["name"] for a in areas if a["band"] == 0}))
    save("fuel", {
        "source": "Department for Energy Security and Net Zero, Sub-regional fuel poverty data 2026 (2024 data), Table 4, Open Government Licence v3" + BOUNDARY_CREDIT,
        "wardPath": f.path(geo[geo.LSOA21CD.isin(LADYWELL_LSOAS)].union_all(), 4), "riverPath": river(f),
        "areas": sorted(areas, key=lambda a: a["inside"])})


DIGITAL_LIMITS = [2, 2.5, 3, 3.5]  # on scores rounded to one decimal place, as the legend shows


def digital(ward):
    # v1.6 (November 2022) publishes its inputs but not its scores, so v1.5 is the latest with scores by area.
    # The index's qualification, disability and social grade inputs are from the 2011 Census: don't show them.
    def table(name):
        with open(cached(name, DERI + requests.utils.quote(name)), encoding="utf-8-sig", newline="") as fh:
            return {r["LSOA code"]: r for r in csv.DictReader(fh)}
    scores, facts = table(DERI_SCORES), table(DERI_DATA)
    codes = [c for c, r in facts.items() if r["Local authority code"] == "E09000023"]
    geo21 = fetch_geojson(LSOA21, where="LSOA21NM LIKE 'Lewisham%'")
    names = lsoa_names()
    # ONS no longer serves 2011 LSOA shapes, so they are joined up from 2011 Output Areas.
    look = requests.get(OA11_LOOKUP, timeout=60, params={
        "where": "LAD11CD='E09000023'", "outFields": "OA11CD,LSOA11CD", "returnGeometry": "false", "f": "json"}).json()["features"]
    parent = {x["attributes"]["OA11CD"]: x["attributes"]["LSOA11CD"] for x in look}
    oas = in_box(OA11, geo21.union_all())
    oas["lsoa"] = oas.oa11cd.map(parent)
    geo = oas[oas.lsoa.isin(codes)].drop_duplicates("oa11cd").dissolve("lsoa")
    if len(geo) != len(codes):
        raise RuntimeError(f"{len(geo)} boundaries for {len(codes)} scored areas")
    f = Frame(geo21.union_all(), 150)
    areas = []
    for code, a in geo.iterrows():
        score = round(float(scores[code]["DERI score (GB, England IMD)"]), 1)
        point = a.geometry.representative_point()
        areas.append({"band": band(score, DIGITAL_LIMITS), "path": f.path(a.geometry, 4), "inside": code in LADYWELL_LSOAS,
                      "name": names[geo21[geo21.contains(point)].iloc[0].LSOA21CD],
                      "rows": f"Risk score: {score:.1f} out of 10"})
    print("  bands:", np.bincount([a["band"] for a in areas]), "Ladywell:",
          sorted(round(float(scores[c]["DERI score (GB, England IMD)"]), 2) for c in LADYWELL_LSOAS))
    print("  highest:", sorted({a["name"] for a in areas if a["band"] == 4}), "lowest:", sorted({a["name"] for a in areas if a["band"] == 0}))
    save("digital", {
        "source": "Greater Manchester Combined Authority, Digital Exclusion Risk Index v1.5, Open Government Licence v3" + BOUNDARY_CREDIT,
        "wardPath": f.path(geo[geo.index.isin(LADYWELL_LSOAS)].union_all(), 4), "riverPath": river(f),
        "areas": sorted(areas, key=lambda a: a["inside"])})


FLOOD_WMS = "https://environment.data.gov.uk/spatialdata/nafra2-risk-of-flooding-from-{}/wms"
RIVER_PROPERTIES = ("https://environment.data.gov.uk/api/file/download?fileDataSetId=9bd263eb-a5ce-46b6-b217-dc93d8699ef3"
                    "&fileName=RoFRS_Properties_in_Areas_at_Risk.zip")
# ONS UPRN Directory, September 2026: every address with its grid reference, ward and Output Area.
# It covers all of Great Britain, so save only the Lewisham rows of the London file as lewisham_uprn.csv.
UPRN_DIRECTORY = "https://www.arcgis.com/sharing/rest/content/items/4198f5e0d6654d8a9661d0c15d4f912b/data"
FLOOD_PIXEL = 2  # metres


def lewisham_uprns():
    path = CACHE / "lewisham_uprn.csv"
    if not path.exists():
        with zipfile.ZipFile(cached("onsud.zip", UPRN_DIRECTORY)) as z:
            name = next(n for n in z.namelist() if n.endswith("_LN.csv"))
            with z.open(name) as fh, open(path, "w") as out:
                lines = io.TextIOWrapper(fh, encoding="utf-8-sig")
                out.write(next(lines))
                out.writelines(line for line in lines if "E09000023" in line)
    return pd.read_csv(path, low_memory=False)


def flood_raster(source, layer, x0, y1, side):
    """The Environment Agency's published risk map as a grid: 3 high, 2 medium, 1 low, 0 none or very low."""
    path = CACHE / f"{layer}_{x0}_{y1}_{side}.npy"
    if path.exists():
        return np.load(path)
    n = side // FLOOD_PIXEL
    out = np.zeros((n, n), np.uint8)
    step = 1000

    def tile(corner):
        row, col = corner
        left, top, size = x0 + col * FLOOD_PIXEL, y1 - row * FLOOD_PIXEL, step * FLOOD_PIXEL
        r = requests.get(FLOOD_WMS.format(source), timeout=60, params={
            "service": "WMS", "version": "1.1.1", "request": "GetMap", "layers": layer, "styles": "", "srs": "EPSG:27700",
            "bbox": f"{left},{top - size},{left + size},{top}", "width": step, "height": step,
            "format": "image/png", "transparent": "true"})
        r.raise_for_status()
        px = np.array(Image.open(io.BytesIO(r.content)).convert("RGBA")).astype(int)
        cell, drawn = out[row:row + step, col:col + step], px[..., 3] > 128
        if layer == "rofsw":  # only three bands, told apart by how much red they hold
            for value, low, high in ((3, 0, 120), (2, 120, 170), (1, 170, 256)):
                cell[drawn & (px[..., 0] >= low) & (px[..., 0] < high)] = value
        else:  # also has a very low band (left at 0) and grey outlines, so match the exact colours
            for value, colour in ((3, (85, 91, 157)), (2, (154, 159, 222)), (1, (195, 224, 255))):
                cell[drawn & (np.abs(px[..., :3] - colour).sum(axis=2) < 12)] = value

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(tile, [(r, c) for r in range(0, n, step) for c in range(0, n, step)]))
    np.save(path, out)
    return out


def flood(ward):
    # Rivers: the Environment Agency lists every property at risk. Surface water: it publishes no list, so each
    # address is looked up on the published map. For Lewisham that gives 25.8%
    # (5.3% high, 5.2% medium), against the Environment Agency's own count of 25.7% (5.2% and 5.3%).
    u = lewisham_uprns()
    x0, y1, side = 532000, 180000, 12000
    rain = flood_raster("surface-water", "rofsw", x0, y1, side)
    u["rain"] = rain[((y1 - u.GRIDGB1N) // FLOOD_PIXEL).astype(int), ((u.GRIDGB1E - x0) // FLOOD_PIXEL).astype(int)]
    with zipfile.ZipFile(cached("river_properties.zip", RIVER_PROPERTIES)) as z:
        listed = pd.read_csv(z.open("DATA/RoFRS_PropertiesAtRisk.csv"), low_memory=False, encoding="utf-8-sig")
    bands = {"High": 3, "Medium": 2, "Low": 1}  # "Very low" (under 1 in 1,000 a year) is left out, as on the map
    u["river"] = u.UPRN.map(listed.drop_duplicates("UPRN").set_index("UPRN").RISK_BAND.map(bands)).fillna(0)
    u["risk"] = u[["rain", "river"]].max(axis=1)
    here = u[u.WD26CD == WARD]
    for name, d in (("Lewisham", u), ("Ladywell", here)):
        print(f"  {name}: {len(d)} addresses; " + "; ".join(
            f"{k} any {100 * (d[k] > 0).mean():.1f}%, high {100 * (d[k] == 3).mean():.1f}%, medium {100 * (d[k] == 2).mean():.1f}%"
            for k in ("risk", "river", "rain")))

    f = Frame(ward, 60)
    # The river map draws grey outlines round its shapes; the filter fills them from their neighbours.
    river_map = flood_raster("rivers-and-sea", "rofrs_4band", x0, y1, side)
    river_map = np.array(Image.fromarray(river_map).filter(ImageFilter.ModeFilter(3)))
    top = np.maximum(rain, river_map)
    px0, py0, px1, py1 = ward.bounds
    shapes = {1: [], 2: [], 3: []}
    for row in range(int((y1 - py1) // FLOOD_PIXEL), int((y1 - py0) // FLOOD_PIXEL) + 1):
        line = top[row, int((px0 - x0) // FLOOD_PIXEL):int((px1 - x0) // FLOOD_PIXEL) + 1]
        edges = np.flatnonzero(np.diff(line)) + 1
        for a, b in zip(np.r_[0, edges], np.r_[edges, len(line)]):
            if line[a]:
                left = int((px0 - x0) // FLOOD_PIXEL) * FLOOD_PIXEL + x0
                y = y1 - row * FLOOD_PIXEL
                shapes[int(line[a])].append(box(left + a * FLOOD_PIXEL, y - FLOOD_PIXEL, left + b * FLOOD_PIXEL, y))

    def tidy(cells):
        joined = gpd.GeoSeries(cells).union_all().buffer(1.5).buffer(-1.5).intersection(ward)
        return gpd.GeoSeries([joined]).explode().loc[lambda g: g.area > 40].union_all()

    def rough(flags):  # to the nearest 5%: an address is one point, not a building's outline
        share = 5 * round(20 * flags.mean())
        return {0: "few or none", 100: "nearly all"}.get(share, f"about {share}%")

    oas = in_box(OA21, ward)
    roads = in_box(ROADS, ward)
    roads = roads[roads.name1.fillna("").str.strip() != ""]
    zones = []
    for _, o in oas.iterrows():
        d = here[here.OA21CD == o.OA21CD]
        part = o.geometry.intersection(ward)
        if len(d) < 30:
            continue
        along = roads.assign(m=roads.intersection(part.buffer(6)).length).groupby("name1").m.sum()
        zones.append({"name": f"Around {along.idxmax()}", "path": f.path(part),
                      "rows": f"Properties in areas at risk: {rough(d.risk > 0)}|At high risk: {rough(d.risk == 3)}"})
    save("flood", {
        "source": "Environment Agency, Risk of Flooding from Rivers and Sea (December 2026) and Risk of Flooding from Surface Water "
                  "(November 2026), Open Government Licence v3. © Environment Agency copyright and/or database right 2025" + BOUNDARY_CREDIT,
        "wardPath": f.path(ward), "riverPath": river(f),
        "areas": [{"band": k - 1, "path": f.path(tidy(shapes[k]), 2)} for k in (1, 2, 3)],
        "zones": zones})


GROUND = {"x0": 535000, "y1": 179500, "w": 650, "h": 1100}  # 10 m squares covering the whole borough
LIDAR_SEARCH = "https://environment.data.gov.uk/tiles/collections/survey/search"
SENTINEL = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/30/U/{sq}/2026/{m}/{id}_L2A/{b}.tif"
SENTINEL_DAYS = [("UXC", 5, "S2C_30UXC_20260525_0"), ("UYC", 6, "S2C_30UYC_20260624_0"),
                 ("UYC", 7, "S2B_30UYC_20260729_0"), ("UYC", 8, "S2C_30UYC_20260813_0")]
STEEP = 7  # degrees, about 1 in 8
COVER_LIMITS = [0.3, 0.5]  # NDVI. Against City Hall's 2022 green cover, squares in the three bands average 6%, 33% and 76% green


def ground_squares():
    """Slope in degrees and a plant cover band (0 little, 1 partly, 2 well covered) for every 10 m square."""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.transform import from_origin
    from rasterio.vrt import WarpedVRT
    from rasterio.warp import reproject
    size = (GROUND["h"], GROUND["w"])
    grid = from_origin(GROUND["x0"], GROUND["y1"], 10, 10)

    path = CACHE / "slope10.npy"
    if not path.exists():
        area = {"type": "Polygon", "coordinates": [[[-0.075, 51.41], [0.04, 51.41], [0.04, 51.495], [-0.075, 51.495], [-0.075, 51.41]]]}
        found = requests.post(LIDAR_SEARCH, data=json.dumps(area), headers={"Content-Type": "application/geo+json"}, timeout=60).json()["results"]
        height = np.full(size, np.nan)
        for uri in sorted({r["uri"] for r in found if "/lidar_composite_dtm/2022/2/" in r["uri"]}):
            z = zipfile.ZipFile(io.BytesIO(requests.get(uri, timeout=120).content))
            tif = next(n for n in z.namelist() if n.endswith(".tif"))
            with rasterio.open(io.BytesIO(z.read(tif))) as d:
                tile = np.full(size, np.nan)
                reproject(rasterio.band(d, 1), tile, src_nodata=d.nodata, dst_nodata=np.nan, dst_transform=grid,
                          dst_crs="EPSG:27700", resampling=Resampling.average)
            height = np.where(np.isnan(height), tile, height)
        gy, gx = np.gradient(height, 10)
        np.save(path, np.degrees(np.arctan(np.hypot(gx, gy))))
    slope = np.load(path)

    path = CACHE / "ndvi10.npy"
    if not path.exists():
        def read(job):
            (sq, m, name), b = job
            with rasterio.open(SENTINEL.format(sq=sq[1:], m=m, id=name, b=b)) as d, WarpedVRT(
                    d, crs="EPSG:27700", transform=grid, width=size[1], height=size[0],
                    resampling=Resampling.nearest if b == "SCL" else Resampling.bilinear) as v:
                return v.read(1).astype(float)
        jobs = [(day, b) for day in SENTINEL_DAYS for b in ("B04", "B08", "SCL")]
        with ThreadPoolExecutor(6) as pool:
            bands = list(pool.map(read, jobs))
        days = []
        for i in range(0, len(bands), 3):
            red, near, kind = bands[i:i + 3]
            clear = (red > 0) & (near > 0) & ~np.isin(kind, [0, 1, 3, 8, 9, 10])  # no cloud, shadow or missing data
            days.append(np.where(clear, (near - red) / np.where(near + red == 0, 1, near + red), np.nan))
        np.save(path, np.nanmedian(days, axis=0))
    cover = np.load(path)
    return slope, np.digitize(cover, COVER_LIMITS)


def ground_mask(geom):
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    return rasterize([(geom, 1)], (GROUND["h"], GROUND["w"]), transform=from_origin(GROUND["x0"], GROUND["y1"], 10, 10)).astype(bool)


def squares_path(f, mask, ward):
    """The 10 m squares in mask as one joined shape, clipped to the ward."""
    cells = [box(GROUND["x0"] + 10 * c, GROUND["y1"] - 10 * (r + 1), GROUND["x0"] + 10 * (c + 1), GROUND["y1"] - 10 * r)
             for r, c in zip(*np.nonzero(mask))]
    return f.path(gpd.GeoSeries(cells).union_all().intersection(ward), 0.5)


def cover_map(ward, name, chosen, describe, none, source):
    """Map the chosen squares by plant cover, with a tooltip for each park, cemetery and group of streets."""
    _, cover = ground_squares()
    wards = fetch_geojson(WARDS_URL, where="LAD25CD='E09000023'")
    for label, area in (("Ladywell", ground_mask(ward)), ("Lewisham", ground_mask(wards.union_all()))):
        c = cover[chosen & area]
        print(f"  {label}: {len(c)} squares, {100 * len(c) / area.sum():.1f}% of land; well covered {100 * (c == 2).mean():.1f}%, "
              f"partly {100 * (c == 1).mean():.1f}%, little or none {100 * (c == 0).mean():.1f}%")
    f = Frame(ward, 60)
    inside = chosen & ground_mask(ward)
    fetch_zip(GREENSPACE_ZIP, CACHE / "greenspace")
    g = gpd.read_file(next((CACHE / "greenspace").rglob("*GreenspaceSite.shp")), bbox=ward.bounds)
    zones, rest = [], ward
    for place, sites in PLACES.items():
        z = g[g.distName1.isin(sites)].make_valid().union_all().buffer(8).buffer(-8).intersection(ward)
        zones.append((place, z))
        rest = rest.difference(z)
    zones.append(("Everywhere else: streets, gardens and smaller green spaces", rest))
    out = []
    for place, z in zones:
        c = cover[inside & ground_mask(z)]
        print(f"    {place}: {len(c)} squares, well covered {100 * (c == 2).mean() if len(c) else 0:.0f}%")
        out.append({"name": place, "path": f.path(z),
                    "rows": f"{describe}, about {pct(100 * (c == 2).mean())} is well covered by plants" if len(c) >= 30 else none})
    save(name, {"source": source + BOUNDARY_CREDIT, "wardPath": f.path(ward), "riverPath": river(f),
                "areas": [{"band": b, "path": squares_path(f, inside & (cover == b), ward)} for b in (0, 1, 2)], "zones": out})


COPERNICUS = "contains modified Copernicus Sentinel data 2026"


def erosion(ward):
    """Ground most open to erosion: steep, beside the river, or both. A square that is both counts once."""
    slope, cover = ground_squares()
    r = in_box(RIVERS_URL, box(GROUND["x0"], GROUND["y1"] - 11000, GROUND["x0"] + 6500, GROUND["y1"]))
    steep = slope >= STEEP
    bank = ground_mask(r[r.name1.fillna("").str.strip() == "Ravensbourne River"].union_all().buffer(20))
    borough = ground_mask(fetch_geojson(WARDS_URL, where="LAD25CD='E09000023'").union_all())
    for label, area in (("Ladywell", ground_mask(ward)), ("Lewisham", borough)):
        for part, chosen in (("steeper ground", steep), ("riverside", bank), ("both at once", steep & bank)):
            c = cover[chosen & area]
            print(f"  {label}, {part}: {len(c)} squares, well covered {100 * (c == 2).mean():.1f}%")
    cover_map(ward, "erosion", steep | bank, "Of the slopes and riverside here", "Hardly any slopes or riverside here",
              f"Environment Agency, LIDAR Composite Digital Terrain Model 2022, Open Government Licence v3. © Environment Agency copyright "
              f"and/or database right 2022. Plant cover: {COPERNICUS}. River: Ordnance Survey, OS Open Rivers, Open Government Licence v3")


# The council's own file, as collected by planning.data.gov.uk (a new edition gets a new address: see the
# "resources" for Lewisham at planning.data.gov.uk/dataset/brownfield-land). The platform's combined
# brownfield-land.csv is not used because it still shows completed sites as current.
BROWNFIELD_CSV = ("https://files.planning.data.gov.uk/brownfield-land-collection/collection/resource/"
                  "2fb833c24dfbbad6c1f93501d0fcf0647dc986171084b0426aab7b200292b595")


def brownfield(ward):
    borough = fetch_geojson(WARDS_URL, where="LAD25CD='E09000023'").union_all()
    d = pd.read_csv(cached("lewisham_brownfield.csv", BROWNFIELD_CSV))
    d.columns = [c.replace("\n", "") for c in d.columns]
    d = d[d.EndDate.isna()]
    swapped = d.GeoX > 50  # some rows have latitude and longitude the wrong way round
    x, y = d.GeoX.where(~swapped, d.GeoY), d.GeoY.where(~swapped, d.GeoX)
    d = gpd.GeoDataFrame(d, geometry=gpd.points_from_xy(x, y), crs=4326).to_crs(27700)
    here = d[d.within(ward)].sort_values("Hectares", ascending=False)
    print(f"  Ladywell: {len(here)} sites, {here.Hectares.sum():.2f} ha ({here.Hectares.sum() / ward.area * 1e6:.2f}% of the ward), "
          f"{here.NetDwellingsRangeTo.sum():.0f} homes; Lewisham: {len(d)} sites, {d.Hectares.sum():.1f} ha "
          f"({d.Hectares.sum() / borough.area * 1e6:.1f}%), {d.Hectares.isna().sum()} with no area given")
    f = Frame(ward, 60)
    fetch_zip(GREENSPACE_ZIP, CACHE / "greenspace")
    g = gpd.read_file(next((CACHE / "greenspace").rglob("*GreenspaceSite.shp")), bbox=ward.bounds)
    parks = g[g.distName1.isin([s for sites in PLACES.values() for s in sites])].make_valid().union_all().intersection(ward)
    areas = [{"band": 2, "path": f.path(parks)}]
    for _, s in here.iterrows():
        permitted = str(s.PA1Status).strip() == "Approved site"  # lapsed permissions do not count
        name = s.SiteNameAddress.strip().replace(" (remainder of site)", "").replace("323 Lewisham High Street, Ravensbourne Arms", "Ravensbourne Arms, 323 Lewisham High Street")
        rows = f"Size: {s.Hectares:g} hectares|Homes: {s.NetDwellingsRangeTo:.0f}|Planning permission: {'yes' if permitted else 'none in force'}"
        print(f"  {name}: {rows}")
        areas.append({"band": 0 if permitted else 1, "path": f.path(s.geometry.buffer(38), 0.5), "name": name, "rows": rows, "inside": True})
    save("brownfield", {
        "source": "Lewisham Council, brownfield land register, via planning.data.gov.uk, and Ordnance Survey, OS Open Greenspace and OS Open Rivers, Open Government Licence v3" + BOUNDARY_CREDIT,
        "wardPath": f.path(ward), "riverPath": river(f), "areas": areas, "zones": [],
    })


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    wards = fetch_geojson(WARDS_URL, where="LAD25CD='E09000023'")
    ward = wards[wards.WD25CD == WARD].union_all()
    makers = {"trees": trees, "air": air, "doorstep": doorstep, "fuel": fuel, "digital": digital, "flood": flood, "erosion": erosion, "brownfield": brownfield}
    for name in sys.argv[1:] or makers:
        makers[name](ward)


if __name__ == "__main__":
    main()
