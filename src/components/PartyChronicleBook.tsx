import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Hand,
} from 'lucide-react';
import {
  CHRONICLE_BOOK_META,
  CHRONICLE_PAGES,
  type ChroniclePage,
} from '../data/chronicleData';
import type { Language } from '../data/partyData';

interface PartyChronicleBookProps {
  lang: Language;
  onJoinClick: () => void;
}

export function PartyChronicleBook({ lang, onJoinClick }: PartyChronicleBookProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const bookContainerRef = useRef<HTMLDivElement | null>(null);

  const totalPages = CHRONICLE_PAGES.length;
  const currentPage = CHRONICLE_PAGES[currentIndex];
  const previousPage = currentIndex > 0 ? CHRONICLE_PAGES[currentIndex - 1] : null;
  const nextPage =
    currentIndex < totalPages - 1 ? CHRONICLE_PAGES[currentIndex + 1] : null;

  // Normalized drag progress from -1 (full swipe right -> go prev) to +1 (full swipe left -> go next)
  const containerWidth = bookContainerRef.current?.clientWidth || 420;
  const halfWidth = Math.max(220, containerWidth / 2);
  const rawProgress = Math.max(-1, Math.min(1, -dragOffsetPx / halfWidth));

  // Prevent dragging past boundaries
  const effectiveProgress =
    rawProgress > 0 && currentIndex === totalPages - 1
      ? rawProgress * 0.15
      : rawProgress < 0 && currentIndex === 0
        ? rawProgress * 0.15
        : rawProgress;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not hijack clicks on interactive buttons inside the page
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a')) return;

    dragStartXRef.current = e.clientX;
    activePointerIdRef.current = e.pointerId;
    setIsDragging(true);
    setDragOffsetPx(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    setDragOffsetPx(e.clientX - dragStartXRef.current);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (activePointerIdRef.current === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    }

    const threshold = 55;
    if (dragOffsetPx < -threshold && currentIndex < totalPages - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (dragOffsetPx > threshold && currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }

    dragStartXRef.current = null;
    activePointerIdRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const goNext = () => {
    if (currentIndex < totalPages - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  // Compute live 3D rotation for the active flipping sheet
  const activeFlipDeg =
    effectiveProgress > 0 ? -(effectiveProgress * 175) : 0;
  const prevFlipBackDeg =
    effectiveProgress < 0 ? -180 + Math.abs(effectiveProgress) * 175 : -180;

  return (
    <section
      id="chronicle"
      className="border-t border-stone-200 bg-[#F3F1EC]/75 scroll-mt-16 overflow-hidden"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-16 lg:py-24">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14532D]">
              <BookOpen className="h-4 w-4" />
              <span>
                {lang === 'bn'
                  ? 'সাফল্য, সুবিধা ও অবদানের প্রামাণ্য সংকলন'
                  : 'Verified Chronicle · Benefits & Achievements'}
              </span>
            </div>
            <h2
              className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              {CHRONICLE_BOOK_META.sectionTitle[lang]}
            </h2>
            <p className="mt-3 text-base text-stone-600">
              {CHRONICLE_BOOK_META.sectionSubtitle[lang]}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 self-start lg:self-auto">
            <Hand className="h-4 w-4 text-[#14532D]" />
            <span>{CHRONICLE_BOOK_META.dragHint[lang]}</span>
          </div>
        </div>

        {/* 3D Interactive Book Frame */}
        <div
          ref={bookContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ perspective: '2000px', touchAction: 'pan-y' }}
          className="relative mx-auto max-w-5xl select-none cursor-grab active:cursor-grabbing"
        >
          {/* Hardcover Book Binding Outer Case */}
          <div className="rounded-2xl bg-[#162A1F] p-2.5 sm:p-4 shadow-xl border border-[#0F1E16]">
            {/* Book Paper Spread */}
            <div
              className="relative grid grid-cols-1 lg:grid-cols-2 rounded-xl bg-[#FAF8F2] shadow-inner overflow-visible"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Center Book Spine Shadow (Desktop 2-Page Spread) */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(28,25,23,0) 0%, rgba(28,25,23,0.12) 45%, rgba(28,25,23,0.22) 50%, rgba(28,25,23,0.12) 55%, rgba(28,25,23,0) 100%)',
                }}
              />

              {/* LEFT PAGE (Desktop Spread Context / Turned Page Reverse) */}
              <div className="hidden lg:flex flex-col justify-between min-h-[500px] p-8 xl:p-10 border-r border-stone-200 bg-[#F6F3EA] rounded-l-xl relative">
                {previousPage ? (
                  <LeftOverviewPage page={previousPage} lang={lang} />
                ) : (
                  <BookCoverInsideLeft lang={lang} />
                )}

                {/* Live Flipping-Back Sheet Overlay when user drags right */}
                {effectiveProgress < 0 && previousPage && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-30 rounded-r-xl bg-[#FAF8F2] border border-stone-200 shadow-2xl p-8 xl:p-10 flex flex-col justify-between"
                    style={{
                      transformOrigin: 'right center',
                      transform: `rotateY(${Math.min(0, prevFlipBackDeg + 180)}deg)`,
                      backfaceVisibility: 'hidden',
                      transition: isDragging
                        ? 'none'
                        : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <RightContentPage
                      page={previousPage}
                      lang={lang}
                      isLast={false}
                      onJoinClick={onJoinClick}
                    />
                  </div>
                )}
              </div>

              {/* RIGHT PAGE (Primary Interactive Turning Sheet) */}
              <div
                className="relative min-h-[460px] lg:min-h-[500px] rounded-xl lg:rounded-l-none lg:rounded-r-xl bg-[#FAF8F2]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Underlying Next Page Revealed While Swiping Left */}
                {nextPage && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 p-6 sm:p-8 xl:p-10 flex flex-col justify-between rounded-xl lg:rounded-l-none lg:rounded-r-xl bg-[#FAF8F2]"
                  >
                    <RightContentPage
                      page={nextPage}
                      lang={lang}
                      isLast={currentIndex + 1 === totalPages - 1}
                      onJoinClick={onJoinClick}
                    />
                  </div>
                )}

                {/* Active Page Sheet That Rotates Around the Left Spine */}
                <div
                  key={currentPage.id}
                  className="relative z-10 h-full min-h-[460px] lg:min-h-[500px] rounded-xl lg:rounded-l-none lg:rounded-r-xl bg-[#FAF8F2] p-6 sm:p-8 xl:p-10 flex flex-col justify-between"
                  style={{
                    transformOrigin: 'left center',
                    transform: `rotateY(${activeFlipDeg}deg)`,
                    backfaceVisibility: 'hidden',
                    boxShadow: isDragging
                      ? '0 20px 35px -10px rgba(28, 25, 23, 0.28)'
                      : '0 4px 12px -4px rgba(28, 25, 23, 0.08)',
                    transition: isDragging
                      ? 'none'
                      : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Subtle Page Edge Curl Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-6 rounded-r-xl"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(28,25,23,0.04) 85%, rgba(28,25,23,0.09) 100%)',
                    }}
                  />

                  <RightContentPage
                    page={currentPage}
                    lang={lang}
                    isLast={currentIndex === totalPages - 1}
                    onJoinClick={onJoinClick}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Book Page Navigation Controls & Chapter Index */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-stone-100 disabled:opacity-40 transition-colors cursor-pointer min-h-[44px]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{lang === 'bn' ? 'আগের পৃষ্ঠা' : 'Previous Page'}</span>
            </button>

            <div
              role="tablist"
              aria-label={lang === 'bn' ? 'বইয়ের পৃষ্ঠাসমূহ' : 'Chronicle book pages'}
              className="flex flex-wrap items-center justify-center gap-1.5"
            >
              {CHRONICLE_PAGES.map((p, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={p.pageNumberLabel[lang]}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 min-w-[36px] rounded-md px-2.5 font-mono text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#14532D] text-[#FAF9F6]'
                        : 'border border-stone-300 bg-white text-stone-700 hover:border-[#14532D]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={currentIndex === totalPages - 1}
              className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] disabled:opacity-40 transition-colors cursor-pointer min-h-[44px]"
            >
              <span>{lang === 'bn' ? 'পরের পৃষ্ঠা' : 'Next Page'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function BookCoverInsideLeft({ lang }: { lang: Language }) {
  return (
    <div className="h-full flex flex-col justify-between">
      <div>
        <div className="text-xs font-mono text-[#14532D] tracking-wide">
          {lang === 'bn' ? 'আবিজা পার্টি · প্রামাণ্য গ্রন্থ' : 'ABIZA PARTY · ARCHIVAL MONOGRAPH'}
        </div>
        <h3 className="mt-4 font-display text-3xl font-semibold text-[#1C1917] leading-tight">
          {lang === 'bn'
            ? 'সাফল্য, সুবিধা ও নাগরিক অবদানের ৩ বছর'
            : 'Three Years of Citizen Service & Proven Outcomes'}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-stone-600">
          {lang === 'bn'
            ? 'এই সংকলনটিতে আবিজা পার্টির মাধ্যমে নাগরিকরা যে সকল সরাসরি সুবিধা পেয়েছেন, দলীয়ভাবে যেসব প্রকল্প সফলভাবে সম্পন্ন হয়েছে এবং সমাজকল্যাণে আমাদের অবদানের পূর্ণ বিবরণ লিপিবদ্ধ রয়েছে।'
            : 'This archival book compiles the direct civic benefits, completed district initiatives, disaster relief operations, and governance audits delivered by Abiza Party.'}
        </p>
      </div>

      <div className="border-t border-stone-300 pt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="font-mono text-2xl font-semibold text-[#14532D] tabular-nums">
            ৬৪ / 64
          </div>
          <div className="text-xs text-stone-600 mt-0.5">
            {lang === 'bn' ? 'জেলায় কার্যক্রম বিস্তৃত' : 'Districts Active'}
          </div>
        </div>
        <div>
          <div className="font-mono text-2xl font-semibold text-[#14532D] tabular-nums">
            ১০০%
          </div>
          <div className="text-xs text-stone-600 mt-0.5">
            {lang === 'bn' ? 'নিরীক্ষিত ও প্রমাণিত তথ্য' : 'Audited & Verified Impact'}
          </div>
        </div>
      </div>
    </div>
  );
}

function LeftOverviewPage({
  page,
  lang,
}: {
  page: ChroniclePage;
  lang: Language;
}) {
  return (
    <div className="h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums border-b border-stone-200 pb-3">
          <span className="font-medium text-[#14532D]">{page.chapterTag[lang]}</span>
          <span className="font-mono">{page.pageNumberLabel[lang]}</span>
        </div>

        <h3 className="mt-5 font-display text-2xl font-semibold text-[#1C1917] leading-snug">
          {page.title[lang]}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          {page.subtitle[lang]}
        </p>

        <div className="mt-6 space-y-4">
          {page.highlights.map((item) => (
            <div
              key={item.heading.en}
              className="rounded-lg border border-stone-200 bg-white/80 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#1C1917]">
                  {item.heading[lang]}
                </span>
                <span className="font-mono text-xs font-semibold text-[#14532D] tabular-nums">
                  {item.metric[lang]}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                {item.detail[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200 text-xs font-display italic text-stone-500">
        {lang === 'bn'
          ? '← ডানে টেনে আগের পৃষ্ঠায় ফিরুন'
          : '← Drag right to return to this page'}
      </div>
    </div>
  );
}

function RightContentPage({
  page,
  lang,
  isLast,
  onJoinClick,
}: {
  page: ChroniclePage;
  lang: Language;
  isLast: boolean;
  onJoinClick: () => void;
}) {
  return (
    <div className="h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 tabular-nums border-b border-stone-200 pb-3">
          <span className="font-semibold text-[#14532D]">{page.chapterTag[lang]}</span>
          <span className="font-mono">{page.pageNumberLabel[lang]}</span>
        </div>

        <h3 className="mt-5 font-display text-2xl sm:text-[26px] font-semibold text-[#1C1917] leading-snug">
          {page.title[lang]}
        </h3>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-stone-600">
          {page.subtitle[lang]}
        </p>

        <div className="mt-6 space-y-4">
          {page.highlights.map((item) => (
            <div
              key={item.heading.en}
              className="rounded-lg border border-stone-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-base font-semibold text-[#1C1917]">
                  {item.heading[lang]}
                </h4>
                <span className="font-mono text-xs font-semibold text-[#14532D] tabular-nums">
                  {item.metric[lang]}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.detail[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-display italic text-stone-500">
          {page.footerNote[lang]}
        </span>
        {isLast && (
          <button
            type="button"
            onClick={onJoinClick}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{lang === 'bn' ? 'সদস্যপদ নিন' : 'Join Abiza Party'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
