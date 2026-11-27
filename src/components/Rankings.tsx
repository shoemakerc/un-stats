"use client";

import Link from "next/link";
import { useState } from "react";
import { countries, indicatorByKey, latest, latestIndex, regions, years, type IndicatorKey } from "@/lib/data";
import { formatValue } from "@/lib/format";
import { IndicatorPicker } from "./controls";

type Order = "high" | "low" | "name";

/** Every country as a bar, for one measure in its newest year. */
export function Rankings() {
  const [key, setKey] = useState<IndicatorKey>("co2");
  const [region, setRegion] = useState("All");
  const [order, setOrder] = useState<Order>("high");

  const indicator = indicatorByKey.get(key)!;
  const year = years[latestIndex[key]];

  // Rank among everyone, so a region filter doesn't renumber the survivors.
  const all = countries
    .map((country) => ({ country, point: latest(country, key) }))
    .filter((row): row is typeof row & { point: NonNullable<typeof row.point> } => row.point !== null)
    .sort((a, b) => b.point.value - a.point.value)
    .map((row, i) => ({ ...row, rank: i + 1 }));

  const max = all[0]?.point.value ?? 1;
  const rows = all.filter((row) => region === "All" || row.country.region === region);
  if (order === "low") rows.reverse();
  if (order === "name") rows.sort((a, b) => a.country.name.localeCompare(b.country.name));

  return (
    <section className="rankings" aria-label="Rankings">
      <IndicatorPicker value={key} onChange={setKey} />
      <div className="filters">
        <label>
          <span className="meta">Region</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option>All</option>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="meta">Order</span>
          <select value={order} onChange={(e) => setOrder(e.target.value as Order)}>
            <option value="high">Highest first</option>
            <option value="low">Lowest first</option>
            <option value="name">A to Z</option>
          </select>
        </label>
      </div>

      <p className="map-unit">
        {indicator.unitLong}, {year}. {rows.length} {rows.length === 1 ? "country" : "countries"}.
      </p>

      <ol className="bars">
        {rows.map(({ country, point, rank }) => (
          <li key={country.iso}>
            <span className="rank">{rank}</span>
            <Link href={`/country/${country.iso}/`} className="bar-name">
              {country.name}
            </Link>
            <span className="bar-track">
              <span className="bar" style={{ width: `${Math.max(0.3, (point.value / max) * 100)}%` }} />
            </span>
            <span className="value">
              {formatValue(point.value, indicator.unit)}
              {point.year !== year && <span className="value-year"> ({point.year})</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
