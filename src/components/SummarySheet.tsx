import { CheckCircle2, RotateCcw, SlidersHorizontal, Trophy, XCircle } from 'lucide-react';
import type { QuizConfig, RoundResult } from '../types/geo';

interface SummarySheetProps {
  config: QuizConfig;
  results: RoundResult[];
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}

export function SummarySheet({
  config,
  results,
  onPlayAgain,
  onBackToSetup,
}: SummarySheetProps) {
  const total = results.length;
  const countryCorrectCount = results.filter((r) => r.countryCorrect).length;
  const capitalResults = results.filter((r) => r.capitalCorrect !== undefined);
  const capitalCorrectCount = capitalResults.filter((r) => r.capitalCorrect).length;
  const languageResults = results.filter((r) => r.languageCorrect !== undefined);
  const languageCorrectCount = languageResults.filter(
    (r) => r.languageCorrect
  ).length;

  const pct = total > 0 ? Math.round((countryCorrectCount / total) * 100) : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end p-safe">
      <div className="pointer-events-auto glass-panel mx-auto w-full max-w-[460px] rounded-t-3xl border-x-0 border-b-0 px-4 pt-5 pb-safe shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-50">
              Round Complete · {pct}%
            </h1>
            <p className="text-xs text-slate-400">
              {config.scope === 'cluster' ? config.cluster : config.continent} ·{' '}
              {countryCorrectCount}/{total} countries found
            </p>
          </div>
        </div>

        {/* Stat pills */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Countries
            </div>
            <div className="text-base font-bold text-emerald-300">
              {countryCorrectCount}/{total}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Capitals
            </div>
            <div className="text-base font-bold text-sky-300">
              {capitalResults.length > 0
                ? `${capitalCorrectCount}/${capitalResults.length}`
                : '—'}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Languages
            </div>
            <div className="text-base font-bold text-amber-300">
              {languageResults.length > 0
                ? `${languageCorrectCount}/${languageResults.length}`
                : '—'}
            </div>
          </div>
        </div>

        {/* Country breakdown list */}
        <div className="scroller max-h-[34dvh] overflow-y-auto space-y-2 pr-0.5">
          {results.map((r) => (
            <div
              key={r.country.id}
              className="flex items-start justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-100">
                  {r.country.name}
                </div>
                <div className="text-xs text-slate-400">
                  {r.country.capital} · {r.country.languages.join(', ')}
                </div>
                {r.country.mnemonic.trim() && (
                  <p className="mt-1 text-xs text-sky-200/90">
                    “{r.country.mnemonic}”
                  </p>
                )}
              </div>
              {r.countryCorrect ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5"
                  aria-label="Correct"
                />
              ) : (
                <XCircle
                  className="h-5 w-5 shrink-0 text-rose-400 mt-0.5"
                  aria-label="Missed"
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-sm font-semibold text-slate-100 active:scale-[0.98] transition"
            style={{ minBlockSize: '52px' }}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Setup</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-400 px-4 py-3.5 text-sm font-bold text-slate-950 active:scale-[0.98] transition"
            style={{ minBlockSize: '52px' }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
