"use client";

import Link from "next/link";
import { useState } from "react";
import { countries, indicatorByKey, indicators, latest, type IndicatorKey } from "@/lib/data";
import { formatChange, formatValue } from "@/lib/format";
import { percentChange } from "@/lib/stats";

type Row = {
  iso: string;
  name: string;
  then: number;
  now: number;
  year: number;
  /** Percentage points for a share, percent for an amount. */
  change: number;
};

const MEASURES = indicators.filter((i) => i.legacy).map((i) => i.key);
type SortKey = "name" | "then" | "now" | "change";

function rowsFor(key: IndicatorKey): Row[] {
  const indicator = indicatorByKey.get(key)!;
  const rows: Row[] = [];
  for (const c of countries) {
    const point = latest(c, key);
    if (!c.legacy || !point || !indicator.legacy) continue;
    const then = c.legacy[indicator.legacy.key];
    if (then === null) continue;
    const change = indicator.unit === "%" ? point.value - then : percentChange(then, point.value);
    if (change === null) continue;
    rows.push({ iso: c.iso, name: c.name, then, now: point.value, year: point.year, change });
  }
  return rows;
}

/** The UN figures the 2016 class project was built from, beside today's. */
export function SinceTable() {
  const [key, setKey] = useState<IndicatorKey>(MEASURES[0]);
  const [sort, setSort] = useState<{ by: SortKey; descending: boolean }>({ by: "change", descending: true });

  const indicator = indicatorByKey.get(key)!;
  const isShare = indicator.unit === "%";
  const rows = rowsFor(key).sort((a, b) => {
    const order = sort.by === "name" ? a.name.localeCompare(b.name) : a[sort.by] - b[sort.by];
    return sort.descending ? -order : order;
  });
  const widest = Math.max(1, ...rows.map((r) => Math.min(Math.abs(r.change), isShare ? 100 : 200)));

  const heading = (by: SortKey, label: string, numeric = true) => (
    <th scope="col" className={numeric ? "num" : undefined} aria-sort={sort.by === by ? (sort.descending ? "descending" : "ascending") : undefined}>
      <button
        type="button"
        className="sort"
        onClick={() => setSort((s) => ({ by, descending: s.by === by ? !s.descending : by !== "name" }))}
      >
        {label}
        <span aria-hidden="true">{sort.by === by ? (sort.descending ? " ↓" : " ↑") : ""}</span>
      </button>
    </th>
  );

  return (
    <section className="since" aria-label="2016 and now">
      {MEASURES.length > 1 && (
        <div className="tabs" role="group" aria-label="Measure">
          {MEASURES.map((m) => (
            <button key={m} type="button" className="tab" aria-pressed={m === key} onClick={() => setKey(m)}>
              {indicatorByKey.get(m)!.short}
            </button>
          ))}
        </div>
      )}
      <p className="map-unit">
        {indicator.unitLong}. Change is in {isShare ? "percentage points" : "percent"}. {rows.length} countries.
      </p>
      <div className="table-scroll">
        <table className="data-table since-table">
          <thead>
            <tr>
              {heading("name", "Country", false)}
              {heading("then", `UN, ${indicator.legacy!.year}`)}
              {heading("now", "Now")}
              {heading("change", "Change")}
              <th scope="col" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const width = (Math.min(Math.abs(r.change), isShare ? 100 : 200) / widest) * 50;
              return (
                <tr key={r.iso}>
                  <th scope="row">
                    <Link href={`/country/${r.iso}/`}>{r.name}</Link>
                  </th>
                  <td className="num">{formatValue(r.then, indicator.unit)}</td>
                  <td className="num">
                    {formatValue(r.now, indicator.unit)} <span className="value-year">({r.year})</span>
                  </td>
                  <td className="num">{formatChange(r.change, isShare ? " pts" : "%")}</td>
                  <td className="diverge" aria-hidden="true">
                    <span
                      className={r.change < 0 ? "diverge-bar is-down" : "diverge-bar is-up"}
                      style={r.change < 0 ? { right: "50%", width: `${width}%` } : { left: "50%", width: `${width}%` }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
