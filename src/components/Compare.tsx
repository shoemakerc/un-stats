"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { byIso, indicatorByKey, indicators, isIndicatorKey, latest, years, type Country, type IndicatorKey } from "@/lib/data";
import { formatValue } from "@/lib/format";
import { CountryPicker, IndicatorPicker } from "./controls";
import { LineChart } from "./LineChart";

export const MAX_COMPARED = 5;
const DEFAULT = ["USA", "CHN", "IND"];

/**
 * The selection lives in the address bar (?c=USA.CHN&m=co2pc), so a
 * comparison can be bookmarked or sent to someone. A country's colour is
 * its position in that list.
 */
export function Compare() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const requested = params.get("c");
  const isos = (requested === null ? DEFAULT : requested.split("."))
    .filter((iso, i, list) => byIso.has(iso) && list.indexOf(iso) === i)
    .slice(0, MAX_COMPARED);
  const selected = isos.map((iso) => byIso.get(iso) as Country);
  const measure = params.get("m");
  const key: IndicatorKey = isIndicatorKey(measure) ? measure : "co2pc";
  const indicator = indicatorByKey.get(key)!;

  function go(nextIsos: string[], nextKey: IndicatorKey) {
    const query = new URLSearchParams({ c: nextIsos.join("."), m: nextKey });
    router.replace(`${pathname}?${query}`, { scroll: false });
  }

  const full = selected.length >= MAX_COMPARED;

  return (
    <section className="compare" aria-label="Compare countries">
      <div className="compare-pick">
        <ul className="chips">
          {selected.map((c, i) => (
            <li key={c.iso}>
              <span className="key-line" style={{ background: `var(--series-${i + 1})` }} />
              <Link href={`/country/${c.iso}/`}>{c.name}</Link>
              <button
                type="button"
                aria-label={`Remove ${c.name}`}
                onClick={() =>
                  go(
                    isos.filter((iso) => iso !== c.iso),
                    key,
                  )
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <CountryPicker
          onPick={(c) => go([...isos, c.iso], key)}
          exclude={isos}
          disabled={full}
          label="Add a country"
          placeholder={full ? `${MAX_COMPARED} is the most` : "Add a country"}
        />
      </div>

      <IndicatorPicker value={key} onChange={(next) => go(isos, next)} />
      <p className="map-unit">{indicator.unitLong}</p>

      {selected.length === 0 ? (
        <p className="note">Add a country to start.</p>
      ) : (
        <>
          <LineChart
            years={years}
            unit={indicator.unit}
            label={`${indicator.label}: ${selected.map((c) => c.name).join(", ")}`}
            height={320}
            series={selected.map((c, i) => ({
              id: c.iso,
              label: c.name,
              color: `var(--series-${i + 1})`,
              values: c[key],
            }))}
          />

          <h2 className="meta section-title">Latest figures</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Country</th>
                  {indicators.map((ind) => (
                    <th scope="col" key={ind.key} className="num">
                      {ind.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selected.map((c, i) => (
                  <tr key={c.iso}>
                    <th scope="row">
                      <span className="key-line" style={{ background: `var(--series-${i + 1})` }} />
                      {c.name}
                    </th>
                    {indicators.map((ind) => {
                      const point = latest(c, ind.key);
                      return (
                        <td key={ind.key} className="num">
                          {point ? formatValue(point.value, ind.unit) : "–"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
