"use client";

import { useEffect, useRef, useState } from "react";
import { formatTick, formatValue } from "@/lib/format";
import { lastIndex, niceTicks, type Series } from "@/lib/stats";

export type ChartSeries = {
  id: string;
  label: string;
  /** A CSS colour, normally one of the --series-N variables. */
  color: string;
  values: Series;
};

/** The element's width, so the chart can be drawn at real pixel sizes. */
export function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Line segments, broken wherever a year has no value. */
function segments(values: Series, x: (i: number) => number, y: (v: number) => number): string {
  let d = "";
  let drawing = false;
  values.forEach((v, i) => {
    if (v === null) {
      drawing = false;
      return;
    }
    d += `${drawing ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    drawing = true;
  });
  return d;
}

export function LineChart({
  series,
  years,
  unit,
  label,
  height = 240,
}: {
  series: ChartSeries[];
  years: number[];
  unit: string;
  /** What the chart shows, for screen readers and the table caption. */
  label: string;
  height?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const margin = { top: 12, right: 18, bottom: 26, left: 50 };
  const innerWidth = Math.max(60, width - margin.left - margin.right);
  const innerHeight = height - margin.top - margin.bottom;

  const max = Math.max(0, ...series.flatMap((s) => s.values.filter((v): v is number => v !== null)));
  const ticks = niceTicks(max);
  const top = ticks.at(-1) || 1;
  const compact = top >= 10000;

  const x = (i: number) => margin.left + (i / (years.length - 1)) * innerWidth;
  const y = (v: number) => margin.top + innerHeight - (v / top) * innerHeight;

  const yearStep = innerWidth > 420 ? 5 : 10;
  const hasData = series.some((s) => lastIndex(s.values) >= 0);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left) / box.width) * (years.length - 1));
    setHover(Math.max(0, Math.min(years.length - 1, i)));
  }

  const hovered = hover === null ? [] : series.filter((s) => s.values[hover] !== null);
  const flip = hover !== null && x(hover) > width / 2;

  return (
    <div className="chart" ref={ref}>
      {series.length > 1 && (
        <ul className="legend">
          {series.map((s) => (
            <li key={s.id}>
              <span className="key-line" style={{ background: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div className="chart-plot">
        <svg width={width} height={height} role="img" aria-label={label}>
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={margin.left} x2={margin.left + innerWidth} y1={y(t)} y2={y(t)} />
              <text className="tick" x={margin.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                {formatTick(t, compact)}
              </text>
            </g>
          ))}
          {years.map(
            (year, i) =>
              year % yearStep === 0 && (
                <text key={year} className="tick" x={x(i)} y={height - 6} textAnchor="middle">
                  {year}
                </text>
              ),
          )}
          {hover !== null && hasData && (
            <line className="crosshair" x1={x(hover)} x2={x(hover)} y1={margin.top} y2={margin.top + innerHeight} />
          )}
          {series.map((s) => {
            const end = lastIndex(s.values);
            return (
              <g key={s.id}>
                <path className="line" d={segments(s.values, x, y)} style={{ stroke: s.color }} />
                {end >= 0 && hover === null && (
                  <circle className="dot" cx={x(end)} cy={y(s.values[end] as number)} r={4} style={{ fill: s.color }} />
                )}
                {hover !== null && s.values[hover] !== null && (
                  <circle className="dot" cx={x(hover)} cy={y(s.values[hover] as number)} r={4} style={{ fill: s.color }} />
                )}
              </g>
            );
          })}
          {!hasData && (
            <text className="tick" x={margin.left + innerWidth / 2} y={margin.top + innerHeight / 2} textAnchor="middle">
              No data
            </text>
          )}
          <rect
            x={margin.left}
            y={margin.top}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && hovered.length > 0 && (
          <div
            className="tooltip"
            style={flip ? { right: width - x(hover) + 12, top: margin.top } : { left: x(hover) + 12, top: margin.top }}
          >
            <span className="tooltip-title">{years[hover]}</span>
            {[...hovered]
              .sort((a, b) => (b.values[hover] as number) - (a.values[hover] as number))
              .map((s) => (
                <span key={s.id} className="tooltip-row">
                  {series.length > 1 && <span className="key-line" style={{ background: s.color }} />}
                  {series.length > 1 && <span className="tooltip-name">{s.label}</span>}
                  <span className="tooltip-value">{formatValue(s.values[hover], unit)}</span>
                </span>
              ))}
          </div>
        )}
      </div>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <div className="table-scroll">
          <table>
            <caption className="visually-hidden">{label}</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                {series.map((s) => (
                  <th scope="col" key={s.id} className="num">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years
                .map((year, i) => ({ year, i }))
                .reverse()
                .filter(({ i }) => series.some((s) => s.values[i] !== null))
                .map(({ year, i }) => (
                  <tr key={year}>
                    <th scope="row">{year}</th>
                    {series.map((s) => (
                      <td key={s.id} className="num">
                        {s.values[i] === null ? "–" : formatValue(s.values[i], unit)}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
