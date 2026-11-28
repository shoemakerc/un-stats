import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineChart } from "@/components/LineChart";
import { byIso, countries, indicators, latest, years } from "@/lib/data";
import { formatChange, formatNumber, formatValue } from "@/lib/format";
import { site } from "@/lib/site";
import { lastIndex, percentChange, rankOf } from "@/lib/stats";

type Props = { params: Promise<{ iso: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return countries.map((c) => ({ iso: c.iso }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { iso } = await params;
  const country = byIso.get(iso);
  if (!country) return {};
  return {
    title: `${country.name} · UN Stats · ${site.name}`,
    description: `CO₂ emissions, energy use, renewable electricity, forests and protected areas in ${country.name}, 1990 to now.`,
  };
}

const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${suffix}`;
};

export default async function CountryPage({ params }: Props) {
  const { iso } = await params;
  const country = byIso.get(iso);
  if (!country) notFound();

  const population = lastIndex(country.pop);
  const tiles = indicators.map((indicator) => {
    const point = latest(country, indicator.key);
    const field = countries.map((c) => latest(c, indicator.key)?.value).filter((v): v is number => v !== undefined);
    return { indicator, point, rank: point ? rankOf(point.value, field) : null, of: field.length };
  });

  /** Measures with both a 2016 UN figure and a current one. */
  const thenNow = indicators.flatMap((indicator) => {
    const then = indicator.legacy ? (country.legacy?.[indicator.legacy.key] ?? null) : null;
    const point = latest(country, indicator.key);
    return then === null || !point ? [] : [{ indicator, then, point }];
  });

  return (
    <>
      <section className="page-intro">
        <p className="meta">
          <Link href="/">UN Stats</Link> · {country.region}
        </p>
        <h1 className="page-title">{country.name}</h1>
        {population >= 0 && (
          <p className="lede">
            {formatNumber(country.pop[population] as number)} people in {years[population]}.{" "}
            <Link href={`/compare/?c=${country.iso}`}>Compare with other countries</Link>.
          </p>
        )}
      </section>

      <dl className="tiles">
        {tiles.map(({ indicator, point, rank, of }) => (
          <div key={indicator.key} className="tile">
            <dt className="meta">{indicator.label}</dt>
            <dd>
              <span className="tile-value">{point ? formatValue(point.value, indicator.unit) : "no data"}</span>
              {point && rank && (
                <span className="tile-note">
                  {point.year} · {ordinal(rank)} of {of}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="charts">
        {indicators.map((indicator) => (
          <figure key={indicator.key} className="chart-figure">
            <figcaption>
              <span className="chart-title">{indicator.label}</span>
              <span className="map-unit">{indicator.unitLong}</span>
            </figcaption>
            <LineChart
              years={years}
              unit={indicator.unit}
              label={`${indicator.label} in ${country.name}, ${years[0]} to ${years.at(-1)}`}
              height={200}
              series={[{ id: indicator.key, label: indicator.label, color: "var(--series-1)", values: country[indicator.key] }]}
            />
          </figure>
        ))}
      </div>

      {thenNow.length > 0 && (
        <section className="then-now" aria-labelledby="then-now">
          <h2 className="meta section-title" id="then-now">
            Since the 2016 class project
          </h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Measure</th>
                  <th scope="col" className="num">
                    UN figure in 2016
                  </th>
                  <th scope="col" className="num">
                    Now
                  </th>
                  <th scope="col" className="num">
                    Change
                  </th>
                </tr>
              </thead>
              <tbody>
                {thenNow.map(({ indicator, then, point }) => {
                  const share = indicator.unit === "%";
                  const change = share ? point.value - then : percentChange(then, point.value);
                  return (
                    <tr key={indicator.key}>
                      <th scope="row">{indicator.label}</th>
                      <td className="num">
                        {formatValue(then, indicator.unit)} <span className="value-year">({indicator.legacy!.year})</span>
                      </td>
                      <td className="num">
                        {formatValue(point.value, indicator.unit)} <span className="value-year">({point.year})</span>
                      </td>
                      <td className="num">{formatChange(change, share ? " pts" : "%")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="note">
            The two columns come from different sources, so read the changes loosely.{" "}
            <Link href="/since-2016/">More on the comparison</Link>.
          </p>
        </section>
      )}
    </>
  );
}
