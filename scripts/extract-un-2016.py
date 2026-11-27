"""
Pulls the 2016 baseline out of the UN spreadsheets the class project was built from.

    pip install xlrd openpyxl
    python scripts/extract-un-2016.py

Reads legacy-2016/source-data/ and writes data/un-2016.csv, which is committed,
so this only needs running again if the extraction itself changes.

One row per country name as the UN spelled it. An empty cell means the UN had no figure.
"""
import csv
import re
import sys
from pathlib import Path

import openpyxl
import xlrd

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "legacy-2016" / "source-data"
OUT = ROOT / "data" / "un-2016.csv"

COLUMNS = [
    "co2",  # million tonnes, 2011
    "co2pc",  # tonnes per person, 2011
    "energy",  # petajoules, 2013
    "energypc",  # gigajoules per person, 2013
    "renew",  # % of electricity, 2013
    "forest",  # km2, 2015
    "forestpct",  # % of land, 2015
    "prot",  # % of land and territorial waters protected, 2014
]


def clean_name(value):
    """Trims, and drops the footnote number the UN glued on ("Australia1")."""
    return re.sub(r"\d+$", "", str(value).strip()).strip()


def number(value):
    """A cell as a number, or None for the UN's "..." and blanks."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = re.sub(r"\s", "", str(value))  # "5 583.38"
    try:
        return float(text)
    except ValueError:
        return None


def xlsx_rows(name):
    sheet = openpyxl.load_workbook(SRC / name, data_only=True).worksheets[0]
    return [list(row) for row in sheet.iter_rows(values_only=True)]


def xls_rows(name):
    sheet = xlrd.open_workbook(SRC / name).sheets()[0]
    return [sheet.row_values(r) for r in range(sheet.nrows)]


def table(rows, name_col, value_cols):
    """
    The country rows of a sheet: everything after the second header row
    (the first sits above a one-country lookup box) up to the first blank name.
    """
    headers = [i for i, row in enumerate(rows) if any(str(c).strip() == "Country" for c in row if c is not None)]
    start = headers[-1] + 2
    out = {}
    for row in rows[start:]:
        if row[name_col] is None or not str(row[name_col]).strip():
            break
        out[clean_name(row[name_col])] = [number(row[c]) for c in value_cols]
    return out


def energy_table(rows):
    # This sheet's second header has no "Country" cell, so find its units row instead.
    starts = [i for i, row in enumerate(rows) if row[3] == "Petajoules"]
    out = {}
    for row in rows[starts[-1] + 1 :]:
        if not str(row[1]).strip():
            break
        out[clean_name(row[1])] = [number(row[c]) for c in (3, 4, 5)]
    return out


co2 = table(xlsx_rows("CO2_Emissions.xlsx"), 1, (2, 6))
energy = energy_table(xls_rows("Energy Indicators.xls"))
forest = table(xlsx_rows("ForestArea.xlsx"), 1, (3, 5))
prot = table(xls_rows("Marine&Terrestrial Protected Areas.xls"), 1, (5,))

names = sorted(set(co2) | set(energy) | set(forest) | set(prot))


def cell(value):
    if value is None:
        return ""
    return repr(round(value, 4)).removesuffix(".0")


with open(OUT, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f, lineterminator="\n")
    writer.writerow(["name", *COLUMNS])
    for name in names:
        values = [*co2.get(name, [None] * 2), *energy.get(name, [None] * 3), *forest.get(name, [None] * 2), *prot.get(name, [None])]
        writer.writerow([name, *map(cell, values)])

print(f"{len(names)} names: co2 {len(co2)}, energy {len(energy)}, forest {len(forest)}, protected {len(prot)}", file=sys.stderr)
