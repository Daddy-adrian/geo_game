export type Continent =
  | 'Africa'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Oceania';

export const CONTINENTS: Continent[] = [
  'Europe',
  'Asia',
  'Africa',
  'North America',
  'South America',
  'Oceania',
];

export interface CountryEntry {
  id: string; // ISO 3166-1 alpha-3 (e.g. "GEO")
  name: string;
  continent: Continent;
  cluster: string; // 5-7 proximate countries
  capital: string;
  languages: string[];
  lat: number;
  lng: number;
  mnemonic: string;
}

export type QuizScope = 'continent' | 'cluster';
export type QuizDirection = 'name-to-globe' | 'globe-to-choice';
export type QuizDepth =
  | 'country'
  | 'country-capital'
  | 'country-language'
  | 'all-in-one';

export interface QuizConfig {
  scope: QuizScope;
  continent: Continent;
  cluster: string;
  direction: QuizDirection;
  depth: QuizDepth;
}

export type QuizPhase = 'setup' | 'playing' | 'summary';
export type QuestionStep = 'country' | 'capital' | 'language' | 'reveal';

export interface RoundResult {
  country: CountryEntry;
  countryCorrect: boolean;
  countryAttempts: number;
  capitalCorrect?: boolean;
  languageCorrect?: boolean;
}

export interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties: {
    name?: string;
    isoA3?: string;
    country?: CountryEntry;
  };
  geometry: GeoJSON.Geometry;
}
