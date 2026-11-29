import {
  ArrowLeftRight,
  CheckCircle2,
  Eye,
  Hand,
  HelpCircle,
  Pause,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CHALLENGES } from '../data/curriculum';
import {
  getActiveVectors,
  getDirectionLabel,
  getModuleFormula,
} from '../physics/electromagnetism';
import type {
  ChallengeScenario,
  DirectionId,
  Language,
  SimulationState,
} from '../types/simulation';

interface ControlAndChallengeTabProps {
  simState: SimulationState;
  lang: Language;
  activeChallenge: ChallengeScenario | null;
  challengeGuess: DirectionId | null;
  challengeRevealed: boolean;
  challengeStreak: number;
  onPatchState: (patch: Partial<SimulationState>) => void;
  onStartChallenge: () => void;
  onExitChallenge: () => void;
  onSelectChallengeGuess: (dir: DirectionId) => void;
  onRevealChallenge: () => void;
}

export function ControlAndChallengeTab({
  simState,
  lang,
  activeChallenge,
  challengeGuess,
  challengeRevealed,
  challengeStreak,
  onPatchState,
  onStartChallenge,
  onExitChallenge,
  onSelectChallengeGuess,
  onRevealChallenge,
}: ControlAndChallengeTabProps) {
  const vectors = getActiveVectors(simState);
  const formula = getModuleFormula(simState.module, simState.fieldSubMode);
  const moduleChallenges = CHALLENGES.filter((c) => c.module === simState.module);

  return (
    <div className="space-y-5">
      {/* Playback & Hand Guide Quick Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <button
          type="button"
          onClick={() => onPatchState({ playing: !simState.playing })}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          {simState.playing ? (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'বিরতি (Pause)' : 'Pause Motion'}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'চালান (Play)' : 'Resume Motion'}</span>
            </>
          )}
        </button>

        {(simState.module === 'fleming-right' ||
          simState.module === 'fleming-left' ||
          (simState.module === 'fields-lorentz' && simState.fieldSubMode === 'magnetic')) && (
          <button
            type="button"
            onClick={() => onPatchState({ showHandGuide: !simState.showHandGuide })}
            aria-pressed={simState.showHandGuide}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              simState.showHandGuide
                ? 'bg-cyan-50 border-cyan-300 text-cyan-900'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Hand className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'bn'
                ? simState.showHandGuide
                  ? '৩ডি হাত দৃশ্যমান'
                  : '৩ডি হাত দেখান'
                : simState.showHandGuide
                  ? '3D Hand Visible'
                  : 'Show 3D Hand'}
            </span>
          </button>
        )}
      </div>

      {/* MODULE A CONTROLS: MAXWELL'S CORKSCREW */}
      {simState.module === 'corkscrew' && (
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {lang === 'bn' ? 'তারের বিদ্যুৎ প্রবাহ নিয়ন্ত্রণ' : 'Wire Current Controls'}
          </h3>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn'
                ? 'প্রচলিত বিদ্যুৎ প্রবাহের দিক (Conventional Current, I)'
                : 'Conventional Current Direction (I)'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPatchState({ wireCurrentDir: 1 })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  simState.wireCurrentDir === 1
                    ? 'bg-amber-500 text-slate-950 border-amber-600 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'bn' ? 'উপরে (+Y Up)' : 'Upward (+Y)'}
              </button>
              <button
                type="button"
                onClick={() => onPatchState({ wireCurrentDir: -1 })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  simState.wireCurrentDir === -1
                    ? 'bg-amber-500 text-slate-950 border-amber-600 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'bn' ? 'নিচে (-Y Down)' : 'Downward (-Y)'}
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                onPatchState({ wireCurrentDir: simState.wireCurrentDir === 1 ? -1 : 1 })
              }
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'বিদ্যুৎ প্রবাহ উল্টে দিন (Reverse I)' : 'Reverse Current (I)'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="wire-current-mag" className="font-medium text-slate-700">
                {lang === 'bn' ? 'প্রবাহের মান (Current Magnitude)' : 'Current Magnitude'}
              </label>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {simState.wireCurrentMag.toFixed(1)} A
              </span>
            </div>
            <input
              id="wire-current-mag"
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={simState.wireCurrentMag}
              onChange={(e) => onPatchState({ wireCurrentMag: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* MODULE B CONTROLS: FLEMING RIGHT-HAND (GENERATOR) */}
      {simState.module === 'fleming-right' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {lang === 'bn' ? 'জেনারেটর নিয়ন্ত্রণ' : 'Generator Controls'}
            </h3>
            <span className="text-[11px] font-medium text-cyan-800">
              {lang === 'bn' ? 'দ্বিতীয় ডান-হাত নিয়ম' : 'Second Right-Hand Rule'}
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn' ? 'চুম্বক মেরু বিন্যাস (Magnet Poles)' : 'Magnet Pole Alignment'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPatchState({ poleConfig: 'N-left' })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.poleConfig === 'N-left'
                    ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                N (Left) → S (Right)
              </button>
              <button
                type="button"
                onClick={() => onPatchState({ poleConfig: 'N-right' })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.poleConfig === 'N-right'
                    ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                S (Left) ← N (Right)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn' ? 'পরিবাহী দণ্ডের গতির দিক (Motion, v)' : 'Conductor Motion Direction (v)'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'up', bn: 'উপরে (+Y Up)', en: 'Upward (+Y)' },
                  { id: 'down', bn: 'নিচে (-Y Down)', en: 'Downward (-Y)' },
                  { id: 'out', bn: 'বাইরে (+Z Out)', en: 'Outward (+Z)' },
                  { id: 'in', bn: 'ভেতরে (-Z In)', en: 'Inward (-Z)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPatchState({ genMotionDir: opt.id })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    simState.genMotionDir === opt.id
                      ? 'bg-emerald-600 text-white border-emerald-700 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'bn' ? opt.bn : opt.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="rod-pos-gen" className="font-medium text-slate-700">
                {lang === 'bn' ? 'দণ্ডের অবস্থান (৩ডি-তেও টানুন)' : 'Conductor Position (or drag in 3D)'}
              </label>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {simState.conductorOffset.toFixed(2)} m
              </span>
            </div>
            <input
              id="rod-pos-gen"
              type="range"
              min={-1.1}
              max={1.1}
              step={0.05}
              value={simState.conductorOffset}
              onChange={(e) => onPatchState({ conductorOffset: Number(e.target.value) })}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* MODULE C CONTROLS: FLEMING LEFT-HAND (MOTOR) */}
      {simState.module === 'fleming-left' && (
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {lang === 'bn' ? 'মোটর নিয়ন্ত্রণ' : 'Motor Controls'}
          </h3>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn' ? 'চুম্বক মেরু বিন্যাস (Magnet Poles)' : 'Magnet Pole Alignment'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPatchState({ poleConfig: 'N-left' })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.poleConfig === 'N-left'
                    ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                N (Left) → S (Right)
              </button>
              <button
                type="button"
                onClick={() => onPatchState({ poleConfig: 'N-right' })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.poleConfig === 'N-right'
                    ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                S (Left) ← N (Right)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn'
                ? 'দণ্ডে প্রচলিত বিদ্যুৎ প্রবাহের দিক (Current, I)'
                : 'Conventional Current in Rod (I)'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: '+z', bn: 'বাইরে (+Z Out)', en: 'Outward (+Z)' },
                  { id: '-z', bn: 'ভেতরে (-Z In)', en: 'Inward (-Z)' },
                  { id: '+y', bn: 'উপরে (+Y Up)', en: 'Upward (+Y)' },
                  { id: '-y', bn: 'নিচে (-Y Down)', en: 'Downward (-Y)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPatchState({ motorCurrentDir: opt.id })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    simState.motorCurrentDir === opt.id
                      ? 'bg-amber-500 text-slate-950 border-amber-600 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'bn' ? opt.bn : opt.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="motor-current-mag" className="font-medium text-slate-700">
                {lang === 'bn' ? 'প্রবাহের মান (Current, I)' : 'Current Magnitude (I)'}
              </label>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {simState.conductorCurrentMag.toFixed(1)} A
              </span>
            </div>
            <input
              id="motor-current-mag"
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={simState.conductorCurrentMag}
              onChange={(e) => onPatchState({ conductorCurrentMag: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* MODULE D CONTROLS: ELECTRIC FIELD & LORENTZ FORCE */}
      {simState.module === 'fields-lorentz' && (
        <section className="space-y-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn' ? 'পরীক্ষার ধরন নির্বাচন করুন' : 'Force Law Mode'}
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => onPatchState({ fieldSubMode: 'electric' })}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  simState.fieldSubMode === 'electric'
                    ? 'bg-violet-600 text-white shadow-xs font-semibold'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? 'তড়িৎ বল (F = qE)' : 'Electric Force (qE)'}
              </button>
              <button
                type="button"
                onClick={() => onPatchState({ fieldSubMode: 'magnetic' })}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  simState.fieldSubMode === 'magnetic'
                    ? 'bg-cyan-600 text-white shadow-xs font-semibold'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? 'লরেঞ্জ বল q(v × B)' : 'Magnetic q(v × B)'}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              {lang === 'bn' ? 'কণার চার্জ (Particle Charge, q)' : 'Particle Charge Polarity (q)'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPatchState({ chargeSign: 1 })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.chargeSign === 1
                    ? 'bg-rose-600 text-white border-rose-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'bn' ? '+q ধনাত্মক (Positive)' : '+q Positive'}
              </button>
              <button
                type="button"
                onClick={() => onPatchState({ chargeSign: -1 })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  simState.chargeSign === -1
                    ? 'bg-blue-600 text-white border-blue-700 font-semibold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'bn' ? '-q ঋণাত্মক (Negative)' : '-q Negative'}
              </button>
            </div>
          </div>

          {simState.fieldSubMode === 'electric' ? (
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700">
                {lang === 'bn' ? 'তড়িৎ পাতের মেরু (+ ও − প্লেট)' : 'Capacitor Plate Polarity (+ / −)'}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onPatchState({ platePolarity: 'pos-left' })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    simState.platePolarity === 'pos-left'
                      ? 'bg-violet-600 text-white border-violet-700 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  + (Left) → − (Right)
                </button>
                <button
                  type="button"
                  onClick={() => onPatchState({ platePolarity: 'pos-right' })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    simState.platePolarity === 'pos-right'
                      ? 'bg-violet-600 text-white border-violet-700 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  − (Left) ← + (Right)
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700">
                  {lang === 'bn' ? 'চুম্বক মেরু (Magnetic Field B)' : 'Magnet Poles (B)'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onPatchState({ poleConfig: 'N-left' })}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      simState.poleConfig === 'N-left'
                        ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    N (Left) → S (Right)
                  </button>
                  <button
                    type="button"
                    onClick={() => onPatchState({ poleConfig: 'N-right' })}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      simState.poleConfig === 'N-right'
                        ? 'bg-cyan-600 text-white border-cyan-700 font-semibold'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    S (Left) ← N (Right)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="vel-az" className="font-medium text-slate-700">
                    {lang === 'bn'
                      ? 'বেগের কোণ Azimuth (অথবা সবুজ বল টানুন)'
                      : 'Velocity Azimuth (or drag green tip)'}
                  </label>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {simState.velocityAzimuthDeg}°
                  </span>
                </div>
                <input
                  id="vel-az"
                  type="range"
                  min={-180}
                  max={180}
                  step={5}
                  value={simState.velocityAzimuthDeg}
                  onChange={(e) => onPatchState({ velocityAzimuthDeg: Number(e.target.value) })}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="vel-el" className="font-medium text-slate-700">
                    {lang === 'bn' ? 'বেগের উচ্চতা কোণ Elevation' : 'Velocity Elevation'}
                  </label>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {simState.velocityElevationDeg}°
                  </span>
                </div>
                <input
                  id="vel-el"
                  type="range"
                  min={-80}
                  max={80}
                  step={5}
                  value={simState.velocityElevationDeg}
                  onChange={(e) => onPatchState({ velocityElevationDeg: Number(e.target.value) })}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="field-str" className="font-medium text-slate-700">
                {simState.fieldSubMode === 'electric'
                  ? lang === 'bn'
                    ? 'তড়িৎ ক্ষেত্রের প্রাবল্য (E)'
                    : 'Electric Field Strength (E)'
                  : lang === 'bn'
                    ? 'চৌম্বক ক্ষেত্রের মান (B)'
                    : 'Magnetic Field Strength (B)'}
              </label>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {simState.fieldStrength.toFixed(0)}
              </span>
            </div>
            <input
              id="field-str"
              type="range"
              min={1}
              max={10}
              step={1}
              value={simState.fieldStrength}
              onChange={(e) => onPatchState({ fieldStrength: Number(e.target.value) })}
              className="w-full accent-violet-600 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* LIVE VECTOR READOUT TABLE */}
      <section className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-semibold text-slate-800">
            {lang === 'bn' ? 'সরাসরি ভেক্টর দিক ও মান' : 'Live Vector Directions'}
          </h4>
          <span className="font-mono-tabular text-[11px] text-slate-500">{formula}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {vectors.map((v) => {
            const isHidden =
              activeChallenge !== null &&
              !challengeRevealed &&
              activeChallenge.targetSymbol === v.symbol;
            return (
              <div
                key={v.symbol}
                className="py-2 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="inline-flex items-center justify-center w-5 h-5 rounded font-mono-tabular text-[11px] font-bold text-slate-950 shrink-0"
                    style={{ backgroundColor: v.colorHex }}
                  >
                    {v.symbol}
                  </span>
                  <span className="font-medium text-slate-800 truncate">
                    {isHidden
                      ? lang === 'bn'
                        ? 'আপনার অনুমানের অপেক্ষায়...'
                        : 'Hidden — predict below'
                      : getDirectionLabel(v.directionId, lang)}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                  {v.magnitudeLabel}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* PREDICT THE DIRECTION CHALLENGE */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <h4 className="text-sm font-semibold text-slate-900">
              {lang === 'bn' ? 'দিক অনুমান চ্যালেঞ্জ' : 'Predict the Direction'}
            </h4>
          </div>
          {challengeStreak > 0 && (
            <span className="font-mono-tabular text-xs font-semibold text-emerald-700">
              {lang === 'bn' ? `ধারাবাহিক: ${challengeStreak}` : `Streak: ${challengeStreak}`}
            </span>
          )}
        </div>

        {!activeChallenge ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'bn'
                ? 'মুখস্থ না করে আগে ৩ডি অবস্থায় ভেক্টরের দিক নিজে অনুমান করুন, তারপর সঠিক উত্তর যাচাই করুন।'
                : 'Test your physical intuition: hide the result vector in 3D, predict its direction, and reveal the answer.'}
            </p>
            <button
              type="button"
              onClick={onStartChallenge}
              disabled={moduleChallenges.length === 0}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'bn' ? 'নতুন চ্যালেঞ্জ শুরু করুন' : 'Start Direction Challenge'}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-800 leading-relaxed">
              {lang === 'bn' ? activeChallenge.questionBn : activeChallenge.questionEn}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeChallenge.options.map((optDir) => {
                const selected = challengeGuess === optDir;
                const isCorrect = optDir === activeChallenge.correctDirection;
                let btnStyle =
                  'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                if (challengeRevealed) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                  } else if (selected && !isCorrect) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                } else if (selected) {
                  btnStyle = 'bg-slate-900 border-slate-900 text-white font-semibold';
                }

                return (
                  <button
                    key={optDir}
                    type="button"
                    disabled={challengeRevealed}
                    onClick={() => onSelectChallengeGuess(optDir)}
                    className={`px-3 py-2 text-xs rounded-lg border text-left transition-colors cursor-pointer ${btnStyle}`}
                  >
                    {getDirectionLabel(optDir, lang)}
                  </button>
                );
              })}
            </div>

            {!challengeRevealed ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!challengeGuess}
                  onClick={onRevealChallenge}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'উত্তর যাচাই ও ৩ডি দেখুন' : 'Reveal Answer in 3D'}</span>
                </button>
                <button
                  type="button"
                  onClick={onExitChallenge}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Exit'}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <div
                  className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 ${
                    challengeGuess === activeChallenge.correctDirection
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  {challengeGuess === activeChallenge.correctDirection ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold mb-0.5">
                      {challengeGuess === activeChallenge.correctDirection
                        ? lang === 'bn'
                          ? 'চমৎকার! আপনার অনুমান সঠিক হয়েছে।'
                          : 'Correct prediction!'
                        : lang === 'bn'
                          ? `সঠিক উত্তর: ${getDirectionLabel(activeChallenge.correctDirection, lang)}`
                          : `Correct direction: ${getDirectionLabel(activeChallenge.correctDirection, lang)}`}
                    </p>
                    <p>
                      {lang === 'bn'
                        ? activeChallenge.explanationBn
                        : activeChallenge.explanationEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onStartChallenge}
                    className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === 'bn' ? 'পরবর্তী চ্যালেঞ্জ' : 'Next Challenge'}
                  </button>
                  <button
                    type="button"
                    onClick={onExitChallenge}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {lang === 'bn' ? 'বন্ধ করুন' : 'Done'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
