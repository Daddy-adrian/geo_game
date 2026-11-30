import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Download, Search, Upload, X } from 'lucide-react';
import { CONTINENTS, type Continent, type CountryEntry } from '../types/geo';
import { exportCountriesJson } from '../utils/storage';

interface MnemonicEditorModalProps {
  open: boolean;
  countries: CountryEntry[];
  onClose: () => void;
  onUpdateMnemonic: (countryId: string, mnemonic: string) => void;
  onImportCountries: (imported: CountryEntry[]) => void;
}

export function MnemonicEditorModal({
  open,
  countries,
  onClose,
  onUpdateMnemonic,
  onImportCountries,
}: MnemonicEditorModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [continentFilter, setContinentFilter] = useState<Continent | 'All'>('All');
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync open prop with native <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Native close event + Safari light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  const filledCount = useMemo(
    () => countries.filter((c) => c.mnemonic.trim().length > 0).length,
    [countries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (continentFilter !== 'All' && c.continent !== continentFilter) {
        return false;
      }
      if (onlyEmpty && c.mnemonic.trim().length > 0) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.cluster.toLowerCase().includes(q) ||
        c.mnemonic.toLowerCase().includes(q)
      );
    });
  }, [countries, continentFilter, onlyEmpty, query]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleExport = () => {
    exportCountriesJson(countries);
    showToast('Exported countries_data.json');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id) {
        onImportCountries(parsed as CountryEntry[]);
        showToast(`Imported ${parsed.length} countries`);
      } else {
        showToast('Invalid countries_data.json format');
      }
    } catch {
      showToast('Could not parse JSON file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="mnemonic-dialog"
      aria-labelledby="mnemonics-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              id="mnemonics-dialog-title"
              className="text-base font-semibold text-slate-50 leading-tight"
            >
              Personal Mnemonics
            </h1>
            <p className="text-xs text-slate-400">
              {filledCount} / {countries.length} written · Saved locally
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mnemonics editor"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800/90 text-slate-200 active:scale-95 transition"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-2.5 border-b border-slate-800/80 px-4 py-3 bg-slate-950/50">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country, capital, cluster, or hook..."
            aria-label="Search countries and mnemonics"
            className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-10 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {(['All', ...CONTINENTS] as const).map((cont) => {
            const active = continentFilter === cont;
            return (
              <button
                key={cont}
                type="button"
                onClick={() => setContinentFilter(cont)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                }`}
                style={{ minBlockSize: '36px' }}
              >
                {cont}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOnlyEmpty((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
              onlyEmpty
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-900 text-slate-300'
            }`}
            style={{ minBlockSize: '36px' }}
          >
            {onlyEmpty ? 'Showing empty only' : 'Filter: Empty only'}
          </button>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 active:scale-95 transition"
              style={{ minBlockSize: '36px' }}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 active:scale-95 transition"
              style={{ minBlockSize: '36px' }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
          </div>
        </div>

        {toast && (
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-300">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Country list */}
      <div className="scroller flex-1 overflow-y-auto px-4 py-3 space-y-3 pb-safe">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No countries match your filter.
          </p>
        ) : (
          filtered.map((country) => (
            <div
              key={country.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-100">
                      {country.name}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      {country.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {country.cluster} · Capital: {country.capital} ·{' '}
                    {country.languages.join(', ')}
                  </p>
                </div>
                {country.mnemonic.trim() ? (
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    Saved
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                    Empty
                  </span>
                )}
              </div>

              <textarea
                value={country.mnemonic}
                onChange={(e) => onUpdateMnemonic(country.id, e.target.value)}
                rows={2}
                placeholder={`Write your memory sentence for ${country.name}...`}
                aria-label={`Mnemonic for ${country.name}`}
                className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
              />
            </div>
          ))
        )}
      </div>
    </dialog>
  );
}
