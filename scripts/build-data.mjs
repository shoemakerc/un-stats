/*
 * Builds src/data/stats.json from the raw downloads in data/raw/.
 *
 *   npm run data
 *
 * Inputs (data/raw/ is not committed; see README for where the files come from):
 *   data/raw/owid-co2-data.csv      Our World in Data, CO2 and greenhouse gases
 *   data/raw/owid-energy-data.csv   Our World in Data, energy
 *   data/raw/*.json                 World Bank, forest and protected areas
 *   data/un-2016.csv                the UN figures the class project was built from
 *   node_modules/world-atlas/countries-110m.json   country outlines, for map ids
 *
 * Output is committed, so the site builds without the raw files.
 */
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { REGIONS, MAP_NAME_TO_ISO, LEGACY_NAME_TO_ISO, SHORT_NAMES } from "./country-tables.mjs";

const root = new URL("..", import.meta.url);
const FIRST_YEAR = 1990;
const TWH_TO_PJ = 3.6;

/** One CSV line into fields. Handles quoted fields with commas and "" escapes. */
export function parseCsvLine(line) {
  const out = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      out.push(field);
      field = "";
    } else field += c;
  }
  out.push(field);
  return out;
}

/** Streams a CSV, calling `onRow` with an object of just the wanted columns. */
async function readCsv(path, columns, onRow) {
  const lines = createInterface({ input: createReadStream(new URL(path, root)), crlfDelay: Infinity });
  let index = null;
  for await (const line of lines) {
    if (!line) continue;
    const fields = parseCsvLine(line);
    if (!index) {
      index = columns.map((c) => {
        const i = fields.indexOf(c);
        if (i < 0) throw new Error(`${path}: no column "${c}"`);
        return i;
      });
      continue;
    }
    const row = {};
    columns.forEach((c, k) => (row[c] = fields[index[k]]));
    onRow(row);
  }
}

const num = (s) => (s === "" || s === undefined ? null : Number(s));

/** Keeps about four significant figures: plenty for a chart, small in JSON. */
function round(v) {
  if (v === null || !Number.isFinite(v)) return null;
  if (v === 0) return 0;
  const digits = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(v))));
  return Number(v.toFixed(Math.min(digits, 4)));
}

const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, " ")
    .trim();

// ---------- Read the OWID files ----------

/** iso -> { name, byYear: Map(year -> values) } */
const countries = new Map();
const world = new Map();
let lastYear = FIRST_YEAR;

function entry(iso, name) {
  if (!countries.has(iso)) countries.set(iso, { name, byYear: new Map() });
  return countries.get(iso);
}

function put(row, values) {
  const year = Number(row.year);
  if (year < FIRST_YEAR) return;
  const target =
    row.country === "World" ? world : /^[A-Z]{3}$/.test(row.iso_code) ? entry(row.iso_code, row.country).byYear : null;
  if (!target) return;
  if (Object.values(values).some((v) => v !== null)) lastYear = Math.max(lastYear, year);
  target.set(year, { ...(target.get(year) ?? {}), ...values });
}

await readCsv("data/raw/owid-co2-data.csv", ["country", "year", "iso_code", "population", "co2", "co2_per_capita"], (r) =>
  put(r, { pop: num(r.population), co2: num(r.co2), co2pc: num(r.co2_per_capita) }),
);

await readCsv(
  "data/raw/owid-energy-data.csv",
  ["country", "year", "iso_code", "primary_energy_consumption", "energy_per_capita", "renewables_share_elec"],
  (r) => {
    const twh = num(r.primary_energy_consumption);
    const kwhPc = num(r.energy_per_capita);
    put(r, {
      energy: twh === null ? null : twh * TWH_TO_PJ,
      // kWh per person -> gigajoules per person
      energypc: kwhPc === null ? null : (kwhPc * 3.6) / 1000,
      renew: num(r.renewables_share_elec),
    });
  },
);

// ---------- Read the World Bank files ----------
// Any .json in data/raw/ that is a World Bank API answer for one of these
// indicators is used, whatever it's called. Missing ones are simply left out.

const WORLD_BANK = {
  "AG.LND.FRST.K2": "forest",
  "AG.LND.FRST.ZS": "forestpct",
  "ER.LND.PTLD.ZS": "protland",
  "ER.MRN.PTMR.ZS": "protsea",
  "ER.PTD.TOTL.ZS": "prot",
};

for (const file of (await readdir(new URL("data/raw/", root))).filter((f) => f.endsWith(".json"))) {
  let rows;
  try {
    rows = JSON.parse((await readFile(new URL(`data/raw/${file}`, root), "utf8")).replace(/^﻿/, ""))[1];
  } catch {
    rows = null;
  }
  const key = Array.isArray(rows) ? WORLD_BANK[rows[0]?.indicator?.id] : undefined;
  if (!key) {
    console.warn(`data/raw/${file}: not a World Bank file for a measure used here, skipped`);
    continue;
  }
  for (const r of rows) {
    const iso = r.countryiso3code;
    // The World Bank also lists regions and income groups under three-letter codes.
    if (iso !== "WLD" && !countries.has(iso)) continue;
    put({ year: r.date, iso_code: iso, country: iso === "WLD" ? "World" : "" }, { [key]: typeof r.value === "number" ? r.value : null });
  }
}

const ALL_INDICATORS = ["co2", "co2pc", "energy", "energypc", "renew", "forest", "forestpct", "protland", "protsea", "prot"];
/** Only the measures some country has a figure for. */
const INDICATORS = ALL_INDICATORS.filter((k) => [...countries.values()].some((c) => [...c.byYear.values()].some((v) => v[k] != null)));
const years = [];
for (let y = FIRST_YEAR; y <= lastYear; y++) years.push(y);

const series = (byYear, key) => years.map((y) => round(byYear.get(y)?.[key] ?? null));

// ---------- Map ids ----------

const atlas = JSON.parse(await readFile(new URL("node_modules/world-atlas/countries-110m.json", root), "utf8"));
const nameToIso = new Map();
for (const [iso, c] of countries) nameToIso.set(norm(c.name), iso);

const mapIdByIso = new Map();
const unmatchedMap = [];
for (const g of atlas.objects.countries.geometries) {
  const name = g.properties.name;
  const iso = name in MAP_NAME_TO_ISO ? MAP_NAME_TO_ISO[name] : nameToIso.get(norm(name));
  if (iso === null) continue; // deliberately unmapped (e.g. Antarctica)
  if (iso && countries.has(iso)) mapIdByIso.set(iso, String(g.id));
  else unmatchedMap.push(name);
}

// ---------- The 2016 baseline ----------
// data/un-2016.csv is extracted from the UN spreadsheets the class project was
// built from (scripts/extract-un-2016.py). The project's own table isn't used:
// its energy and renewables columns had slipped out of step with its country names.

const LEGACY_COLUMNS = ["co2", "co2pc", "energy", "energypc", "renew", "forest", "forestpct", "prot"];
const legacyByIso = new Map();
const unmatchedLegacy = [];
const legacyLines = (await readFile(new URL("data/un-2016.csv", root), "utf8")).split(/\r?\n/).filter(Boolean);
for (const line of legacyLines.slice(1)) {
  const [name, ...cells] = parseCsvLine(line);
  const iso = LEGACY_NAME_TO_ISO[name] ?? nameToIso.get(norm(name));
  if (!iso || !countries.has(iso)) {
    unmatchedLegacy.push(name);
    continue;
  }
  // The UN's sheets don't always spell a country the same way, so two rows can be one country.
  const row = legacyByIso.get(iso) ?? { name };
  LEGACY_COLUMNS.forEach((k, i) => (row[k] = num(cells[i]) ?? row[k] ?? null));
  legacyByIso.set(iso, row);
}
// ---------- Write ----------

const regionByIso = new Map();
for (const [region, isos] of Object.entries(REGIONS)) for (const iso of isos) regionByIso.set(iso, region);

const out = [];
const noRegion = [];
for (const [iso, c] of [...countries].sort((a, b) => a[1].name.localeCompare(b[1].name))) {
  const data = Object.fromEntries(INDICATORS.map((k) => [k, series(c.byYear, k)]));
  if (INDICATORS.every((k) => data[k].every((v) => v === null))) continue;
  const region = regionByIso.get(iso);
  if (!region) noRegion.push(`${iso} ${c.name}`);
  out.push({
    iso,
    name: SHORT_NAMES[iso] ?? c.name,
    region: region ?? "Other",
    mapId: mapIdByIso.get(iso) ?? null,
    pop: series(c.byYear, "pop"),
    ...data,
    legacy: legacyByIso.get(iso) ?? null,
  });
}

const stats = {
  generated: new Date().toISOString().slice(0, 10),
  years,
  indicators: INDICATORS,
  world: Object.fromEntries(INDICATORS.map((k) => [k, series(world, k)])),
  countries: out,
};

await mkdir(new URL("src/data/", root), { recursive: true });
const json = JSON.stringify(stats);
await writeFile(new URL("src/data/stats.json", root), json + "\n");

// ---------- A small JSON API ----------
// The 2016 app's other half was a JSON API (/stats/countries/, /stats/<name>/).
// These are the same idea as plain files, served from /un-stats/api/.

const latestOf = (values) => {
  for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) return { year: years[i], value: values[i] };
  return null;
};
const yearly = (values) => Object.fromEntries(years.map((y, i) => [y, values[i]]).filter(([, v]) => v !== null));

await mkdir(new URL("public/api/countries/", root), { recursive: true });
await writeFile(
  new URL("public/api/countries.json", root),
  JSON.stringify(
    out.map((c) => ({
      iso: c.iso,
      name: c.name,
      region: c.region,
      latest: Object.fromEntries(INDICATORS.map((k) => [k, latestOf(c[k])])),
    })),
  ) + "\n",
);
for (const c of out) {
  await writeFile(
    new URL(`public/api/countries/${c.iso}.json`, root),
    JSON.stringify({
      iso: c.iso,
      name: c.name,
      region: c.region,
      population: yearly(c.pop),
      ...Object.fromEntries(INDICATORS.map((k) => [k, yearly(c[k])])),
    }) + "\n",
  );
}

console.log(`${out.length} countries, ${years[0]}-${years.at(-1)}, ${(json.length / 1024).toFixed(0)} KB`);
console.log(`on the map: ${mapIdByIso.size} of ${atlas.objects.countries.geometries.length} outlines`);
console.log(`2016 rows matched: ${legacyByIso.size}`);
for (const k of INDICATORS) {
  const coverage = years.map((_, i) => out.filter((c) => c[k][i] !== null).length);
  console.log(`  ${k.padEnd(9)} ${years.at(-3)}: ${coverage.at(-3)}  ${years.at(-2)}: ${coverage.at(-2)}  ${years.at(-1)}: ${coverage.at(-1)}`);
}
if (unmatchedMap.length) console.warn(`map outlines with no data: ${unmatchedMap.join("; ")}`);
if (unmatchedLegacy.length) console.warn(`2016 rows with no match: ${unmatchedLegacy.join("; ")}`);
if (noRegion.length) console.warn(`no region: ${noRegion.join("; ")}`);
