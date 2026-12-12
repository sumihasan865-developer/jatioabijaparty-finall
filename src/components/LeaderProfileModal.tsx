import { useEffect } from 'react';
import { Briefcase, Check, MapPin, X } from 'lucide-react';
import type { Language, PartyLeader } from '../data/partyData';
import { ResilientImage } from './ResilientImage';

interface LeaderProfileModalProps {
  leader: PartyLeader | null;
  lang: Language;
  onClose: () => void;
  onJoinSupport: () => void;
}

export function LeaderProfileModal({
  leader,
  lang,
  onClose,
  onJoinSupport,
}: LeaderProfileModalProps) {
  useEffect(() => {
    if (!leader) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leader, onClose]);

  if (!leader) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leader-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 bg-white p-6 sm:p-8 text-[#1C1917] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="flex items-start gap-4">
            <div className="h-20 w-16 sm:h-24 sm:w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-[#EFECE6]">
              <ResilientImage
                src={leader.image}
                alt={leader.imageAlt[lang]}
                titleFallback={leader.name[lang]}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#14532D]">
                {leader.role[lang]}
              </p>
              <h3
                id="leader-modal-title"
                className="mt-1 font-display text-2xl font-semibold leading-snug text-[#1C1917]"
              >
                {leader.name[lang]}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                <MapPin className="h-3.5 w-3.5 text-[#14532D] shrink-0" />
                <span>{leader.constituency[lang]}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'প্রোফাইল বন্ধ করুন' : 'Close leader profile'}
            className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-6 space-y-6">
          <div className="space-y-4 text-base leading-relaxed text-[#44403C]">
            {leader.fullRoleSummary[lang].map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-lg border border-stone-200 bg-[#FAF9F6] p-5">
            <h4 className="text-sm font-semibold text-[#1C1917] mb-3">
              {lang === 'bn'
                ? 'দলীয় ও জাতীয় পর্যায়ে মূল দায়িত্বসমূহ'
                : 'Core Executive & Policy Responsibilities'}
            </h4>
            <ul className="space-y-2.5">
              {leader.keyResponsibilities[lang].map((duty) => (
                <li key={duty} className="flex items-start gap-2.5 text-sm text-[#44403C]">
                  <Check className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 border-t border-stone-200 pt-4 text-xs text-stone-600">
            <Briefcase className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
            <span>{leader.officeFocus[lang]}</span>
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
              {lang === 'bn' ? 'আবিজা পার্টিতে যুক্ত হোন' : 'Join Abiza Party'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
