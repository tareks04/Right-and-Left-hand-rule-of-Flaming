import { RotateCcw, Languages } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import type { Language, ModuleId } from '../types/simulation';

interface TopNavProps {
  activeModule: ModuleId;
  lang: Language;
  onSelectModule: (m: ModuleId) => void;
  onToggleLang: () => void;
  onReset: () => void;
}

const MODULE_ORDER: ModuleId[] = [
  'corkscrew',
  'fleming-right',
  'fleming-left',
  'fields-lorentz',
];

export function TopNav({
  activeModule,
  lang,
  onSelectModule,
  onToggleLang,
  onReset,
}: TopNavProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8 shrink-0">
      {/* Zone 1: Single-element Brand Wordmark */}
      <span className="font-display text-base lg:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
        {lang === 'bn' ? 'তড়িৎচুম্বকত্ব ৩ডি ল্যাব' : 'Electromagnetism 3D Lab'}
      </span>

      {/* Zone 2: 4 Module Tabs (Desktop) */}
      <nav
        aria-label={lang === 'bn' ? 'পদার্থবিজ্ঞান মডিউল' : 'Physics Modules'}
        className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto"
      >
        {MODULE_ORDER.map((id) => {
          const item = CURRICULUM[id];
          const isActive = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectModule(id)}
              aria-pressed={isActive}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-600 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {lang === 'bn' ? item.shortTitleBn : item.shortTitleEn}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Language & Reset Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-600"
        >
          <Languages className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'EN Mode' : 'বাংলা + EN'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label={lang === 'bn' ? 'রিসেট করুন' : 'Reset Laboratory'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-600"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'রিসেট' : 'Reset'}</span>
        </button>
      </div>
    </header>
  );
}
