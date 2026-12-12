import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { Language, PolicyPlank } from '../data/partyData';

interface PolicyModalProps {
  plank: PolicyPlank | null;
  lang: Language;
  onClose: () => void;
  onJoinSupport: () => void;
}

export function PolicyModal({
  plank,
  lang,
  onClose,
  onJoinSupport,
}: PolicyModalProps) {
  useEffect(() => {
    if (!plank) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plank, onClose]);

  if (!plank) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 bg-white p-6 sm:p-8 text-[#1C1917] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-xs font-medium text-[#14532D]">
              {plank.number}. {plank.categoryLabel[lang]} · {plank.timeline[lang]}
            </p>
            <h3
              id="policy-modal-title"
              className="mt-1.5 font-display text-2xl font-semibold leading-snug text-[#1C1917]"
            >
              {plank.title[lang]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy brief"
            className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-6 space-y-6">
          <p className="text-base leading-relaxed text-[#44403C]">
            {plank.summary[lang]}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-stone-200 py-4 text-sm">
            <div>
              <div className="text-xs text-stone-500">
                {lang === 'bn' ? 'পরিমাপযোগ্য লক্ষ্যমাত্রা' : 'Measurable Target'}
              </div>
              <div className="mt-1 font-semibold text-[#14532D] tabular-nums">
                {plank.targetMetric[lang]}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500">
                {lang === 'bn' ? 'অর্থায়ন ও বাজেট উৎস' : 'Fiscal & Funding Basis'}
              </div>
              <div className="mt-1 text-[#1C1917]">{plank.fundingNote[lang]}</div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#1C1917] mb-3">
              {lang === 'bn' ? 'মূল বাস্তবায়ন পদক্ষেপসমূহ' : 'Core Legislative & Execution Steps'}
            </h4>
            <ul className="space-y-3">
              {plank.keyMeasures[lang].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#44403C]">
                  <Check className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-stone-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJoinSupport();
              }}
              className="rounded-md bg-[#14532D] px-5 py-2 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'এই নীতিতে সমর্থন জানিয়ে যুক্ত হোন' : 'Support & Join Platform'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
