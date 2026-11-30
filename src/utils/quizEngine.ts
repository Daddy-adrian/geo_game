import type { Continent, CountryEntry, QuizConfig } from '../types/geo';

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getClustersForContinent(
  countries: CountryEntry[],
  continent: Continent
): { name: string; count: number; countries: CountryEntry[] }[] {
  const map = new Map<string, CountryEntry[]>();
  for (const c of countries) {
    if (c.continent !== continent) continue;
    const list = map.get(c.cluster) ?? [];
    list.push(c);
    map.set(c.cluster, list);
  }
  return Array.from(map.entries()).map(([name, list]) => ({
    name,
    count: list.length,
    countries: list,
  }));
}

export function getCountriesForConfig(
  countries: CountryEntry[],
  config: QuizConfig
): CountryEntry[] {
  if (config.scope === 'cluster') {
    return countries.filter(
      (c) => c.continent === config.continent && c.cluster === config.cluster
    );
  }
  return countries.filter((c) => c.continent === config.continent);
}

/**
 * Compute a smooth globe pointOfView { lat, lng, altitude } that frames
 * a list of countries (handling antimeridian wraparound for Oceania).
 */
export function computeBoundingView(
  countries: CountryEntry[],
  isCluster: boolean
): { lat: number; lng: number; altitude: number } {
  if (countries.length === 0) {
    return { lat: 20, lng: 15, altitude: 2.2 };
  }
  if (countries.length === 1) {
    return { lat: countries[0].lat, lng: countries[0].lng, altitude: 1.15 };
  }

  // Circular mean for longitude to handle Pacific / antimeridian cleanly
  let sinSum = 0;
  let cosSum = 0;
  let latSum = 0;
  for (const c of countries) {
    const rad = (c.lng * Math.PI) / 180;
    sinSum += Math.sin(rad);
    cosSum += Math.cos(rad);
    latSum += c.lat;
  }
  const meanLat = latSum / countries.length;
  const meanLng = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;

  // Angular spread from centroid
  let maxDistDeg = 0;
  for (const c of countries) {
    let dLng = Math.abs(c.lng - meanLng);
    if (dLng > 180) dLng = 360 - dLng;
    const dLat = Math.abs(c.lat - meanLat);
    const dist = Math.hypot(dLat, dLng * Math.cos((meanLat * Math.PI) / 180));
    if (dist > maxDistDeg) maxDistDeg = dist;
  }

  const baseAlt = isCluster ? 0.65 + maxDistDeg * 0.032 : 1.15 + maxDistDeg * 0.025;
  const altitude = Math.max(0.75, Math.min(2.35, baseAlt));

  return { lat: meanLat, lng: meanLng, altitude };
}

/**
 * Generate 4 unique multiple-choice options for country name, prioritizing
 * same-cluster and same-continent distractors.
 */
export function buildCountryChoices(
  target: CountryEntry,
  allCountries: CountryEntry[]
): CountryEntry[] {
  const sameCluster = shuffle(
    allCountries.filter(
      (c) => c.id !== target.id && c.cluster === target.cluster
    )
  );
  const sameContinent = shuffle(
    allCountries.filter(
      (c) =>
        c.id !== target.id &&
        c.continent === target.continent &&
        c.cluster !== target.cluster
    )
  );
  const other = shuffle(
    allCountries.filter(
      (c) => c.id !== target.id && c.continent !== target.continent
    )
  );

  const distractors = [...sameCluster, ...sameContinent, ...other].slice(0, 3);
  return shuffle([target, ...distractors]);
}

/**
 * Generate 4 unique capital choices (1 target + 3 distractors from same cluster/continent).
 */
export function buildCapitalChoices(
  target: CountryEntry,
  allCountries: CountryEntry[]
): string[] {
  const seen = new Set<string>([target.capital]);
  const pool = [
    ...shuffle(
      allCountries.filter(
        (c) => c.id !== target.id && c.cluster === target.cluster
      )
    ),
    ...shuffle(
      allCountries.filter(
        (c) =>
          c.id !== target.id &&
          c.continent === target.continent &&
          c.cluster !== target.cluster
      )
    ),
    ...shuffle(allCountries.filter((c) => c.id !== target.id)),
  ];

  const distractors: string[] = [];
  for (const c of pool) {
    if (!seen.has(c.capital)) {
      seen.add(c.capital);
      distractors.push(c.capital);
      if (distractors.length === 3) break;
    }
  }
  return shuffle([target.capital, ...distractors]);
}

/**
 * Format a country's primary language(s) label cleanly.
 */
export function formatLanguageLabel(languages: string[]): string {
  return languages.slice(0, 2).join(' / ');
}

/**
 * Generate 4 unique language choices (1 target + 3 distinct distractors).
 */
export function buildLanguageChoices(
  target: CountryEntry,
  allCountries: CountryEntry[]
): string[] {
  const correctLabel = formatLanguageLabel(target.languages);
  const targetSet = new Set(target.languages.map((l) => l.toLowerCase()));
  const seenLabels = new Set<string>([correctLabel.toLowerCase()]);

  const pool = [
    ...shuffle(
      allCountries.filter(
        (c) => c.id !== target.id && c.cluster === target.cluster
      )
    ),
    ...shuffle(
      allCountries.filter(
        (c) =>
          c.id !== target.id &&
          c.continent === target.continent &&
          c.cluster !== target.cluster
      )
    ),
    ...shuffle(allCountries.filter((c) => c.id !== target.id)),
  ];

  const distractors: string[] = [];
  for (const c of pool) {
    const label = formatLanguageLabel(c.languages);
    const key = label.toLowerCase();
    // Avoid distractor that is identical or shares the exact primary language when possible
    const overlapsPrimary =
      c.languages.length === 1 && targetSet.has(c.languages[0].toLowerCase());
    if (!seenLabels.has(key) && !overlapsPrimary) {
      seenLabels.add(key);
      distractors.push(label);
      if (distractors.length === 3) break;
    }
  }

  // Fallback if continent has very homogenous languages (e.g. Latin America)
  if (distractors.length < 3) {
    const fallbackLanguages = [
      'Portuguese',
      'French',
      'English',
      'Dutch',
      'Arabic',
      'German',
      'Russian',
      'Japanese',
      'Swahili',
      'Turkish',
      'Greek',
      'Italian',
    ];
    for (const lang of shuffle(fallbackLanguages)) {
      if (!seenLabels.has(lang.toLowerCase()) && !targetSet.has(lang.toLowerCase())) {
        seenLabels.add(lang.toLowerCase());
        distractors.push(lang);
        if (distractors.length === 3) break;
      }
    }
  }

  return shuffle([correctLabel, ...distractors]);
}
