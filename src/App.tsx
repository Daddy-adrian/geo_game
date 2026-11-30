import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import defaultCountries from './data/countries.json';
import type {
  CountryEntry,
  QuestionStep,
  QuizConfig,
  QuizPhase,
  RoundResult,
} from './types/geo';
import {
  buildCapitalChoices,
  buildCountryChoices,
  buildLanguageChoices,
  computeBoundingView,
  formatLanguageLabel,
  getCountriesForConfig,
  shuffle,
} from './utils/quizEngine';
import {
  loadCountriesDataset,
  loadSavedMnemonics,
  saveMnemonics,
} from './utils/storage';
import { buildWorldFeatures } from './utils/worldGeo';
import { GlobeView, type CameraTarget } from './components/GlobeView';
import { SetupSheet } from './components/SetupSheet';
import { QuizHUD } from './components/QuizHUD';
import { SummarySheet } from './components/SummarySheet';
import { MnemonicEditorModal } from './components/MnemonicEditorModal';

const INITIAL_CONFIG: QuizConfig = {
  scope: 'cluster',
  continent: 'Europe',
  cluster: 'Iberian & Western Med',
  direction: 'name-to-globe',
  depth: 'country-capital',
};

export default function App() {
  const [countries, setCountries] = useState<CountryEntry[]>(
    () => defaultCountries as CountryEntry[]
  );
  const [config, setConfig] = useState<QuizConfig>(INITIAL_CONFIG);
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [mnemonicsOpen, setMnemonicsOpen] = useState(false);

  // Quiz state
  const [queue, setQueue] = useState<CountryEntry[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [step, setStep] = useState<QuestionStep>('country');
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [lastWrongName, setLastWrongName] = useState<string | null>(null);
  const [wrongCountryId, setWrongCountryId] = useState<string | null>(null);
  const [revealedCountryId, setRevealedCountryId] = useState<string | null>(
    null
  );
  const [countryOutcome, setCountryOutcome] = useState<
    'pending' | 'correct' | 'failed'
  >('pending');
  const [capitalOutcome, setCapitalOutcome] = useState<
    'pending' | 'correct' | 'wrong'
  >('pending');
  const [languageOutcome, setLanguageOutcome] = useState<
    'pending' | 'correct' | 'wrong'
  >('pending');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  const [countryChoices, setCountryChoices] = useState<CountryEntry[]>([]);
  const [capitalChoices, setCapitalChoices] = useState<string[]>([]);
  const [languageChoices, setLanguageChoices] = useState<string[]>([]);

  const [cameraTarget, setCameraTarget] = useState<CameraTarget>({
    lat: 43.5,
    lng: 3.5,
    altitude: 1.25,
    id: 0,
  });

  const wrongFlashTimer = useRef<number | null>(null);

  // Load countries_data.json + localStorage/IndexedDB mnemonics on mount
  useEffect(() => {
    let active = true;
    loadCountriesDataset().then((loaded) => {
      if (active) setCountries(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // Build GeoJSON polygon features linked to current countries state
  const features = useMemo(() => buildWorldFeatures(countries), [countries]);

  // Keep current country always synced with latest mnemonic edits
  const currentCountry = useMemo(() => {
    const qItem = queue[questionIndex];
    if (!qItem) return null;
    return countries.find((c) => c.id === qItem.id) ?? qItem;
  }, [countries, queue, questionIndex]);

  const scopeCountries = useMemo(
    () => getCountriesForConfig(countries, config),
    [countries, config]
  );

  const scopeIds = useMemo(
    () => new Set(scopeCountries.map((c) => c.id)),
    [scopeCountries]
  );

  const focusScope = useCallback(
    (list: CountryEntry[], isCluster: boolean) => {
      const view = computeBoundingView(list, isCluster);
      setCameraTarget({ ...view, id: Date.now() });
    },
    []
  );

  // Smoothly frame selected cluster or continent while in Setup
  useEffect(() => {
    if (phase === 'setup') {
      focusScope(scopeCountries, config.scope === 'cluster');
    }
  }, [phase, config.scope, config.continent, config.cluster, scopeCountries, focusScope]);

  const clearTimers = () => {
    if (wrongFlashTimer.current !== null) {
      window.clearTimeout(wrongFlashTimer.current);
      wrongFlashTimer.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  const prepareQuestion = useCallback(
    (
      target: CountryEntry,
      all: CountryEntry[],
      activeConfig: QuizConfig,
      activeScopeList: CountryEntry[]
    ) => {
      clearTimers();
      setStep('country');
      setAttemptsUsed(0);
      setLastWrongName(null);
      setWrongCountryId(null);
      setRevealedCountryId(null);
      setCountryOutcome('pending');
      setCapitalOutcome('pending');
      setLanguageOutcome('pending');
      setSelectedChoice(null);
      setHintVisible(false);

      setCountryChoices(buildCountryChoices(target, all));
      setCapitalChoices(buildCapitalChoices(target, all));
      setLanguageChoices(buildLanguageChoices(target, all));

      if (activeConfig.direction === 'globe-to-choice') {
        setCameraTarget({
          lat: target.lat,
          lng: target.lng,
          altitude: activeConfig.scope === 'cluster' ? 1.05 : 1.35,
          id: Date.now(),
        });
      } else {
        const view = computeBoundingView(
          activeScopeList,
          activeConfig.scope === 'cluster'
        );
        setCameraTarget({ ...view, id: Date.now() });
      }
    },
    []
  );

  const startQuiz = () => {
    const pool = getCountriesForConfig(countries, config);
    if (pool.length === 0) return;
    const shuffled = shuffle(pool);
    setQueue(shuffled);
    setQuestionIndex(0);
    setScore(0);
    setResults([]);
    setCompletedIds(new Set());
    setPhase('playing');
    prepareQuestion(shuffled[0], countries, config, pool);
  };

  const recordResultAndReveal = (
    target: CountryEntry,
    cCorrect: boolean,
    cAttempts: number,
    capCorrect?: boolean,
    langCorrect?: boolean
  ) => {
    setCompletedIds((prev) => new Set(prev).add(target.id));
    setResults((prev) => [
      ...prev,
      {
        country: target,
        countryCorrect: cCorrect,
        countryAttempts: cAttempts,
        capitalCorrect: capCorrect,
        languageCorrect: langCorrect,
      },
    ]);
    setStep('reveal');
  };

  const advanceAfterCountryAnswered = (
    target: CountryEntry,
    cCorrect: boolean,
    cAttempts: number
  ) => {
    setRevealedCountryId(target.id);
    setCameraTarget({
      lat: target.lat,
      lng: target.lng,
      altitude: 1.05,
      id: Date.now(),
    });

    if (config.depth === 'country-capital' || config.depth === 'all-in-one') {
      setStep('capital');
      return;
    }
    if (config.depth === 'country-language') {
      setStep('language');
      return;
    }
    recordResultAndReveal(target, cCorrect, cAttempts);
  };

  // Name -> Tap Globe handler (2 failed tries rule)
  const handleCountryTap = (
    tapped: CountryEntry | null,
    fallbackName?: string
  ) => {
    if (
      phase !== 'playing' ||
      step !== 'country' ||
      config.direction !== 'name-to-globe' ||
      !currentCountry
    ) {
      return;
    }

    const nextAttempts = attemptsUsed + 1;
    setAttemptsUsed(nextAttempts);

    if (tapped && tapped.id === currentCountry.id) {
      setCountryOutcome('correct');
      setLastWrongName(null);
      setWrongCountryId(null);
      setScore((s) => s + (nextAttempts === 1 ? 2 : 1));
      advanceAfterCountryAnswered(currentCountry, true, nextAttempts);
      return;
    }

    // Wrong tap: briefly highlight tapped country in red
    const tappedName = tapped?.name ?? fallbackName ?? 'another territory';
    setLastWrongName(tappedName);
    setWrongCountryId(tapped?.id ?? null);
    if (wrongFlashTimer.current !== null) {
      window.clearTimeout(wrongFlashTimer.current);
    }
    wrongFlashTimer.current = window.setTimeout(() => {
      setWrongCountryId(null);
    }, 950);

    // After 2 failed attempts: highlight true country, zoom/focus, show mnemonic, wait for "Next"
    if (nextAttempts >= 2) {
      setCountryOutcome('failed');
      setRevealedCountryId(currentCountry.id);
      setCameraTarget({
        lat: currentCountry.lat,
        lng: currentCountry.lng,
        altitude: 1.0,
        id: Date.now(),
      });
      recordResultAndReveal(currentCountry, false, nextAttempts);
    }
  };

  // Globe -> Multiple Choice handler
  const handleSelectCountryChoice = (choice: CountryEntry) => {
    if (
      phase !== 'playing' ||
      step !== 'country' ||
      config.direction !== 'globe-to-choice' ||
      !currentCountry
    ) {
      return;
    }
    const isCorrect = choice.id === currentCountry.id;
    setCountryOutcome(isCorrect ? 'correct' : 'failed');
    setAttemptsUsed(1);
    if (isCorrect) {
      setScore((s) => s + 2);
    }
    advanceAfterCountryAnswered(currentCountry, isCorrect, 1);
  };

  // Follow-up: Capital (waits for user to actively press Next)
  const handleSelectCapitalChoice = (capital: string) => {
    if (step !== 'capital' || capitalOutcome !== 'pending' || !currentCountry) {
      return;
    }
    const isCorrect = capital === currentCountry.capital;
    setSelectedChoice(capital);
    setCapitalOutcome(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleAdvanceAfterCapital = () => {
    if (step !== 'capital' || capitalOutcome === 'pending' || !currentCountry) {
      return;
    }
    setSelectedChoice(null);
    if (config.depth === 'all-in-one') {
      setStep('language');
    } else {
      recordResultAndReveal(
        currentCountry,
        countryOutcome === 'correct',
        attemptsUsed,
        capitalOutcome === 'correct',
        undefined
      );
    }
  };

  // Follow-up: Language (waits for user to actively press Next)
  const handleSelectLanguageChoice = (language: string) => {
    if (
      step !== 'language' ||
      languageOutcome !== 'pending' ||
      !currentCountry
    ) {
      return;
    }
    const correctLabel = formatLanguageLabel(currentCountry.languages);
    const isCorrect = language === correctLabel;
    setSelectedChoice(language);
    setLanguageOutcome(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleAdvanceAfterLanguage = () => {
    if (
      step !== 'language' ||
      languageOutcome === 'pending' ||
      !currentCountry
    ) {
      return;
    }
    setSelectedChoice(null);
    recordResultAndReveal(
      currentCountry,
      countryOutcome === 'correct',
      attemptsUsed,
      config.depth === 'all-in-one' ? capitalOutcome === 'correct' : undefined,
      languageOutcome === 'correct'
    );
  };

  const handleNextQuestion = () => {
    const nextIdx = questionIndex + 1;
    if (nextIdx >= queue.length) {
      setPhase('summary');
      focusScope(scopeCountries, config.scope === 'cluster');
      return;
    }
    setQuestionIndex(nextIdx);
    prepareQuestion(queue[nextIdx], countries, config, scopeCountries);
  };

  const handleUpdateMnemonic = (countryId: string, mnemonic: string) => {
    setCountries((prev) =>
      prev.map((c) => (c.id === countryId ? { ...c, mnemonic } : c))
    );
    const saved = loadSavedMnemonics();
    saved[countryId] = mnemonic;
    saveMnemonics(saved);
  };

  const handleImportCountries = (imported: CountryEntry[]) => {
    const mapById = new Map(imported.map((c) => [c.id, c.mnemonic ?? '']));
    const nextSaved = loadSavedMnemonics();
    setCountries((prev) =>
      prev.map((c) => {
        if (mapById.has(c.id)) {
          const m = mapById.get(c.id) ?? '';
          nextSaved[c.id] = m;
          return { ...c, mnemonic: m };
        }
        return c;
      })
    );
    saveMnemonics(nextSaved);
  };

  const mysteryCountryId =
    phase === 'playing' &&
    step === 'country' &&
    config.direction === 'globe-to-choice' &&
    currentCountry
      ? currentCountry.id
      : null;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#070b14]">
      <GlobeView
        features={features}
        scopeIds={scopeIds}
        completedIds={completedIds}
        mysteryCountryId={mysteryCountryId}
        revealedCountryId={revealedCountryId}
        wrongCountryId={wrongCountryId}
        cameraTarget={cameraTarget}
        interactive={
          phase === 'playing' &&
          step === 'country' &&
          config.direction === 'name-to-globe'
        }
        onCountryTap={handleCountryTap}
      />

      {phase === 'setup' && (
        <SetupSheet
          countries={countries}
          config={config}
          onChangeConfig={setConfig}
          onStart={startQuiz}
          onOpenMnemonics={() => setMnemonicsOpen(true)}
        />
      )}

      {phase === 'playing' && currentCountry && (
        <QuizHUD
          config={config}
          currentCountry={currentCountry}
          questionIndex={questionIndex}
          totalQuestions={queue.length}
          score={score}
          step={step}
          attemptsUsed={attemptsUsed}
          lastWrongName={lastWrongName}
          countryOutcome={countryOutcome}
          capitalOutcome={capitalOutcome}
          languageOutcome={languageOutcome}
          hintVisible={hintVisible}
          countryChoices={countryChoices}
          capitalChoices={capitalChoices}
          languageChoices={languageChoices}
          selectedChoice={selectedChoice}
          onToggleHint={() => setHintVisible((v) => !v)}
          onSelectCountryChoice={handleSelectCountryChoice}
          onSelectCapitalChoice={handleSelectCapitalChoice}
          onAdvanceAfterCapital={handleAdvanceAfterCapital}
          onSelectLanguageChoice={handleSelectLanguageChoice}
          onAdvanceAfterLanguage={handleAdvanceAfterLanguage}
          onNext={handleNextQuestion}
          onRecenter={() => {
            if (mysteryCountryId && currentCountry) {
              setCameraTarget({
                lat: currentCountry.lat,
                lng: currentCountry.lng,
                altitude: 1.1,
                id: Date.now(),
              });
            } else {
              focusScope(scopeCountries, config.scope === 'cluster');
            }
          }}
          onExit={() => {
            clearTimers();
            setPhase('setup');
          }}
          onOpenMnemonics={() => setMnemonicsOpen(true)}
        />
      )}

      {phase === 'summary' && (
        <SummarySheet
          config={config}
          results={results}
          onPlayAgain={startQuiz}
          onBackToSetup={() => setPhase('setup')}
        />
      )}

      <MnemonicEditorModal
        open={mnemonicsOpen}
        countries={countries}
        onClose={() => setMnemonicsOpen(false)}
        onUpdateMnemonic={handleUpdateMnemonic}
        onImportCountries={handleImportCountries}
      />
    </main>
  );
}
