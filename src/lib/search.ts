/*
 * Country search that forgives spelling. The 2016 app sent whatever was
 * typed to the server and kept a list of twenty special cases ("Russia",
 * "South Korea", ...); this scores every country against the query instead.
 */

export type Searchable = { iso: string; name: string };

/** Other things people call a country, by ISO code. */
export const ALIASES: Record<string, string[]> = {
  USA: ["us", "usa", "america", "united states of america", "the states"],
  GBR: ["uk", "britain", "great britain", "england"],
  ARE: ["uae", "emirates"],
  COD: ["drc", "democratic republic of the congo", "congo kinshasa", "zaire"],
  COG: ["republic of the congo", "congo brazzaville"],
  CIV: ["ivory coast"],
  NLD: ["holland"],
  MMR: ["burma"],
  CZE: ["czech republic"],
  SWZ: ["swaziland"],
  TUR: ["turkiye"],
  KOR: ["korea", "republic of korea"],
  PRK: ["dprk"],
  RUS: ["russian federation"],
  IRN: ["persia"],
  VNM: ["viet nam"],
  LAO: ["lao"],
  SYR: ["syrian arab republic"],
  TLS: ["timor leste"],
  CPV: ["cabo verde"],
  MKD: ["macedonia"],
  PSE: ["palestinian territories", "west bank", "gaza"],
  VAT: ["holy see"],
  CHN: ["prc"],
  DEU: ["deutschland"],
  ESP: ["espana"],
};

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Edit distance, with a cut-off so long misses stop early. */
export function editDistance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

/** Lower is better; null is no match. */
function score(query: string, candidate: string): number | null {
  if (candidate === query) return 0;
  if (candidate.startsWith(query)) return 1;
  const words = candidate.split(" ");
  if (words.some((w) => w.startsWith(query))) return 2;
  if (query.length >= 3 && candidate.includes(query)) return 3;
  if (query.length >= 4) {
    // A typo or two: compare against the whole name and against each word.
    const allowed = query.length >= 7 ? 2 : 1;
    const distance = Math.min(
      editDistance(query, candidate, allowed),
      ...words.map((w) => editDistance(query, w, allowed)),
      editDistance(query, candidate.slice(0, query.length), allowed),
    );
    if (distance <= allowed) return 3 + distance;
  }
  return null;
}

export function searchCountries<T extends Searchable>(query: string, list: T[], limit = 8): T[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: { item: T; score: number }[] = [];
  for (const item of list) {
    const names = [normalize(item.name), ...(ALIASES[item.iso] ?? [])];
    let best: number | null = q.length === 3 && item.iso.toLowerCase() === q ? 0.5 : null;
    names.forEach((n, k) => {
      const s = score(q, n);
      // An alias match ranks just behind the same kind of match on the real name.
      const adjusted = s === null ? null : s + (k === 0 ? 0 : 0.25);
      if (adjusted !== null && (best === null || adjusted < best)) best = adjusted;
    });
    if (best !== null) hits.push({ item, score: best });
  }
  return hits
    .sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((h) => h.item);
}
