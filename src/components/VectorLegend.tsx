import { Eye, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { VECTOR_COLORS } from '../physics/electromagnetism';
import type { CameraPreset, Language, ModuleId, FieldSubMode } from '../types/simulation';

interface VectorLegendProps {
  lang: Language;
  module: ModuleId;
  fieldSubMode: FieldSubMode;
  cameraPreset: CameraPreset;
  panelCollapsed: boolean;
  onSelectCamera: (preset: CameraPreset) => void;
  onTogglePanel: () => void;
}

export function VectorLegend({
  lang,
  module,
  fieldSubMode,
  cameraPreset,
  panelCollapsed,
  onSelectCamera,
  onTogglePanel,
}: VectorLegendProps) {
  const legendItems = [
    {
      symbol: 'I',
      color: VECTOR_COLORS.I,
      bn: 'তড়িৎ প্রবাহ (Current)',
      en: 'Current (I)',
      active: module === 'corkscrew' || module === 'fleming-right' || module === 'fleming-left',
    },
    {
      symbol: 'B',
      color: VECTOR_COLORS.B,
      bn: 'চৌম্বক ক্ষেত্র (Magnetic Field)',
      en: 'Magnetic Field (B)',
      active: module !== 'fields-lorentz' || fieldSubMode === 'magnetic',
    },
    {
      symbol: 'E',
      color: VECTOR_COLORS.E,
      bn: 'তড়িৎ ক্ষেত্র (Electric Field)',
      en: 'Electric Field (E)',
      active: module === 'fields-lorentz' && fieldSubMode === 'electric',
    },
    {
      symbol: 'v',
      color: VECTOR_COLORS.v,
      bn: 'গতি / বেগ (Velocity)',
      en: 'Velocity / Motion (v)',
      active: module === 'fleming-right' || (module === 'fields-lorentz' && fieldSubMode === 'magnetic'),
    },
    {
      symbol: 'F',
      color: VECTOR_COLORS.F,
      bn: 'বল (Force)',
      en: 'Force (F)',
      active: module === 'fleming-left' || module === 'fields-lorentz',
    },
  ];

  const cameras: { id: CameraPreset; bn: string; en: string }[] = [
    { id: 'isometric', bn: '৩ডি কোণ', en: '3D Iso' },
    { id: 'top', bn: 'উপর', en: 'Top' },
    { id: 'front', bn: 'সামনে', en: 'Front' },
    { id: 'side', bn: 'পাশ', en: 'Side' },
  ];

  return (
    <>
      {/* Top-Left Compact Vector Color Legend (no backdrop-blur over WebGL) */}
      <div className="pointer-events-auto absolute top-2.5 left-2.5 z-10 bg-slate-900/92 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-slate-100 max-w-[calc(100vw-80px)] sm:max-w-none">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
          {legendItems
            .filter((item) => item.active)
            .map((item) => (
              <div key={item.symbol} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="inline-flex items-center justify-center w-4 h-4 rounded-sm font-mono-tabular text-[10px] font-bold text-slate-950 shrink-0"
                  style={{ backgroundColor: item.color }}
                >
                  {item.symbol}
                </span>
                <span className="hidden sm:inline text-slate-200 font-medium">
                  {lang === 'bn' ? item.bn : item.en}
                </span>
                <span className="sm:hidden text-slate-200 font-medium text-[10px]">
                  {item.symbol === 'I'
                    ? 'Current'
                    : item.symbol === 'B'
                      ? 'B-Field'
                      : item.symbol === 'E'
                        ? 'E-Field'
                        : item.symbol === 'v'
                          ? 'Motion'
                          : 'Force'}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* Top-Right Panel Expand/Collapse Button */}
      <button
        type="button"
        onClick={onTogglePanel}
        aria-label={panelCollapsed ? 'Show Controls & Guide' : 'Hide Controls & Guide'}
        className="pointer-events-auto absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/92 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
      >
        {panelCollapsed ? (
          <>
            <PanelRightOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'গাইড ও নিয়ন্ত্রণ দেখুন' : 'Show Lab Panel'}</span>
          </>
        ) : (
          <>
            <PanelRightClose className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {lang === 'bn' ? '৩ডি বড় করুন' : 'Full 3D'}
            </span>
          </>
        )}
      </button>

      {/* Bottom Camera Presets & Interaction Hint */}
      <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 bg-slate-900/92 border border-slate-700/80 rounded-lg p-1">
          <span className="inline-flex items-center gap-1 px-2 text-[11px] text-slate-400">
            <Eye className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">{lang === 'bn' ? 'ক্যামেরা:' : 'View:'}</span>
          </span>
          {cameras.map((cam) => {
            const active = cameraPreset === cam.id;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectCamera(cam.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {lang === 'bn' ? cam.bn : cam.en}
              </button>
            );
          })}
        </div>

        <div className="hidden sm:block bg-slate-900/90 border border-slate-700/70 rounded-lg px-3 py-1.5 text-[11px] text-slate-300">
          {lang === 'bn'
            ? 'মাউস টেনে ঘোরান · স্ক্রল করে জুম · ৩ডি দণ্ড বা বেগ (v) হ্যান্ডেল টেনে নাড়ান'
            : 'Drag to orbit · Scroll to zoom · Drag 3D conductor rod or green velocity handle'}
        </div>
      </div>
    </>
  );
}
