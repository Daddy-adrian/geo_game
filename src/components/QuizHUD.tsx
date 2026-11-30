import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crosshair,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import type { CountryEntry, QuestionStep, QuizConfig } from '../types/geo';
import { formatLanguageLabel } from '../utils/quizEngine';

interface QuizHUDProps {
  config: QuizConfig;
  currentCountry: CountryEntry;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  step: QuestionStep;
  attemptsUsed: number;
  lastWrongName: string | null;
  countryOutcome: 'pending' | 'correct' | 'failed';
  capitalOutcome: 'pending' | 'correct' | 'wrong';
  languageOutcome: 'pending' | 'correct' | 'wrong';
  hintVisible: boolean;
  countryChoices: CountryEntry[];
  capitalChoices: string[];
  languageChoices: string[];
  selectedChoice: string | null;
  onToggleHint: () => void;
  onSelectCountryChoice: (country: CountryEntry) => void;
  onSelectCapitalChoice: (capital: string) => void;
  onAdvanceAfterCapital: () => void;
  onSelectLanguageChoice: (language: string) => void;
  onAdvanceAfterLanguage: () => void;
  onNext: () => void;
  onRecenter: () => void;
  onExit: () => void;
  onOpenMnemonics: () => void;
}

export function QuizHUD({
  config,
  currentCountry,
  questionIndex,
  totalQuestions,
  score,
  step,
  attemptsUsed,
  lastWrongName,
  countryOutcome,
  capitalOutcome,
  languageOutcome,
  hintVisible,
  countryChoices,
  capitalChoices,
  languageChoices,
  selectedChoice,
  onToggleHint,
  onSelectCountryChoice,
  onSelectCapitalChoice,
  onAdvanceAfterCapital,
  onSelectLanguageChoice,
  onAdvanceAfterLanguage,
  onNext,
  onRecenter,
  onExit,
  onOpenMnemonics,
}: QuizHUDProps) {
  const hasMnemonic = currentCountry.mnemonic.trim().length > 0;
  const scopeLabel =
    config.scope === 'cluster' ? config.cluster : config.continent;
  const isLastQuestion = questionIndex + 1 >= totalQuestions;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Safe-Area HUD */}
      <div className="pt-safe px-safe space-y-2">
        <div className="pointer-events-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label="Back to quiz setup"
            className="glass-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-100 active:scale-95 transition"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="glass-panel flex items-center gap-2 rounded-full px-3.5 py-2 min-w-0">
            <span className="truncate text-xs font-medium text-slate-300 max-w-[140px]">
              {scopeLabel}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs font-bold text-sky-300 shrink-0">
              {questionIndex + 1}/{totalQuestions}
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 shrink-0">
              {score} pts
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRecenter}
              aria-label="Recenter globe"
              className="glass-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-200 active:scale-95 transition"
            >
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenMnemonics}
              aria-label="Open mnemonics editor"
              className="glass-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sky-300 active:scale-95 transition"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Prompt Pill */}
        {step === 'country' && (
          <div className="pointer-events-auto mx-auto max-w-[380px] glass-panel rounded-2xl px-4 py-3 text-center shadow-lg">
            {config.direction === 'name-to-globe' ? (
              <>
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                  <span>Tap on 3D Globe</span>
                  <span
                    className={
                      attemptsUsed > 0 ? 'text-rose-300 font-semibold' : ''
                    }
                  >
                    Tries: {attemptsUsed}/2
                  </span>
                </div>
                <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-50">
                  {currentCountry.name}
                </div>
                {lastWrongName && (
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-rose-500/20 border border-rose-500/40 px-2.5 py-0.5 text-xs font-medium text-rose-200">
                    <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      You tapped {lastWrongName} ({attemptsUsed}/2)
                    </span>
                  </div>
                )}
                {hintVisible && hasMnemonic && (
                  <div className="mt-2 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-2 text-xs text-amber-100 text-left">
                    <span className="font-semibold text-amber-300">Hint: </span>
                    {currentCountry.mnemonic}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Mystery Country Highlighted
                </div>
                <div className="mt-0.5 text-sm font-medium text-slate-200">
                  Identify the highlighted country on the globe
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Thumb-Zone Action Panel */}
      <div className="pointer-events-auto mx-auto w-full max-w-[460px] px-safe pb-safe">
        {/* Step 1A: Name -> Tap Globe helper bar */}
        {step === 'country' && config.direction === 'name-to-globe' && (
          <div className="glass-panel flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5">
            <span className="text-xs text-slate-300">
              Pinch to zoom · Drag to rotate · Tap country
            </span>
            {hasMnemonic && (
              <button
                type="button"
                onClick={onToggleHint}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  hintVisible
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                }`}
                style={{ minBlockSize: '44px' }}
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                <span>{hintVisible ? 'Hide Hint' : 'Mnemonic Hint'}</span>
              </button>
            )}
          </div>
        )}

        {/* Step 1B: Globe -> 4 Multiple Choice */}
        {step === 'country' && config.direction === 'globe-to-choice' && (
          <div className="glass-panel rounded-3xl p-3.5 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {countryChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSelectCountryChoice(choice)}
                  className="rounded-2xl border border-slate-700/90 bg-slate-900/95 px-3 py-3 text-sm font-semibold text-slate-50 active:scale-[0.98] hover:border-sky-400/70 transition"
                  style={{ minBlockSize: '52px' }}
                >
                  {choice.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Capital Follow-up */}
        {step === 'capital' && (
          <div className="glass-panel rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  Step 2 · Capital City
                </div>
                <div className="text-base font-bold text-slate-50">
                  Capital of {currentCountry.name}?
                </div>
              </div>
              {countryOutcome === 'correct' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Country
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {capitalChoices.map((cap) => {
                const isSelected = selectedChoice === cap;
                const isCorrect = cap === currentCountry.capital;
                let style =
                  'border-slate-700/90 bg-slate-900/95 text-slate-50';
                if (capitalOutcome !== 'pending') {
                  if (isCorrect) {
                    style =
                      'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-500/25 text-rose-100';
                  } else {
                    style = 'border-slate-800 bg-slate-900/50 text-slate-500';
                  }
                }
                return (
                  <button
                    key={cap}
                    type="button"
                    disabled={capitalOutcome !== 'pending'}
                    onClick={() => onSelectCapitalChoice(cap)}
                    className={`rounded-2xl border px-3 py-3 text-sm font-semibold active:scale-[0.98] transition ${style}`}
                    style={{ minBlockSize: '52px' }}
                  >
                    {cap}
                  </button>
                );
              })}
            </div>

            {capitalOutcome !== 'pending' && (
              <div className="space-y-2.5 pt-1">
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    capitalOutcome === 'correct'
                      ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/35'
                      : 'bg-rose-500/15 text-rose-200 border border-rose-400/35'
                  }`}
                >
                  {capitalOutcome === 'correct' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Correct! {currentCountry.capital}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Incorrect — Capital is {currentCountry.capital}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onAdvanceAfterCapital}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-400 px-4 py-3.5 text-base font-bold text-slate-950 active:scale-[0.99] transition"
                  style={{ minBlockSize: '52px' }}
                >
                  <span>
                    {config.depth === 'all-in-one'
                      ? 'Next: Language'
                      : 'Next'}
                  </span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Language Follow-up */}
        {step === 'language' && (
          <div className="glass-panel rounded-3xl p-4 space-y-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                {config.depth === 'all-in-one' ? 'Step 3' : 'Step 2'} · Primary
                Language
              </div>
              <div className="text-base font-bold text-slate-50">
                Language of {currentCountry.name}?
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {languageChoices.map((lang) => {
                const correctLabel = formatLanguageLabel(
                  currentCountry.languages
                );
                const isSelected = selectedChoice === lang;
                const isCorrect = lang === correctLabel;
                let style =
                  'border-slate-700/90 bg-slate-900/95 text-slate-50';
                if (languageOutcome !== 'pending') {
                  if (isCorrect) {
                    style =
                      'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-500/25 text-rose-100';
                  } else {
                    style = 'border-slate-800 bg-slate-900/50 text-slate-500';
                  }
                }
                return (
                  <button
                    key={lang}
                    type="button"
                    disabled={languageOutcome !== 'pending'}
                    onClick={() => onSelectLanguageChoice(lang)}
                    className={`rounded-2xl border px-3 py-3 text-sm font-semibold active:scale-[0.98] transition ${style}`}
                    style={{ minBlockSize: '52px' }}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            {languageOutcome !== 'pending' && (
              <div className="space-y-2.5 pt-1">
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    languageOutcome === 'correct'
                      ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/35'
                      : 'bg-rose-500/15 text-rose-200 border border-rose-400/35'
                  }`}
                >
                  {languageOutcome === 'correct' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Correct! {formatLanguageLabel(currentCountry.languages)}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Incorrect — Primary language:{' '}
                        {formatLanguageLabel(currentCountry.languages)}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onAdvanceAfterLanguage}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-400 px-4 py-3.5 text-base font-bold text-slate-950 active:scale-[0.99] transition"
                  style={{ minBlockSize: '52px' }}
                >
                  <span>Next</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Reveal & Mnemonic Card (waits for user to tap Next) */}
        {step === 'reveal' && (
          <div className="glass-panel rounded-3xl p-4 space-y-3 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-50">
                    {currentCountry.name}
                  </h2>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                    {currentCountry.id}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Capital:{' '}
                  <span className="font-semibold text-slate-100">
                    {currentCountry.capital}
                  </span>{' '}
                  · Language:{' '}
                  <span className="font-semibold text-slate-100">
                    {currentCountry.languages.join(', ')}
                  </span>
                </p>
              </div>

              {countryOutcome === 'correct' ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Correct
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/20 border border-rose-400/40 px-2.5 py-1 text-xs font-semibold text-rose-200">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {config.direction === 'name-to-globe'
                    ? '2/2 Tries'
                    : 'Revealed'}
                </span>
              )}
            </div>

            {/* Personal Mnemonic Box */}
            {hasMnemonic ? (
              <div className="rounded-2xl bg-sky-500/12 border border-sky-400/30 px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                  Your Mnemonic
                </div>
                <p className="mt-0.5 text-sm text-slate-100 leading-snug">
                  {currentCountry.mnemonic}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenMnemonics}
                className="flex w-full items-center justify-between rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-3.5 py-2.5 text-left text-xs text-slate-400 hover:border-sky-400/50 transition"
                style={{ minBlockSize: '44px' }}
              >
                <span>No mnemonic yet for {currentCountry.name}</span>
                <span className="font-semibold text-sky-300">+ Write one</span>
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 py-3.5 text-base font-bold text-slate-950 shadow-lg shadow-emerald-500/20 active:scale-[0.99] transition"
              style={{ minBlockSize: '52px' }}
            >
              <span>{isLastQuestion ? 'See Round Summary' : 'Next Country'}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
