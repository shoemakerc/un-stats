import raw from "@/data/stats.json";
import { lastIndex, latestWellCoveredIndex, quantileEdges, type Series } from "./stats";

/*
 * The dataset, as scripts/build-data.mjs writes it, plus what each
 * indicator is called and how its numbers are shown.
 */

export type IndicatorKey =
  | "co2"
  | "co2pc"
  | "energy"
  | "energypc"
  | "renew"
  | "forest"
  | "forestpct"
  | "protland"
  | "protsea"
  | "prot";

export type LegacyKey = "co2" | "co2pc" | "energy" | "energypc" | "renew" | "forest" | "forestpct" | "prot";

/** A country's row in the UN spreadsheets the 2016 class project was built from. */
export type Legacy = { name: string } & Record<LegacyKey, number | null>;
export type Country = {
  iso: string;
  name: string;
  region: string;
  /** The outline's id in world-atlas, when the country is drawn on the map. */
  mapId: string | null;
  pop: Series;
  /** The UN's 2016 figures, where it had any. */
  legacy: Legacy | null;
} & Record<IndicatorKey, Series>;

type Stats = {
  generated: string;
  years: number[];
  /** The measures this build has data for. */
  indicators: IndicatorKey[];
  world: Record<IndicatorKey, Series>;
  countries: Country[];
};

const stats = raw as unknown as Stats;

export const years = stats.years;
export const countries = stats.countries;
export const world = stats.world;
export const generated = stats.generated;

export const byIso = new Map(countries.map((c) => [c.iso, c]));

export const regions = [...new Set(countries.map((c) => c.region))].sort();

export type Indicator = {
  key: IndicatorKey;
  label: string;
  /** For tight spots: table headings, tabs. */
  short: string;
  unit: string;
  /** What the unit means, spelled out once near a chart. */
  unitLong: string;
  /** The tab it sits under in the measure picker. */
  group: string;
  /** What tells it apart from the others in its group: "Total", "Per person". */
  variant: string;
  /** The matching column in the UN's 2016 figures, and the year those are for. */
  legacy?: { key: LegacyKey; year: number };
};

const ALL_INDICATORS: Indicator[] = [
  {
    key: "co2",
    label: "CO₂ emissions",
    short: "CO₂",
    unit: "Mt",
    unitLong: "million tonnes of CO₂ a year, from fossil fuels and industry",
    group: "CO₂ emissions",
    variant: "Total",
    legacy: { key: "co2", year: 2011 },
  },
  {
    key: "co2pc",
    label: "CO₂ per person",
    short: "CO₂ / person",
    unit: "t",
    unitLong: "tonnes of CO₂ per person a year",
    group: "CO₂ emissions",
    variant: "Per person",
    legacy: { key: "co2pc", year: 2011 },
  },
  {
    key: "energy",
    label: "Energy use",
    short: "Energy",
    unit: "PJ",
    unitLong: "petajoules of primary energy a year",
    group: "Energy use",
    variant: "Total",
    legacy: { key: "energy", year: 2013 },
  },
  {
    key: "energypc",
    label: "Energy per person",
    short: "Energy / person",
    unit: "GJ",
    unitLong: "gigajoules of primary energy per person a year",
    group: "Energy use",
    variant: "Per person",
    legacy: { key: "energypc", year: 2013 },
  },
  {
    key: "renew",
    label: "Renewable electricity",
    short: "Renewables",
    unit: "%",
    unitLong: "share of electricity generated from renewables",
    group: "Renewable electricity",
    variant: "Share",
    legacy: { key: "renew", year: 2013 },
  },
  {
    key: "forestpct",
    label: "Forest cover",
    short: "Forest cover",
    unit: "%",
    unitLong: "share of land area covered by forest",
    group: "Forest",
    variant: "Share of land",
    legacy: { key: "forestpct", year: 2015 },
  },
  {
    key: "forest",
    label: "Forest area",
    short: "Forest area",
    unit: "km²",
    unitLong: "square kilometres of forest",
    group: "Forest",
    variant: "Area",
    legacy: { key: "forest", year: 2015 },
  },
  {
    key: "protland",
    label: "Protected land",
    short: "Protected land",
    unit: "%",
    unitLong: "share of land area that is protected",
    group: "Protected areas",
    variant: "Land",
  },
  {
    key: "protsea",
    label: "Protected sea",
    short: "Protected sea",
    unit: "%",
    unitLong: "share of territorial waters that is protected",
    group: "Protected areas",
    variant: "Sea",
  },
  {
    key: "prot",
    label: "Protected land and sea",
    short: "Protected",
    unit: "%",
    unitLong: "share of land and territorial waters that is protected",
    group: "Protected areas",
    variant: "Land and sea",
    legacy: { key: "prot", year: 2014 },
  },
];

/** The measures this build has data for, in the order they're shown. */
export const indicators = ALL_INDICATORS.filter((i) => stats.indicators.includes(i.key));

/** The picker's tabs, each with the measures under it. */
export const indicatorGroups = [...new Set(indicators.map((i) => i.group))].map((group) => ({
  group,
  members: indicators.filter((i) => i.group === group),
}));
export const indicatorByKey = new Map(indicators.map((i) => [i.key, i]));

export function isIndicatorKey(s: string | null | undefined): s is IndicatorKey {
  return !!s && indicatorByKey.has(s as IndicatorKey);
}

/** The newest year that most countries have a value for, per indicator. */
export const latestIndex = Object.fromEntries(
  indicators.map((i) => [i.key, latestWellCoveredIndex(countries.map((c) => c[i.key]))]),
) as Record<IndicatorKey, number>;

/** A country's most recent value at or before the indicator's latest year. */
export function latest(country: Country, key: IndicatorKey): { value: number; year: number } | null {
  const i = lastIndex(country[key], latestIndex[key]);
  if (i < 0) return null;
  return { value: country[key][i] as number, year: years[i] };
}

/** Map colour bins, fixed across years so the map can be compared year to year. */
export const binEdges = Object.fromEntries(
  indicators.map((i) => [
    i.key,
    quantileEdges(
      countries.flatMap((c) => c[i.key].filter((v): v is number => v !== null)),
      5,
    ),
  ]),
) as Record<IndicatorKey, number[]>;
