import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { AnthemAudioPlayer } from './components/AnthemAudioPlayer';
import { DispatchModal } from './components/DispatchModal';
import { DistrictProposalPortal } from './components/DistrictProposalPortal';
import { Header, type AppPage } from './components/Header';
import { LeaderProfileModal } from './components/LeaderProfileModal';
import { ManifestoPage } from './components/ManifestoPage';
import { MembershipForm } from './components/MembershipForm';
import { PartyChronicleBook } from './components/PartyChronicleBook';
import { PolicyModal } from './components/PolicyModal';
import { ResilientImage } from './components/ResilientImage';
import { TownHallRsvpModal } from './components/TownHallRsvpModal';
import {
  MANIFESTO_PLANKS,
  PARTY_IMAGES,
  PARTY_LEADERS,
  PRESS_DISPATCHES,
  TOWN_HALLS,
  UI_COPY,
  type Language,
  type PartyLeader,
  type PolicyPlank,
  type PressDispatch,
  type TownHallEvent,
} from './data/partyData';

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    window.location.hash === '#manifesto' ? 'manifesto' : 'home'
  );
  const [activePlank, setActivePlank] = useState<PolicyPlank | null>(null);
  const [activeDispatch, setActiveDispatch] = useState<PressDispatch | null>(null);
  const [activeLeader, setActiveLeader] = useState<PartyLeader | null>(null);
  const [townHalls, setTownHalls] = useState<TownHallEvent[]>(TOWN_HALLS);
  const [activeTownHall, setActiveTownHall] = useState<TownHallEvent | null>(null);
  const [memberBonusCount, setMemberBonusCount] = useState(0);
  const [emblemEntered, setEmblemEntered] = useState(false);
  const emblemRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#manifesto') {
        setCurrentPage('manifesto');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (currentPage !== 'home') return;
    const node = emblemRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setEmblemEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEmblemEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [currentPage]);

  const navigateTo = (page: AppPage, sectionId?: string) => {
    setCurrentPage(page);

    if (page === 'manifesto') {
      window.history.replaceState(null, '', '#manifesto');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (sectionId) {
      window.history.replaceState(null, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 40);
      });
    } else {
      window.history.replaceState(null, '', '#');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmSeats = (eventId: string, count: number) => {
    setTownHalls((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seatsAvailable: Math.max(0, ev.seatsAvailable - count) }
          : ev
      )
    );
  };

  const formattedMemberTotal = `${(184200 + memberBonusCount).toLocaleString('en-US')}+`;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <Header lang={lang} currentPage={currentPage} onNavigatePage={navigateTo} />

      <main>
        {/* Operational Utility Ribbon with Language Switcher */}
        <div className="border-b border-stone-200 bg-[#F3F1EC]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 lg:px-8 py-2.5 text-xs text-stone-600">
            <span>{UI_COPY.hero.ribbonText[lang]}</span>
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-[#14532D]" />
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex rounded-md border border-stone-300 bg-white p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  className={`rounded px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                    lang === 'bn'
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </div>

        {currentPage === 'manifesto' ? (
          <ManifestoPage
            lang={lang}
            onBackHome={() => navigateTo('home')}
            onJoinSupport={() => navigateTo('home', 'membership')}
            onInspectPlank={(plank) => setActivePlank(plank)}
          />
        ) : (
          <>
            {/* Hero Section */}
            <section className="mx-auto max-w-[1280px] px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Editorial Copy Column */}
                <div className="lg:col-span-7 flex flex-col justify-between py-2">
                  <div>
                    <p className="text-sm font-semibold text-[#14532D]">
                      {lang === 'bn'
                        ? 'আবিজা পার্টি · জাতীয় নাগরিক ইশতেহার ২০২৬'
                        : 'Abiza Party · National Civic Platform 2026'}
                    </p>
                    <h1
                      className="mt-4 font-display font-semibold tracking-tight text-[#1C1917] leading-[1.14]"
                      style={{
                        fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                        textWrap: 'balance',
                      }}
                    >
                      {UI_COPY.hero.headline[lang]}
                    </h1>
                    <p className="mt-5 text-base leading-relaxed text-[#44403C] max-w-[54ch]">
                      {UI_COPY.hero.subcopy[lang]}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => navigateTo('home', 'membership')}
                      className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-6 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {UI_COPY.hero.primaryCta[lang]}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('manifesto')}
                      className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-[#1C1917] hover:text-[#14532D] transition-colors underline underline-offset-4 decoration-stone-300 hover:decoration-[#14532D] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {UI_COPY.hero.secondaryCta[lang]}
                    </button>
                  </div>
                </div>

                {/* Dominant Editorial Civic Image */}
                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="relative aspect-[3/4] w-full max-w-[450px] mx-auto lg:ml-auto overflow-hidden rounded-xl border border-stone-200 bg-[#EFECE6]">
                    <ResilientImage
                      src={PARTY_IMAGES.heroAssembly}
                      alt={UI_COPY.hero.caption[lang]}
                      titleFallback={
                        lang === 'bn' ? 'আবিজা পার্টি নাগরিক সমাবেশ' : 'Abiza Party Civic Assembly'
                      }
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[10%] inset-x-0 overflow-hidden px-4 select-none"
                    >
                      <div className="animate-banner-ltr w-full flex flex-col items-start whitespace-nowrap">
                        <span className="font-display text-3xl sm:text-[36px] lg:text-[40px] font-bold tracking-tight text-[#FACC15] leading-[1.12] drop-shadow-[0_3px_6px_rgba(0,0,0,0.92)]">
                          জাতীয় আবিজা পার্টি
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs font-display italic text-stone-500 max-w-[450px] mx-auto lg:ml-auto w-full">
                    {UI_COPY.hero.caption[lang]}
                  </p>
                </div>
              </div>
            </section>

            {/* Animated Emblem Showcase Directly Below Figure 1 (Slides Left -> Stops at Exact Center) */}
            <section
              ref={emblemRef}
              aria-label={lang === 'bn' ? 'ঐক্যবদ্ধ বাংলাদেশ' : 'United Bangladesh'}
              className="w-full overflow-hidden bg-[#0A5330] border-y border-[#073E23] py-10 sm:py-14"
            >
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex items-center justify-center">
                <div
                  className={`inline-flex items-center justify-center gap-4 sm:gap-8 ${
                    emblemEntered ? 'animate-slogan-to-center' : 'opacity-0'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-7 sm:w-14 bg-white/35 shrink-0"
                  />
                  <div className="flex flex-col items-center text-center select-none">
                    <span className="font-display font-black italic -skew-x-6 text-2xl sm:text-4xl lg:text-[42px] tracking-tight text-[#FACC15] leading-none [text-shadow:2px_2px_0_#7C2D12,0_6px_16px_rgba(0,0,0,0.45)]">
                      {lang === 'bn' ? 'ঐক্যবদ্ধ' : 'UNITED'}
                    </span>
                    <span className="-mt-1 sm:-mt-1.5 font-display font-black italic -skew-x-6 text-4xl sm:text-6xl lg:text-[68px] tracking-tight text-white leading-[1.05] [text-shadow:2px_3px_0_#991B1B,0_8px_22px_rgba(0,0,0,0.45)]">
                      {lang === 'bn' ? 'বাংলাদেশ' : 'BANGLADESH'}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-7 sm:w-14 bg-white/35 shrink-0"
                  />
                </div>
              </div>
            </section>

            {/* 4-Column Institutional Metrics Strip Below Emblem Showcase */}
            <section className="mx-auto max-w-[1280px] px-6 lg:px-8 pt-10 pb-12">
              <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-stone-200 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
                {UI_COPY.metrics.map((metric, idx) => (
                  <div key={metric.label.en} className="py-5 px-4 sm:px-6 first:pl-0">
                    <div className="font-mono text-2xl lg:text-3xl font-semibold text-[#14532D] tabular-nums">
                      {idx === 1 ? formattedMemberTotal : metric.value}
                    </div>
                    <div className="mt-1 text-sm text-stone-600">{metric.label[lang]}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Concise Manifesto Overview Band Linking to Dedicated Manifesto Page */}
            <section className="mx-auto max-w-[1280px] px-6 lg:px-8 pb-16 lg:pb-20">
              <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:p-10">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-stone-200 pb-6">
                  <div>
                    <p className="text-xs font-semibold text-[#14532D]">
                      {lang === 'bn' ? 'দলীয় নীতিপত্র ২০২৬' : '2026 Policy Agenda'}
                    </p>
                    <h2
                      className="mt-1.5 font-display text-2xl lg:text-3xl font-semibold tracking-tight text-[#1C1917]"
                      style={{ textWrap: 'balance' }}
                    >
                      {UI_COPY.manifestoSection.title[lang]}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('manifesto')}
                    className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
                  >
                    {lang === 'bn'
                      ? 'আলাদা পাতায় সম্পূর্ণ ইশতেহার দেখুন'
                      : 'Open Full Manifesto Page'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {MANIFESTO_PLANKS.slice(0, 3).map((plank) => (
                    <div key={plank.id} className="space-y-2">
                      <div className="text-xs font-medium text-[#14532D]">
                        {plank.number}. {plank.categoryLabel[lang]}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#1C1917] leading-snug">
                        {plank.title[lang]}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">
                        {plank.targetMetric[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 2: Official Dispatches & Press Releases (Directly Below Manifesto Overview) */}
            <section
              id="dispatches"
              className="mx-auto max-w-[1280px] px-6 lg:px-8 pb-16 lg:pb-20 scroll-mt-24"
            >
              <div className="max-w-2xl mb-8">
                <h2
                  className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]"
                  style={{ textWrap: 'balance' }}
                >
                  {UI_COPY.townhallSection.dispatchesTitle[lang]}
                </h2>
              </div>

              <div className="divide-y divide-stone-200 border border-stone-200 bg-white rounded-xl overflow-hidden">
                {PRESS_DISPATCHES.map((item) => (
                  <article key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveDispatch(item)}
                      className="w-full text-left p-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14532D] cursor-pointer group"
                    >
                      <div className="max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
                          <span className="font-medium text-[#14532D]">
                            {item.department[lang]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.readTime[lang]}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                          {item.headline[lang]}
                        </h3>
                        <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                          {item.excerpt[lang]}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] whitespace-nowrap shrink-0">
                        <span>{lang === 'bn' ? 'সম্পূর্ণ বিজ্ঞপ্তি পড়ুন' : 'Read Notice'}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 3: Upcoming Town Halls */}
            <section
              id="townhalls"
              className="border-t border-stone-200 bg-[#F3F1EC]/65 scroll-mt-16"
            >
              <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-16 lg:py-20">
                <div className="max-w-2xl mb-10">
                  <h2
                    className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]"
                    style={{ textWrap: 'balance' }}
                  >
                    {UI_COPY.townhallSection.title[lang]}
                  </h2>
                  <p className="mt-2.5 text-base text-stone-600">
                    {UI_COPY.townhallSection.subtitle[lang]}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {townHalls.map((event) => (
                    <article
                      key={event.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 tabular-nums">
                          <span className="font-semibold text-[#14532D]">
                            {event.district[lang]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{event.dateLabel[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{event.timeRange}</span>
                        </div>

                        <h3 className="mt-2.5 font-display text-xl font-semibold text-[#1C1917] leading-snug">
                          {event.title[lang]}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium text-stone-700">
                          {event.venue[lang]} · {event.speakers[lang]}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-stone-600">
                          {event.topic[lang]}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-stone-600 tabular-nums">
                          {event.seatsAvailable > 0
                            ? lang === 'bn'
                              ? `${event.seatsAvailable}টি আসন বাকি`
                              : `${event.seatsAvailable} seats left`
                            : lang === 'bn'
                              ? 'আসন পূর্ণ'
                              : 'Full capacity'}
                        </span>
                        <button
                          type="button"
                          disabled={event.seatsAvailable === 0}
                          onClick={() => setActiveTownHall(event)}
                          className="rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {UI_COPY.townhallSection.rsvpBtn[lang]}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Party Anthem (Audio Only) Directly Below Town Halls */}
            <AnthemAudioPlayer lang={lang} />

            {/* Section 4: National Leadership & Founding Charter (Moved to Dispatches' Previous Slot) */}
            <section
              id="leadership"
              className="border-t border-stone-200 bg-[#FAF9F6] scroll-mt-16"
            >
              <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-16 lg:py-20">
                <div className="max-w-2xl mb-12">
                  <h2
                    className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]"
                    style={{ textWrap: 'balance' }}
                  >
                    {UI_COPY.leadershipSection.title[lang]}
                  </h2>
                  <p className="mt-3 text-base text-stone-600">
                    {UI_COPY.leadershipSection.subtitle[lang]}
                  </p>
                </div>

                {/* Three Leadership Portraits */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {PARTY_LEADERS.map((leader) => (
                    <article
                      key={leader.id}
                      className="overflow-hidden rounded-xl border border-stone-200 bg-white flex flex-col hover:border-[#14532D]/40 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveLeader(leader)}
                        className="flex flex-col flex-1 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14532D]"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden border-b border-stone-200">
                          <ResilientImage
                            src={leader.image}
                            alt={leader.imageAlt[lang]}
                            titleFallback={leader.name[lang]}
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between w-full">
                          <div>
                            <p className="text-xs font-medium text-[#14532D]">
                              {leader.role[lang]}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                              {leader.name[lang]}
                            </h3>
                            <p className="mt-0.5 text-xs text-stone-500">
                              {leader.constituency[lang]}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-stone-600">
                              {leader.bio[lang]}
                            </p>
                          </div>
                          <div className="mt-5 pt-4 border-t border-stone-100 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                            <span>
                              {lang === 'bn'
                                ? 'পুরো ভূমিকা ও দায়িত্ব দেখুন'
                                : 'View Full Role & Mandate'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </button>
                    </article>
                  ))}
                </div>

                {/* Founding Charter Pull Quote + Civic Infrastructure Showcase */}
                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <blockquote className="lg:col-span-6 border-y border-stone-300 py-8">
                    <p className="font-display italic text-xl lg:text-2xl leading-relaxed text-[#1C1917]">
                      {UI_COPY.leadershipSection.charterQuote[lang]}
                    </p>
                    <footer className="mt-4 text-xs font-medium text-stone-600">
                      {UI_COPY.leadershipSection.charterAttribution[lang]}
                    </footer>
                  </blockquote>

                  <div className="lg:col-span-6 overflow-hidden rounded-xl border border-stone-200 bg-white grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-6 aspect-[16/10] sm:aspect-auto w-full overflow-hidden border-b sm:border-b-0 sm:border-r border-stone-200">
                      <ResilientImage
                        src={PARTY_IMAGES.civicCenter}
                        alt={
                          lang === 'bn'
                            ? 'আধুনিক গণগ্রন্থাগার ও নাগরিক কেন্দ্র পরিকল্পনা'
                            : 'Modern public library and community civic center courtyard'
                        }
                        titleFallback="Civic Center Blueprint"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-6 p-6 flex flex-col justify-center">
                      <div className="text-xs font-medium text-[#14532D]">
                        {lang === 'bn'
                          ? 'নাগরিক অবকাঠামো রূপকল্প'
                          : 'Civic Infrastructure Vision'}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-stone-600">
                        {lang === 'bn'
                          ? 'প্রতিটি পৌরসভায় উন্মুক্ত পাঠাগার, ডিজিটাল সেবা কেন্দ্র এবং সবুজ নাগরিক চত্বর গড়ে তোলার মডেল।'
                          : 'Neighborhood public libraries, e-service halls, and shaded green civic plazas planned across every municipality.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Interactive 3D Page-Flipping Achievements & Benefits Book */}
            <PartyChronicleBook
              lang={lang}
              onJoinClick={() => navigateTo('home', 'membership')}
            />

            {/* Section 6: 64-District Interactive Map & Citizen Proposal Portal */}
            <DistrictProposalPortal lang={lang} />

            {/* Section 7: Citizen Membership & Volunteer Portal */}
            <section
              id="membership"
              className="border-t border-stone-200 bg-[#FAF9F6] scroll-mt-20"
            >
              <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-16 lg:py-20">
                <div className="max-w-2xl mb-10">
                  <h2
                    className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]"
                    style={{ textWrap: 'balance' }}
                  >
                    {UI_COPY.membershipSection.title[lang]}
                  </h2>
                  <p className="mt-2.5 text-base text-stone-600">
                    {UI_COPY.membershipSection.subtitle[lang]}
                  </p>
                </div>

                <MembershipForm
                  lang={lang}
                  onMemberRegistered={() => setMemberBonusCount((c) => c + 1)}
                />
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-stone-200 bg-[#FAF9F6]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="font-display text-lg font-bold tracking-tight text-[#1C1917]">
              {lang === 'bn' ? 'আবিজা পার্টি' : 'Abiza Party'}
            </div>
            <p className="mt-1.5 text-sm text-stone-600">
              {lang === 'bn'
                ? 'কেন্দ্রীয় কার্যালয়: বাড়ি ১৮, নাগরিক এভিনিউ, ঢাকা ১২০৫'
                : 'Central Secretariat: House 18, Civic Avenue, Dhaka 1205'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-stone-600">
            <button
              type="button"
              onClick={() => navigateTo('manifesto')}
              className="hover:text-[#14532D] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.manifesto[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'leadership')}
              className="hover:text-[#14532D] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.leadership[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'townhalls')}
              className="hover:text-[#14532D] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.townhalls[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'membership')}
              className="hover:text-[#14532D] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.joinAction[lang]}
            </button>
            <a
              href="mailto:contact@abizaparty.org"
              className="font-medium text-[#1C1917] hover:text-[#14532D] transition-colors"
            >
              contact@abizaparty.org
            </a>
          </div>

          <p className="text-xs text-stone-500">
            {lang === 'bn'
              ? '© ২০২৬ আবিজা পার্টি। সর্বস্বত্ব সংরক্ষিত।'
              : '© 2026 Abiza Party. All rights reserved.'}
          </p>
        </div>
      </footer>

      <PolicyModal
        plank={activePlank}
        lang={lang}
        onClose={() => setActivePlank(null)}
        onJoinSupport={() => navigateTo('home', 'membership')}
      />

      <DispatchModal
        dispatch={activeDispatch}
        lang={lang}
        onClose={() => setActiveDispatch(null)}
        onJoinSupport={() => navigateTo('home', 'membership')}
      />

      <LeaderProfileModal
        leader={activeLeader}
        lang={lang}
        onClose={() => setActiveLeader(null)}
        onJoinSupport={() => navigateTo('home', 'membership')}
      />

      <TownHallRsvpModal
        event={activeTownHall}
        lang={lang}
        onClose={() => setActiveTownHall(null)}
        onConfirmSeats={handleConfirmSeats}
      />
    </div>
  );
}
