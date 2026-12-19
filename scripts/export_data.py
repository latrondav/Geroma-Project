"""Export reference data from the legacy Django SQLite database to static JSON.

Usage:
    python scripts/export_data.py [path/to/GeromaDb.sqlite3]

Writes:
    public/data/hs-codes.json      EAC CET tariff lines (HS code lookup + duty rates)
    public/data/vehicles.json      URA motor vehicle value guide (CIF values in USD)
    tests/fixtures/tax-calculations.json  Results saved by the old Django calculator,
                                          used as regression fixtures for src/lib/tax.js

Only the Python standard library is needed.
"""
import json
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "legacy" / "GeromaDb.sqlite3"

CODE_RE = re.compile(r"^(\d{4})[.\-](\d{2})[.\-](\d{2})")


def clean(s):
    if s is None:
        return ""
    s = re.sub(r"\s+", " ", str(s)).strip()
    return "" if s.lower() == "nan" else s


def norm_code(raw):
    m = CODE_RE.match(clean(raw))
    return f"{m.group(1)}.{m.group(2)}.{m.group(3)}" if m else ""


def is_number(s):
    try:
        float(s)
        return True
    except (TypeError, ValueError):
        return False


def dash_level(desc):
    m = re.match(r"^(-+)", desc.replace(" ", ""))
    return len(m.group(1)) if m else 0


def strip_dashes(desc):
    return re.sub(r"^[-\s]+", "", desc).rstrip(":").strip()


def export_hs(con):
    rows = con.execute(
        "select heading, hs_code, description, unit_of_quantity, rate "
        "from GeromaApp_hscodes order by id"
    ).fetchall()
    items = []
    heading_desc = ""
    parents = []  # stack of (level, text)
    for heading, code_raw, desc, unit, rate in rows:
        heading, desc, unit, rate = clean(heading), clean(desc), clean(unit), clean(rate)
        if heading == "Heading" or rate.startswith("Unit of"):
            continue  # repeated spreadsheet header rows
        code = norm_code(code_raw)
        if heading:
            heading_desc = desc.rstrip(".")
            parents = []
        if not code:
            if desc and not heading:
                lvl = dash_level(desc)
                parents = [p for p in parents if p[0] < lvl] + [(lvl, strip_dashes(desc))]
            continue
        lvl = dash_level(desc)
        context = [heading_desc] if not heading else []
        context += [p[1] for p in parents if p[0] < lvl]
        # Repair shifted columns from the original Excel import.
        if not rate and is_number(unit):
            rate, unit = unit, ""
        if rate.lower() == "kg" and not unit:
            rate, unit = "", "kg"
        if unit.lower() == "kg":
            unit = "kg"
        rate_num = float(rate) if is_number(rate) else None
        items.append([
            code,
            strip_dashes(desc) or heading_desc,
            unit,
            rate_num,
            "" if rate_num is not None else rate,  # text rate, e.g. "25% or $200/MT whichever is higher"
            " › ".join(c for c in context if c),
        ])
    # A few codes appear twice in the source spreadsheet: keep the first entry
    # that has a numeric rate (or the first one if none do).
    best = {}
    for it in items:
        cur = best.get(it[0])
        if cur is None or (cur[3] is None and it[3] is not None):
            best[it[0]] = it
    seen, out = set(), []
    for it in items:
        if it[0] not in seen and best[it[0]] is it:
            seen.add(it[0])
            out.append(it)
    return out


def export_vehicles(con):
    rows = con.execute(
        "select Description, HSCode, CountryOfOrigin, YearOfManufacture, Engine, CIF "
        "from GeromaApp_motorvehiclevalueguide order by Description"
    ).fetchall()
    out = []
    for d, hs, coo, yom, eng, cif in rows:
        cif = clean(cif)
        out.append([
            clean(d), norm_code(hs) or clean(hs), clean(coo),
            clean(yom), clean(eng), round(float(cif), 2) if is_number(cif) else None,
        ])
    return out


def export_fixtures(con):
    con.row_factory = sqlite3.Row
    rows = con.execute("select * from GeromaApp_taxcalculation order by id").fetchall()
    con.row_factory = None
    return [dict(r) for r in rows]


def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size / 1024:.0f} KB)")


def main():
    con = sqlite3.connect(DB)
    hs = export_hs(con)
    write(ROOT / "public/data/hs-codes.json", {
        "source": "EAC Common External Tariff 2022",
        "columns": ["code", "description", "unit", "rate", "rateText", "context"],
        "items": hs,
    })
    veh = export_vehicles(con)
    write(ROOT / "public/data/vehicles.json", {
        "source": "URA Motor Vehicle Value Guide",
        "columns": ["description", "hsCode", "countryOfOrigin", "yearOfManufacture", "engine", "cifUsd"],
        "items": veh,
    })
    write(ROOT / "tests/fixtures/tax-calculations.json", export_fixtures(con))
    print(f"{len(hs)} tariff lines, {len(veh)} vehicles")


if __name__ == "__main__":
    main()
