"use client";

import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-110m.json";

/*
 * Country outlines, projected once. world-atlas ships TopoJSON at 1:110m,
 * which is small (about 100 KB) and plenty for a map this size.
 */

const WIDTH = 960;
const HEIGHT = 470;
const ANTARCTICA = "010";

type Outline = { id: string; name: string; d: string };

function project(): Outline[] {
  // The package's JSON has no types of its own; topojson-client's are stricter than the import.
  const topology = atlas as unknown as Parameters<typeof feature>[0];
  const collection = feature(topology, topology.objects.countries) as unknown as {
    type: "FeatureCollection";
    features: { id?: string | number; properties: { name: string }; geometry: unknown }[];
  };
  const features = collection.features.filter((f) => String(f.id) !== ANTARCTICA);
  const shown = { type: "FeatureCollection", features } as unknown as GeoPermissibleObjects;
  const path = geoPath(geoNaturalEarth1().fitSize([WIDTH, HEIGHT], shown));
  // A few disputed territories come without an id; give them one of their own.
  return features.map((f, i) => ({
    id: f.id === undefined ? `none-${i}` : String(f.id),
    name: f.properties.name,
    d: path(f as unknown as GeoPermissibleObjects) ?? "",
  }));
}

const outlines = project();

export function WorldMap({
  bins,
  label,
  onHover,
  onPick,
}: {
  /** Colour bin by outline id; outlines missing from the map have no data. */
  bins: Map<string, number>;
  label: string;
  onHover: (id: string | null, name: string, e: React.PointerEvent) => void;
  onPick: (id: string) => void;
}) {
  return (
    <svg className="world" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      {outlines.map((o) => {
        const bin = bins.get(o.id);
        return (
          <path
            key={o.id}
            d={o.d}
            className={bin === undefined ? "land no-data" : `land bin-${bin}`}
            onPointerMove={(e) => onHover(o.id, o.name, e)}
            onPointerLeave={(e) => onHover(null, o.name, e)}
            onClick={() => onPick(o.id)}
          />
        );
      })}
    </svg>
  );
}
