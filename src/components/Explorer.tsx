"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { binEdges, countries, indicatorByKey, latestIndex, years, type Country, type IndicatorKey } from "@/lib/data";
import { formatNumber, formatValue } from "@/lib/format";
import { binOf } from "@/lib/stats";
import { IndicatorPicker } from "./controls";
import { WorldMap } from "./WorldMap";

const byMapId = new Map(countries.filter((c) => c.mapId).map((c) => [c.mapId as string, c]));

type Tip = { x: number; y: number; frameWidth: number; name: string; country: Country | undefined };

/** What each colour on the map stands for. */
function Legend({ edges, unit }: { edges: number[]; unit: string }) {
  const ranges = Array.from({ length: edges.length + 1 }, (_, i) =>
    i === 0
      ? `under ${formatNumber(edges[0])}`
      : i === edges.length
        ? `${formatNumber(edges[i - 1])} and up`
        : `${formatNumber(edges[i - 1])} to ${formatNumber(edges[i])}`,
  );
  return (
    <ul className="map-legend" aria-label={`Colour key, in ${unit}`}>
      {ranges.map((range, i) => (
        <li key={range}>
          <span className={`swatch bin-${i}`} />
          {range}
        </li>
      ))}
      <li>
        <span className="swatch no-data" />
        no data
      </li>
    </ul>
  );
}

/** The home page: a world map of one measure in one year. */
export function Explorer() {
  const router = useRouter();
  const frame = useRef<HTMLDivElement>(null);
  const [key, setKey] = useState<IndicatorKey>("co2pc");
  const [yearIndex, setYearIndex] = useState(latestIndex.co2pc);
  const [tip, setTip] = useState<Tip | null>(null);

  const indicator = indicatorByKey.get(key)!;
  const edges = binEdges[key];
  const year = years[yearIndex];

  const bins = new Map<string, number>();
  for (const c of countries) {
    const v = c[key][yearIndex];
    if (c.mapId && v !== null) bins.set(c.mapId, binOf(v, edges));
  }

  const ranked = countries
    .filter((c) => c[key][yearIndex] !== null)
    .sort((a, b) => (b[key][yearIndex] as number) - (a[key][yearIndex] as number));

  function pickIndicator(next: IndicatorKey) {
    setKey(next);
    // Keep the year if the new measure has it; otherwise step back to its newest.
    setYearIndex((i) => Math.min(i, latestIndex[next]));
  }

  function onHover(id: string | null, name: string, e: React.PointerEvent) {
    if (id === null || !frame.current) return setTip(null);
    const box = frame.current.getBoundingClientRect();
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, frameWidth: box.width, name, country: byMapId.get(id) });
  }

  const tipValue = tip?.country ? tip.country[key][yearIndex] : null;
  const flip = tip !== null && tip.x > tip.frameWidth / 2;

  return (
    <section className="explorer" aria-label="World map">
      <IndicatorPicker value={key} onChange={pickIndicator} />

      <div className="map-head">
        <p className="map-title">
          {indicator.label}, <span className="map-year">{year}</span>
        </p>
        <p className="map-unit">{indicator.unitLong}</p>
      </div>

      <div className="map-frame" ref={frame}>
        <WorldMap
          bins={bins}
          label={`World map of ${indicator.label.toLowerCase()} in ${year}`}
          onHover={onHover}
          onPick={(id) => {
            const country = byMapId.get(id);
            if (country) router.push(`/country/${country.iso}/`);
          }}
        />
        {tip && (
          <div
            className="tooltip"
            style={
              flip
                ? { right: tip.frameWidth - tip.x + 14, top: tip.y + 14 }
                : { left: tip.x + 14, top: tip.y + 14 }
            }
          >
            <span className="tooltip-title">{tip.country?.name ?? tip.name}</span>
            <span className="tooltip-row">
              <span className="tooltip-value">{formatValue(tipValue, indicator.unit)}</span>
            </span>
          </div>
        )}
      </div>

      <div className="map-foot">
        <Legend edges={edges} unit={indicator.unit} />
        <label className="year-slider">
          <span className="meta">Year</span>
          <input
            type="range"
            min={0}
            max={latestIndex[key]}
            value={yearIndex}
            onChange={(e) => setYearIndex(Number(e.target.value))}
            aria-valuetext={String(year)}
          />
          <output>{year}</output>
        </label>
      </div>

      <div className="extremes">
        {[
          { title: "Highest", list: ranked.slice(0, 5), start: 1 },
          { title: "Lowest", list: ranked.slice(-5), start: ranked.length - 4 },
        ].map(({ title, list, start }) => (
          <div key={title}>
            <h2 className="meta">
              {title} in {year}
            </h2>
            <ol className="rank-list" start={start}>
              {list.map((c, i) => (
                <li key={c.iso}>
                  <span className="rank">{start + i}</span>
                  <Link href={`/country/${c.iso}/`}>{c.name}</Link>
                  <span className="value">{formatValue(c[key][yearIndex], indicator.unit)}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="note">
        Click a country for its page, or see <Link href="/rankings/">every country ranked</Link>.
      </p>
    </section>
  );
}
