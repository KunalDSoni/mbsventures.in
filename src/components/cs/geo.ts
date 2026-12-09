"use client";

import { useEffect, useState } from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry, MultiPolygon, Polygon } from "geojson";

type Proj = (lon: number, lat: number) => [number, number];

/** Equirectangular projection fitted to a lon/lat box inside a w×h viewport. */
export function makeProj(box: [number, number, number, number], w: number, h: number): Proj {
  const [lon0, lat0, lon1, lat1] = box;
  const sx = w / (lon1 - lon0);
  const sy = h / (lat1 - lat0);
  const s = Math.min(sx, sy);
  const ox = (w - (lon1 - lon0) * s) / 2;
  const oy = (h - (lat1 - lat0) * s) / 2;
  return (lon, lat) => [ox + (lon - lon0) * s, oy + (lat1 - lat) * s];
}

export function pathFor(geom: Geometry, proj: Proj) {
  const polys: number[][][][] =
    geom.type === "Polygon" ? [(geom as Polygon).coordinates] : geom.type === "MultiPolygon" ? (geom as MultiPolygon).coordinates : [];
  let d = "";
  for (const poly of polys)
    for (const ring of poly) {
      ring.forEach(([lon, lat], i) => {
        const [x, y] = proj(lon, lat);
        // Lift the pen where a ring wraps across the antimeridian.
        const jump = i > 0 && Math.abs(lon - ring[i - 1][0]) > 180;
        d += `${i && !jump ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      d += "Z";
    }
  return d;
}

type Countries = Feature<Geometry, { name: string }>[];
let cache: Countries | null = null;

/** The loaded atlas, if any (for render loops that run outside React). */
export function loadedCountries() {
  return cache;
}

/** Lazily loads world-atlas country outlines (110m) once per session. */
export function useCountries() {
  const [c, setC] = useState<Countries | null>(cache);
  useEffect(() => {
    if (cache) return;
    let live = true;
    import("world-atlas/countries-110m.json").then((m) => {
      const topo = (m.default ?? m) as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
      const fc = feature(topo, topo.objects.countries);
      cache = fc.features as Countries;
      if (live) setC(cache);
    }).catch((e) => console.error("world-atlas load failed", e));
    return () => {
      live = false;
    };
  }, []);
  return c;
}
