import type { CountryEntry } from '../types/geo';
import defaultCountries from '../data/countries.json';

const STORAGE_KEY = 'geoglobe_mnemonics_v1';
const IDB_NAME = 'geoglobe_storage_v1';
const IDB_STORE = 'kv';
const IDB_KEY = 'mnemonics';

export type MnemonicMap = Record<string, string>;

let persistRequested = false;

export async function requestPersistentStorage(): Promise<boolean> {
  if (persistRequested) return true;
  persistRequested = true;
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      return await navigator.storage.persist();
    }
  } catch {
    // Progressive enhancement
  }
  return false;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readIdbMnemonics(): Promise<MnemonicMap> {
  const db = await openDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result;
        resolve(val && typeof val === 'object' ? (val as MnemonicMap) : {});
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

async function writeIdbMnemonics(map: MnemonicMap): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(map, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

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
  void writeIdbMnemonics(map);
  void requestPersistentStorage();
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
  void requestPersistentStorage();

  // Read both localStorage and IndexedDB and merge (localStorage wins on conflict,
  // IndexedDB restores if localStorage was cleared)
  const localSaved = loadSavedMnemonics();
  const idbSaved = await readIdbMnemonics();
  const mergedSaved: MnemonicMap = { ...idbSaved, ...localSaved };

  // Keep both stores synchronized if one recovered data
  if (Object.keys(mergedSaved).length > 0) {
    if (Object.keys(localSaved).length < Object.keys(mergedSaved).length) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedSaved));
      } catch {
        // ignore
      }
    }
    if (Object.keys(idbSaved).length < Object.keys(mergedSaved).length) {
      void writeIdbMnemonics(mergedSaved);
    }
  }

  try {
    const res = await fetch(`${import.meta.env.BASE_URL}countries_data.json`, {
      cache: 'no-cache',
    });
    if (res.ok) {
      const json = (await res.json()) as CountryEntry[];
      if (Array.isArray(json) && json.length > 0) {
        return mergeCountriesWithSaved(json, mergedSaved);
      }
    }
  } catch {
    // Fall back to bundled src/data/countries.json when offline
  }
  return mergeCountriesWithSaved(defaultCountries as CountryEntry[], mergedSaved);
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
