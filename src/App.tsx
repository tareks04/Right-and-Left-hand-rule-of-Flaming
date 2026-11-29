import { useCallback, useEffect, useState } from 'react';
import { BookOpen, GraduationCap, Sliders } from 'lucide-react';
import { ControlAndChallengeTab } from './components/ControlAndChallengeTab';
import { GuidedLessonTab } from './components/GuidedLessonTab';
import { LabViewport3D } from './components/LabViewport3D';
import { QuizTab } from './components/QuizTab';
import { TopNav } from './components/TopNav';
import { VectorLegend } from './components/VectorLegend';
import { CHALLENGES, CURRICULUM } from './data/curriculum';
import { DEFAULT_SIMULATION_STATE } from './physics/electromagnetism';
import type {
  CameraPreset,
  ChallengeScenario,
  DirectionId,
  Language,
  ModuleId,
  SimulationState,
} from './types/simulation';

type PanelTab = 'controls' | 'guide' | 'quiz';

const MODULE_ORDER: ModuleId[] = [
  'corkscrew',
  'fleming-right',
  'fleming-left',
  'fields-lorentz',
];

export default function App() {
  const [simState, setSimState] = useState<SimulationState>(DEFAULT_SIMULATION_STATE);
  const [lang, setLang] = useState<Language>('bn');
  const [panelTab, setPanelTab] = useState<PanelTab>('controls');
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraTrigger, setCameraTrigger] = useState(0);

  // Predict the Direction challenge state
  const [activeChallenge, setActiveChallenge] = useState<ChallengeScenario | null>(null);
  const [challengeGuess, setChallengeGuess] = useState<DirectionId | null>(null);
  const [challengeRevealed, setChallengeRevealed] = useState(false);
  const [challengeStreak, setChallengeStreak] = useState(0);

  // Interactive Quiz answers per question id
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const patchState = useCallback((patch: Partial<SimulationState>) => {
    setSimState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectModule = useCallback((moduleId: ModuleId) => {
    setSimState((prev) => ({
      ...prev,
      module: moduleId,
      conductorOffset: 0,
      playing: true,
    }));
    setActiveChallenge(null);
    setChallengeGuess(null);
    setChallengeRevealed(false);
    setCameraPreset('isometric');
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleReset = useCallback(() => {
    setSimState((prev) => ({
      ...DEFAULT_SIMULATION_STATE,
      module: prev.module,
      fieldSubMode: prev.fieldSubMode,
    }));
    setActiveChallenge(null);
    setChallengeGuess(null);
    setChallengeRevealed(false);
    setCameraPreset('isometric');
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleUpdateConductorOffset = useCallback((offset: number) => {
    setSimState((prev) => ({ ...prev, conductorOffset: offset }));
  }, []);

  const handleUpdateVelocityAngles = useCallback((azimuthDeg: number, elevationDeg: number) => {
    setSimState((prev) => ({
      ...prev,
      velocityAzimuthDeg: azimuthDeg,
      velocityElevationDeg: elevationDeg,
    }));
  }, []);

  const handleStartChallenge = useCallback(() => {
    const candidates = CHALLENGES.filter((c) => c.module === simState.module);
    if (candidates.length === 0) return;

    const currentIdx = activeChallenge
      ? candidates.findIndex((c) => c.id === activeChallenge.id)
      : -1;
    const next = candidates[(currentIdx + 1) % candidates.length];

    setSimState((prev) => ({ ...prev, ...next.patchState, playing: true }));
    setActiveChallenge(next);
    setChallengeGuess(null);
    setChallengeRevealed(false);
    setPanelTab('controls');
  }, [simState.module, activeChallenge]);

  const handleRevealChallenge = useCallback(() => {
    if (!activeChallenge || !challengeGuess) return;
    setChallengeRevealed(true);
    if (challengeGuess === activeChallenge.correctDirection) {
      setChallengeStreak((s) => s + 1);
    } else {
      setChallengeStreak(0);
    }
  }, [activeChallenge, challengeGuess]);

  const handleExitChallenge = useCallback(() => {
    setActiveChallenge(null);
    setChallengeGuess(null);
    setChallengeRevealed(false);
  }, []);

  const handleSelectQuizAnswer = useCallback((questionId: string, optionId: string) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }, []);

  const handleResetQuiz = useCallback(() => {
    const ids = new Set(CURRICULUM[simState.module].quizzes.map((q) => q.id));
    setQuizAnswers((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!ids.has(k)) next[k] = v;
      }
      return next;
    });
  }, [simState.module]);

  // Keyboard shortcuts: R = reset, Space = play/pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'r' || e.key === 'R') {
        handleReset();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setSimState((prev) => ({ ...prev, playing: !prev.playing }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReset]);

  const hideTargetSymbol =
    activeChallenge && !challengeRevealed ? activeChallenge.targetSymbol : null;

  const activeLesson = CURRICULUM[simState.module];

  return (
    <div
      className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden"
      data-module={simState.module}
      data-lang={lang}
      data-field-mode={simState.fieldSubMode}
    >
      <TopNav
        activeModule={simState.module}
        lang={lang}
        onSelectModule={handleSelectModule}
        onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
        onReset={handleReset}
      />

      {/* Mobile / Small-Tablet Module Selector */}
      <nav
        aria-label={lang === 'bn' ? 'মডিউল নির্বাচন' : 'Select Module'}
        className="md:hidden bg-white border-b border-slate-200 px-2.5 py-1 flex items-center gap-1 overflow-x-auto shrink-0"
      >
        {MODULE_ORDER.map((id) => {
          const item = CURRICULUM[id];
          const isActive = simState.module === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectModule(id)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {lang === 'bn' ? item.shortTitleBn : item.shortTitleEn}
            </button>
          );
        })}
      </nav>

      {/* Main Two-Zone Laboratory Workspace */}
      <main className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Zone 1: Interactive 3D Viewport */}
        <div
          className={`relative ${
            panelCollapsed
              ? 'flex-1 min-h-[256px]'
              : 'h-[256px] min-h-[256px] flex-none lg:flex-1 lg:h-auto lg:min-h-0'
          }`}
        >
          <LabViewport3D
            simState={simState}
            cameraPreset={cameraPreset}
            cameraTrigger={cameraTrigger}
            hideTargetSymbol={hideTargetSymbol}
            onUpdateConductorOffset={handleUpdateConductorOffset}
            onUpdateVelocityAngles={handleUpdateVelocityAngles}
          />
          <VectorLegend
            lang={lang}
            module={simState.module}
            fieldSubMode={simState.fieldSubMode}
            cameraPreset={cameraPreset}
            panelCollapsed={panelCollapsed}
            onSelectCamera={handleSelectCamera}
            onTogglePanel={() => setPanelCollapsed((prev) => !prev)}
          />
        </div>

        {/* Zone 2: Collapsible Teaching, Experiment & Quiz Deck */}
        {!panelCollapsed && (
          <aside
            aria-label={lang === 'bn' ? 'নিয়ন্ত্রণ ও গাইড প্যানেল' : 'Controls and Guide Panel'}
            className="w-full lg:w-[440px] xl:w-[470px] flex-1 min-h-0 lg:flex-none lg:h-full bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col shrink-0"
          >
            {/* Active Rule Title + Beginner Instruction Strip */}
            <div className="px-3.5 py-2 bg-white border-b border-slate-200 shrink-0 space-y-1.5 max-h-[80px] lg:max-h-none">
              <div className="min-w-0">
                <h1 className="font-display text-[13px] sm:text-sm font-bold text-slate-900 leading-tight truncate">
                  {lang === 'bn' ? activeLesson.titleBn : activeLesson.titleEn}
                </h1>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                  {lang === 'bn' ? activeLesson.subtitleBn : activeLesson.subtitleEn}
                </p>
              </div>

              {/* Panel Tab Switcher */}
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPanelTab('controls')}
                  aria-pressed={panelTab === 'controls'}
                  className={`inline-flex items-center justify-center gap-1 py-1 px-2 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    panelTab === 'controls'
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sliders className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'পরীক্ষা ও চ্যালেঞ্জ' : 'Experiment'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPanelTab('guide')}
                  aria-pressed={panelTab === 'guide'}
                  className={`inline-flex items-center justify-center gap-1 py-1 px-2 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    panelTab === 'guide'
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'ধাপে ধাপে গাইড' : 'Guide'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPanelTab('quiz')}
                  aria-pressed={panelTab === 'quiz'}
                  className={`inline-flex items-center justify-center gap-1 py-1 px-2 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    panelTab === 'quiz'
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'কুইজ' : 'Quiz'}</span>
                </button>
              </div>
            </div>

            {/* Scrollable Panel Body */}
            <div className="flex-1 overflow-y-auto lab-scroll p-4">
              {panelTab === 'controls' && (
                <ControlAndChallengeTab
                  simState={simState}
                  lang={lang}
                  activeChallenge={activeChallenge}
                  challengeGuess={challengeGuess}
                  challengeRevealed={challengeRevealed}
                  challengeStreak={challengeStreak}
                  onPatchState={patchState}
                  onStartChallenge={handleStartChallenge}
                  onExitChallenge={handleExitChallenge}
                  onSelectChallengeGuess={setChallengeGuess}
                  onRevealChallenge={handleRevealChallenge}
                />
              )}

              {panelTab === 'guide' && (
                <GuidedLessonTab module={simState.module} lang={lang} />
              )}

              {panelTab === 'quiz' && (
                <QuizTab
                  module={simState.module}
                  lang={lang}
                  answers={quizAnswers}
                  onSelectAnswer={handleSelectQuizAnswer}
                  onResetQuiz={handleResetQuiz}
                />
              )}
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}
