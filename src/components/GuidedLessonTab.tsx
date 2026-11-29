import { useState } from 'react';
import { AlertTriangle, BookOpen, Compass, Hand, Lightbulb } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import type { Language, ModuleId } from '../types/simulation';

interface GuidedLessonTabProps {
  module: ModuleId;
  lang: Language;
}

export function GuidedLessonTab({ module, lang }: GuidedLessonTabProps) {
  const lesson = CURRICULUM[module];
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const safeStepIdx = Math.min(activeStepIdx, lesson.fingerSteps.length - 1);

  return (
    <div className="space-y-5 text-slate-800">
      {/* Header */}
      <div className="space-y-1">
        <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
          {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
        </h3>
        <p className="text-xs text-slate-600">
          {lang === 'bn' ? lesson.subtitleBn : lesson.subtitleEn}
        </p>
      </div>

      {/* 1. Simple Definition */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
          <BookOpen className="w-4 h-4 text-cyan-600" aria-hidden="true" />
          <span>{lang === 'bn' ? '১. সহজ সংজ্ঞা (Definition)' : '1. Simple Definition'}</span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          {lang === 'bn' ? lesson.definitionBn : lesson.definitionEn}
        </p>
      </section>

      {/* 2. Step-by-Step Finger Position Demonstration */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <Hand className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>
              {lang === 'bn'
                ? '২. ধাপে ধাপে আঙুল স্থাপন (Step-by-Step)'
                : '2. Step-by-Step Finger Position'}
            </span>
          </div>
          <span className="font-mono-tabular text-[11px] text-slate-500">
            {safeStepIdx + 1} / {lesson.fingerSteps.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {lesson.fingerSteps.map((step, idx) => (
            <button
              key={step.fingerEn}
              type="button"
              onClick={() => setActiveStepIdx(idx)}
              className={`flex-1 py-1.5 px-2 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                safeStepIdx === idx
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lang === 'bn' ? `ধাপ ${idx + 1}` : `Step ${idx + 1}`}
            </button>
          ))}
        </div>

        {lesson.fingerSteps[safeStepIdx] && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: lesson.fingerSteps[safeStepIdx].colorHex }}
              />
              <span className="text-xs font-bold text-slate-900">
                {lang === 'bn'
                  ? lesson.fingerSteps[safeStepIdx].fingerBn
                  : lesson.fingerSteps[safeStepIdx].fingerEn}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-600">
              {lang === 'bn'
                ? lesson.fingerSteps[safeStepIdx].quantityBn
                : lesson.fingerSteps[safeStepIdx].quantityEn}
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? lesson.fingerSteps[safeStepIdx].instructionBn
                : lesson.fingerSteps[safeStepIdx].instructionEn}
            </p>
          </div>
        )}
      </section>

      {/* 3. Real-World Application */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
          <Lightbulb className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <span>
            {lang === 'bn'
              ? '৩. বাস্তব জীবনে ব্যবহার (Real-World Application)'
              : '3. Real-World Application'}
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          {lang === 'bn' ? lesson.realWorldBn : lesson.realWorldEn}
        </p>
      </section>

      {/* 4. Common Mistake Warning */}
      <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
          <span>
            {lang === 'bn'
              ? '৪. সাধারণ ভুল সতর্কতা (Common Mistake)'
              : '4. Common Mistake Warning'}
          </span>
        </div>
        <p className="text-xs text-amber-900 leading-relaxed">
          {lang === 'bn' ? lesson.commonMistakeBn : lesson.commonMistakeEn}
        </p>
      </section>

      {/* 5. Theory vs Visual Representation */}
      <section className="bg-slate-100 border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
          <Compass className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          <span>
            {lang === 'bn'
              ? 'তাত্ত্বিক পদার্থবিজ্ঞান বনাম ৩ডি মডেল (Theory vs. Visual)'
              : 'Theory vs. Visual Teaching Model'}
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          {lang === 'bn' ? lesson.theoryVsVisualBn : lesson.theoryVsVisualEn}
        </p>
      </section>
    </div>
  );
}
