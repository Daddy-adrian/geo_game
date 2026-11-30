import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { NUMERIC_TO_ISO_A3 } from '../data/isoMap';
import type { CountryEntry, GeoFeature } from '../types/geo';

export function buildWorldFeatures(countries: CountryEntry[]): GeoFeature[] {
  const byIso = new Map<string, CountryEntry>();
  for (const c of countries) {
    byIso.set(c.id, c);
  }

  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection<{ name?: string }>;
  }>;
  const fc = feature(topology, topology.objects.countries);

  return fc.features
    .filter((f) => String(f.id) !== '010') // Exclude Antarctica for cleaner globe
    .map((f) => {
      const numericId = f.id !== undefined ? String(f.id).padStart(3, '0') : '';
      const isoA3 = NUMERIC_TO_ISO_A3[numericId];
      const country = isoA3 ? byIso.get(isoA3) : undefined;
      return {
        type: 'Feature',
        id: f.id,
        geometry: f.geometry,
        properties: {
          name: f.properties?.name,
          isoA3,
          country,
        },
      } satisfies GeoFeature;
    });
}
