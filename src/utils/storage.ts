import type { CountryEntry } from '../types/geo';
import defaultCountries from '../data/countries.json';

const STORAGE_KEY = 'geoglobe_mnemonics_v1';

export type MnemonicMap = Record<string, string>;

export function loadSavedMnemonics(): MnemonicMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as MnemonicMap;
    }
  } catch {
    // Ignore storage errors (e.g., private browsing quota)
  }
  return {};
}

export function saveMnemonics(map: MnemonicMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function mergeCountriesWithSaved(
  baseCountries: CountryEntry[],
  saved: MnemonicMap
): CountryEntry[] {
  return baseCountries.map((country) => ({
    ...country,
    mnemonic:
      typeof saved[country.id] === 'string'
        ? saved[country.id]
        : country.mnemonic,
  }));
}

export async function loadCountriesDataset(): Promise<CountryEntry[]> {
  const saved = loadSavedMnemonics();
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}countries_data.json`, {
      cache: 'no-cache',
    });
    if (res.ok) {
      const json = (await res.json()) as CountryEntry[];
      if (Array.isArray(json) && json.length > 0) {
        return mergeCountriesWithSaved(json, saved);
      }
    }
  } catch {
    // Fall back to bundled src/data/countries.json when offline
  }
  return mergeCountriesWithSaved(defaultCountries as CountryEntry[], saved);
}

export function exportCountriesJson(countries: CountryEntry[]): void {
  const formatted = JSON.stringify(countries, null, 2);
  const blob = new Blob([formatted], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'countries_data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
