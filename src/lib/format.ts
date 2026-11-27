/** Numbers as the site shows them: a few significant figures, thousands separated. */
export function formatNumber(value: number): string {
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : 3;
  return value.toLocaleString("en-US", { maximumFractionDigits: digits });
}

/** A value with its unit: "269 Mt", "26.9%". */
export function formatValue(value: number | null | undefined, unit: string): string {
  if (value === null || value === undefined) return "no data";
  return unit === "%" ? `${formatNumber(value)}%` : `${formatNumber(value)} ${unit}`;
}

/** A signed change: "+12%", "−3.4%". Uses a real minus sign. */
export function formatChange(value: number | null, suffix = "%"): string {
  if (value === null) return "–";
  const rounded = Math.abs(value) >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  if (rounded === 0) return `0${suffix}`;
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded).toLocaleString("en-US")}${suffix}`;
}

/** Axis ticks: in full under 10,000, compact above. */
export function formatTick(value: number, compact: boolean): string {
  if (!compact) return value.toLocaleString("en-US");
  if (value >= 1e6) return `${value / 1e6}M`;
  if (value >= 1e3) return `${value / 1e3}K`;
  return String(value);
}
