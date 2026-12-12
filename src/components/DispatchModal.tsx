import { useEffect } from 'react';
import { Check, FileText, X } from 'lucide-react';
import type { Language, PressDispatch } from '../data/partyData';

interface DispatchModalProps {
  dispatch: PressDispatch | null;
  lang: Language;
  onClose: () => void;
  onJoinSupport: () => void;
}

export function DispatchModal({
  dispatch,
  lang,
  onClose,
  onJoinSupport,
}: DispatchModalProps) {
  useEffect(() => {
    if (!dispatch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, onClose]);

  if (!dispatch) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispatch-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 bg-white p-6 sm:p-8 text-[#1C1917] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold text-[#14532D]">
                <FileText className="h-3.5 w-3.5" />
                {dispatch.department[lang]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{dispatch.date[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-stone-600">{dispatch.referenceCode}</span>
            </div>
            <h3
              id="dispatch-modal-title"
              className="mt-2 font-display text-2xl font-semibold leading-snug text-[#1C1917]"
            >
              {dispatch.headline[lang]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'বিজ্ঞপ্তি বন্ধ করুন' : 'Close official notice'}
            className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-6 space-y-6">
          <div className="space-y-4 text-base leading-relaxed text-[#44403C]">
            {dispatch.fullBody[lang].map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-lg border border-stone-200 bg-[#FAF9F6] p-5">
            <h4 className="text-sm font-semibold text-[#1C1917] mb-3">
              {lang === 'bn' ? 'বিজ্ঞপ্তির মূল সিদ্ধান্ত ও নির্দেশনা' : 'Key Decisions & Directives'}
            </h4>
            <ul className="space-y-2.5">
              {dispatch.highlights[lang].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-[#44403C]">
                  <Check className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-stone-200 pt-4 text-xs text-stone-500">
            <span className="font-medium text-stone-700">
              {lang === 'bn' ? 'প্রচারক দপ্তর: ' : 'Issued By: '}
            </span>
            {dispatch.issuedBy[lang]}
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
              {lang === 'bn' ? 'দলের সদস্য হিসেবে যুক্ত হোন' : 'Join Abiza Party'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
