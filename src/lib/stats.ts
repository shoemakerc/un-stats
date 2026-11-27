/*
 * Pure helpers over yearly series. Nothing here knows about the dataset
 * itself (see data.ts), so the tests can feed it small made-up series.
 */

export type Series = (number | null)[];

/** The last index with a value, or -1. */
export function lastIndex(series: Series, upTo = series.length - 1): number {
  for (let i = Math.min(upTo, series.length - 1); i >= 0; i--) {
    if (series[i] !== null) return i;
  }
  return -1;
}

/**
 * The most recent year most countries report. The newest year in a release
 * is often only partly filled in, so a year counts once it has at least
 * `share` of the best year's coverage.
 */
export function latestWellCoveredIndex(all: Series[], share = 0.75): number {
  const length = Math.max(0, ...all.map((s) => s.length));
  const coverage = Array.from({ length }, (_, i) => all.filter((s) => s[i] != null).length);
  const best = Math.max(0, ...coverage);
  if (best === 0) return -1;
  for (let i = length - 1; i >= 0; i--) {
    if (coverage[i] >= best * share) return i;
  }
  return -1;
}

/** Rounds to two significant figures, for bin edges people can read. */
export function roundNice(v: number): number {
  if (v === 0) return 0;
  const magnitude = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 1);
  return Math.round(v / magnitude) * magnitude;
}

/**
 * Bin edges that put roughly equal numbers of values in each of `bins` bins.
 * Returns bins - 1 ascending edges, rounded and de-duplicated; a value v
 * belongs to the first bin whose edge is greater than v.
 */
export function quantileEdges(values: number[], bins: number): number[] {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return [];
  const edges: number[] = [];
  for (let k = 1; k < bins; k++) {
    const edge = roundNice(sorted[Math.min(sorted.length - 1, Math.floor((k * sorted.length) / bins))]);
    if (edge > (edges.at(-1) ?? -Infinity) && edge > sorted[0]) edges.push(edge);
  }
  return edges;
}

/** Which bin a value falls in: 0 for below the first edge, edges.length for at or above the last. */
export function binOf(value: number, edges: number[]): number {
  let bin = 0;
  while (bin < edges.length && value >= edges[bin]) bin++;
  return bin;
}

/** 1-based rank of `value` among `values`, largest first. Ties share a rank. */
export function rankOf(value: number, values: number[]): number {
  return 1 + values.filter((v) => v > value).length;
}

/** Round axis ticks from 0 (or the minimum, if negative) up past `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0];
  const rough = max / count;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude;
  const ticks: number[] = [];
  for (let t = 0; t < max + step * 0.999; t += step) ticks.push(Number(t.toPrecision(12)));
  return ticks;
}

/** Percent change from `from` to `to`, or null when it can't be worked out. */
export function percentChange(from: number | null, to: number | null): number | null {
  if (from === null || to === null || from === 0) return null;
  return ((to - from) / Math.abs(from)) * 100;
}
