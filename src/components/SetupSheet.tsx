import { useMemo } from 'react';
import {
  BookOpen,
  Compass,
  Globe2,
  Layers,
  MapPin,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  CONTINENTS,
  type Continent,
  type CountryEntry,
  type QuizConfig,
  type QuizDepth,
  type QuizDirection,
  type QuizScope,
} from '../types/geo';
import { getClustersForContinent } from '../utils/quizEngine';

interface SetupSheetProps {
  countries: CountryEntry[];
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onStart: () => void;
  onOpenMnemonics: () => void;
}

const DEPTH_OPTIONS: { value: QuizDepth; label: string; sub: string }[] = [
  { value: 'country', label: 'Country Only', sub: 'Name & location' },
  { value: 'country-capital', label: '+ Capital', sub: '2-step recall' },
  { value: 'country-language', label: '+ Language', sub: '2-step recall' },
  { value: 'all-in-one', label: 'All-in-One', sub: 'Country + Cap + Lang' },
];

export function SetupSheet({
  countries,
  config,
  onChangeConfig,
  onStart,
  onOpenMnemonics,
}: SetupSheetProps) {
  const clusters = useMemo(
    () => getClustersForContinent(countries, config.continent),
    [countries, config.continent]
  );

  const selectedCount = useMemo(() => {
    if (config.scope === 'cluster') {
      return clusters.find((c) => c.name === config.cluster)?.count ?? 0;
    }
    return countries.filter((c) => c.continent === config.continent).length;
  }, [clusters, config.cluster, config.continent, config.scope, countries]);

  const filledMnemonics = useMemo(
    () => countries.filter((c) => c.mnemonic.trim().length > 0).length,
    [countries]
  );

  const handleContinentSelect = (continent: Continent) => {
    const nextClusters = getClustersForContinent(countries, continent);
    onChangeConfig({
      ...config,
      continent,
      cluster: nextClusters[0]?.name ?? '',
    });
  };

  const handleScopeSelect = (scope: QuizScope) => {
    onChangeConfig({ ...config, scope });
  };

  const handleDirectionSelect = (direction: QuizDirection) => {
    onChangeConfig({ ...config, direction });
  };

  const handleDepthSelect = (depth: QuizDepth) => {
    onChangeConfig({ ...config, depth });
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Bar below Dynamic Island */}
      <header className="pointer-events-auto pt-safe px-safe flex items-center justify-between gap-2">
        <div className="glass-panel flex items-center gap-2 rounded-full px-3.5 py-2">
          <Globe2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight text-slate-50">
            GeoGlobe
          </span>
          <span className="text-[11px] text-slate-400">3D Quiz</span>
        </div>

        <button
          type="button"
          onClick={onOpenMnemonics}
          className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-sky-300 active:scale-95 transition"
          style={{ minBlockSize: '44px' }}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Mnemonics</span>
          {filledMnemonics > 0 && (
            <span className="rounded-full bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
              {filledMnemonics}
            </span>
          )}
        </button>
      </header>

      {/* Bottom Setup Sheet in Thumb Zone */}
      <section
        aria-label="Quiz setup"
        className="pointer-events-auto glass-panel mx-auto w-full max-w-[460px] rounded-t-3xl border-x-0 border-b-0 px-4 pt-4 pb-safe shadow-2xl"
      >
        <div className="max-h-[54dvh] overflow-y-auto scroller space-y-3.5 pr-0.5">
          {/* 1. Scope Level */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                Scope
              </span>
              <div className="inline-flex rounded-xl bg-slate-900/90 p-0.5 border border-slate-800">
                {(
                  [
                    ['cluster', 'Cluster (5–7)'],
                    ['continent', 'Continent'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleScopeSelect(val)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      config.scope === val
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300'
                    }`}
                    style={{ minBlockSize: '34px' }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Continent pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {CONTINENTS.map((cont) => {
                const active = config.continent === cont;
                return (
                  <button
                    key={cont}
                    type="button"
                    onClick={() => handleContinentSelect(cont)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                      active
                        ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300'
                    }`}
                    style={{ minBlockSize: '38px' }}
                  >
                    {cont}
                  </button>
                );
              })}
            </div>

            {/* 5-7 Country Cluster Selector */}
            {config.scope === 'cluster' && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {clusters.map((cl) => {
                  const active = config.cluster === cl.name;
                  return (
                    <button
                      key={cl.name}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, cluster: cl.name })
                      }
                      className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100'
                          : 'border-slate-800 bg-slate-900/75 text-slate-300'
                      }`}
                      style={{ minBlockSize: '44px' }}
                    >
                      <div className="text-xs font-semibold leading-snug">
                        {cl.name}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {cl.count} countries
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Quiz Direction */}
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              Direction
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDirectionSelect('name-to-globe')}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  config.direction === 'name-to-globe'
                    ? 'border-sky-400/80 bg-sky-500/20 text-slate-50'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                  Name → Tap Globe
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Pinpoint · 2 tries
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDirectionSelect('globe-to-choice')}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  config.direction === 'globe-to-choice'
                    ? 'border-sky-400/80 bg-sky-500/20 text-slate-50'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  Globe → 4 Choices
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Mystery highlight
                </div>
              </button>
            </div>
          </div>

          {/* 3. Quiz Content / Depth */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Depth
            </span>
            <div className="grid grid-cols-2 gap-2">
              {DEPTH_OPTIONS.map((opt) => {
                const active = config.depth === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleDepthSelect(opt.value)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-emerald-400/75 bg-emerald-500/15 text-emerald-50'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] text-slate-400">{opt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Primary CTA in thumb zone (>= 48px) */}
        <div className="mt-3.5">
          <button
            type="button"
            onClick={onStart}
            disabled={selectedCount === 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-400 px-4 py-3.5 text-base font-bold text-slate-950 shadow-lg shadow-sky-500/20 active:scale-[0.99] disabled:opacity-40 transition"
            style={{ minBlockSize: '52px' }}
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            <span>
              Start Quiz ({selectedCount}{' '}
              {selectedCount === 1 ? 'country' : 'countries'})
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
