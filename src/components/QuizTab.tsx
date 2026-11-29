import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import type { Language, ModuleId } from '../types/simulation';

interface QuizTabProps {
  module: ModuleId;
  lang: Language;
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onResetQuiz: () => void;
}

export function QuizTab({
  module,
  lang,
  answers,
  onSelectAnswer,
  onResetQuiz,
}: QuizTabProps) {
  const { quizzes } = CURRICULUM[module];
  const answeredCount = quizzes.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = quizzes.filter((q) => answers[q.id] === q.correctId).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {lang === 'bn' ? '৫. কুইজ পরীক্ষা (Instant Feedback)' : '5. Interactive Concept Quiz'}
          </h3>
          <p className="font-mono-tabular text-xs text-slate-500">
            {lang === 'bn'
              ? `স্কোর: ${correctCount} / ${quizzes.length} (উত্তর দেওয়া হয়েছে: ${answeredCount})`
              : `Score: ${correctCount} / ${quizzes.length} (${answeredCount} answered)`}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetQuiz}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'আবার দিন' : 'Retry'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {quizzes.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correctId;

          return (
            <div
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                {qIdx + 1}. {lang === 'bn' ? q.questionBn : q.questionEn}
              </p>

              <div className="space-y-1.5">
                {q.options.map((opt) => {
                  const isSelected = chosen === opt.id;
                  const isOptCorrect = opt.id === q.correctId;

                  let style =
                    'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                  if (chosen) {
                    if (isOptCorrect) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                    } else if (isSelected) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, opt.id)}
                      className={`w-full px-3 py-2 text-xs rounded-lg border text-left transition-colors cursor-pointer ${style}`}
                    >
                      {lang === 'bn' ? opt.labelBn : opt.labelEn}
                    </button>
                  );
                })}
              </div>

              {chosen && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-start gap-2 leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{lang === 'bn' ? q.feedbackBn : q.feedbackEn}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
