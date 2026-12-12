import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Loader2,
  Newspaper,
  Search,
} from 'lucide-react';
import {
  MANIFESTO_PLANKS,
  POLICY_FILTERS,
  UI_COPY,
  type Language,
  type PolicyCategoryKey,
  type PolicyPlank,
} from '../data/partyData';

interface NewsItem {
  headline: string;
  summary: string;
  sourceName: string;
  publishedTime: string;
  url?: string;
}

interface NewsSource {
  title: string;
  url: string;
  domain: string;
}

interface NewsSearchResult {
  query: string;
  items: NewsItem[];
  rawText: string;
  sources: NewsSource[];
  fetchedAt: string;
}

interface ManifestoPageProps {
  lang: Language;
  onBackHome: () => void;
  onJoinSupport: () => void;
  onInspectPlank: (plank: PolicyPlank) => void;
}

const QUICK_NEWS_TOPICS = [
  { bn: 'আজকের বাংলাদেশের প্রধান খবর', en: 'Bangladesh Top News Today' },
  { bn: 'অর্থনীতি ও বাজার', en: 'Bangladesh Economy & Market' },
  { bn: 'শিক্ষা ও কর্মসংস্থান', en: 'Education & Jobs' },
  { bn: 'কৃষি ও আবহাওয়া', en: 'Agriculture & Weather' },
  { bn: 'রাজনীতি ও নির্বাচন', en: 'Politics & Election Commission' },
];

export function ManifestoPage({
  lang,
  onBackHome,
  onJoinSupport,
  onInspectPlank,
}: ManifestoPageProps) {
  const [policyFilter, setPolicyFilter] = useState<PolicyCategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingNews, setIsSearchingNews] = useState(false);
  const [newsError, setNewsError] = useState('');
  const [newsResult, setNewsResult] = useState<NewsSearchResult | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPlanks = MANIFESTO_PLANKS.filter((item) => {
    const matchesCategory = policyFilter === 'all' || item.category === policyFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const searchable = [
      item.title.bn,
      item.title.en,
      item.summary.bn,
      item.summary.en,
      item.categoryLabel.bn,
      item.categoryLabel.en,
      ...item.keyMeasures.bn,
      ...item.keyMeasures.en,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  const executeBangladeshNewsSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    setSearchQuery(trimmed);
    setIsSearchingNews(true);
    setNewsError('');

    try {
      const response = await fetch('/api/bangladesh-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, lang }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error ||
            (lang === 'bn'
              ? 'সংবাদ অনুসন্ধান করা সম্ভব হয়নি।'
              : 'Unable to fetch news results.')
        );
      }

      setNewsResult(data as NewsSearchResult);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'নেটওয়ার্ক সমস্যার কারণে সংবাদ পাওয়া যায়নি।'
            : 'Network error while fetching Bangladesh news.';
      setNewsError(msg);
      setNewsResult(null);
    } finally {
      setIsSearchingNews(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void executeBangladeshNewsSearch(searchQuery);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-10 lg:py-14">
      {/* Breadcrumb Back Action */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D] hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'bn' ? 'মূল পাতায় ফিরে যান' : 'Back to Home Page'}
        </button>

        <span className="text-xs font-mono text-stone-500 tabular-nums">
          {lang === 'bn'
            ? `দলীয় নীতি নথি ২০২৬ · মোট ${MANIFESTO_PLANKS.length}টি মূল ইশতেহার`
            : `Charter Policy Document 2026 · ${MANIFESTO_PLANKS.length} Core Planks`}
        </span>
      </div>

      {/* Manifesto Page Header */}
      <div className="max-w-3xl mb-10">
        <p className="text-sm font-semibold text-[#14532D]">
          {lang === 'bn'
            ? 'আবিজা পার্টি · পূর্ণাঙ্গ জাতীয় পুনর্গঠন ইশতেহার ও বাংলাদেশ সংবাদ অনুসন্ধান'
            : 'Abiza Party · Full National Manifesto & Bangladesh News Search'}
        </p>
        <h1
          className="mt-3 font-display font-semibold tracking-tight text-[#1C1917] leading-[1.14]"
          style={{
            fontSize: 'clamp(2rem, 3.6vw, 3.1rem)',
            textWrap: 'balance',
          }}
        >
          {UI_COPY.manifestoSection.title[lang]}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          {lang === 'bn'
            ? 'আবিজা পার্টির প্রতিটি নির্বাচনী প্রতিশ্রুতি দেখুন এবং নিচের সার্চ বারে বাংলাদেশের যেকোনো সাম্প্রতিক খবর লিখে সরাসরি অনুসন্ধান করুন।'
            : 'Explore Abiza Party’s 2026 manifesto commitments or search any current Bangladesh news topic directly from the search bar below.'}
        </p>
      </div>

      {/* Filter Tabs + Bangladesh News & Manifesto Search Bar */}
      <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 mb-10 space-y-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={
                lang === 'bn'
                  ? 'বাংলাদেশের সকল খবর ও ইশতেহার খুঁজুন'
                  : 'Search all Bangladesh news and manifesto topics'
              }
              placeholder={
                lang === 'bn'
                  ? 'বাংলাদেশের যেকোনো খবর বা ইশতেহারের বিষয় লিখে খুঁজুন (যেমন: ঢাকা, নির্বাচন, কৃষি, অর্থনীতি)...'
                  : 'Search any Bangladesh news or policy topic (e.g. Dhaka, economy, election, agriculture)...'
              }
              className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSearchingNews || !searchQuery.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-6 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSearchingNews ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{lang === 'bn' ? 'খোঁজা হচ্ছে...' : 'Searching...'}</span>
              </>
            ) : (
              <>
                <Newspaper className="h-4 w-4" />
                <span>
                  {lang === 'bn' ? 'বাংলাদেশ খবর খুঁজুন' : 'Search Bangladesh News'}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Quick Topic Shortcuts + Manifesto Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-stone-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-stone-500">
              {lang === 'bn' ? 'দ্রুত সংবাদ অনুসন্ধান:' : 'Quick News:'}
            </span>
            {QUICK_NEWS_TOPICS.map((topic) => (
              <button
                key={topic.en}
                type="button"
                disabled={isSearchingNews}
                onClick={() => void executeBangladeshNewsSearch(topic[lang])}
                className="rounded-md border border-stone-200 bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-[#14532D] hover:text-[#14532D] transition-colors cursor-pointer"
              >
                {topic[lang]}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter manifesto policies"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-[#F3F1EC] p-1 self-start lg:self-auto"
          >
            {POLICY_FILTERS.map((filter) => {
              const active = policyFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setPolicyFilter(filter.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-[#FAF9F6] font-semibold'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {filter.label[lang]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Bangladesh News Search Results Panel */}
      {(isSearchingNews || newsError || newsResult) && (
        <section
          aria-live="polite"
          className="mb-12 rounded-xl border border-stone-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#14532D]">
                {lang === 'bn'
                  ? 'বাংলাদেশ সংবাদ অনুসন্ধান ফলাফল'
                  : 'Bangladesh News Search Results'}
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1C1917]">
                {newsResult
                  ? lang === 'bn'
                    ? `“${newsResult.query}” বিষয়ে সাম্প্রতিক খবর`
                    : `Latest Bangladesh News for “${newsResult.query}”`
                  : lang === 'bn'
                    ? 'সংবাদ সংগ্রহ করা হচ্ছে...'
                    : 'Retrieving latest Bangladesh news...'}
              </h2>
            </div>

            {!isSearchingNews && (
              <button
                type="button"
                onClick={() => {
                  setNewsResult(null);
                  setNewsError('');
                }}
                className="rounded-md border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                {lang === 'bn' ? 'ফলাফল বন্ধ করুন' : 'Clear News Results'}
              </button>
            )}
          </div>

          {isSearchingNews && (
            <div className="py-10 flex items-center justify-center gap-3 text-sm text-stone-600">
              <Loader2 className="h-5 w-5 animate-spin text-[#14532D]" />
              <span>
                {lang === 'bn'
                  ? 'বাংলাদেশের সংবাদমাধ্যম থেকে সর্বশেষ তথ্য যাচাই করা হচ্ছে...'
                  : 'Searching verified Bangladesh news outlets...'}
              </span>
            </div>
          )}

          {newsError && !isSearchingNews && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {newsError}
            </div>
          )}

          {newsResult && !isSearchingNews && (
            <div className="mt-6 space-y-6">
              {newsResult.items.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {newsResult.items.map((item, index) => (
                    <article
                      key={`${item.headline}-${index}`}
                      className="rounded-lg border border-stone-200 bg-[#FAF9F6] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
                          {item.sourceName && (
                            <span className="font-semibold text-[#14532D]">
                              {item.sourceName}
                            </span>
                          )}
                          {item.sourceName && item.publishedTime && (
                            <span aria-hidden="true">·</span>
                          )}
                          {item.publishedTime && <span>{item.publishedTime}</span>}
                        </div>
                        <h3 className="mt-2 font-display text-lg font-semibold text-[#1C1917] leading-snug">
                          {item.headline}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-stone-600">
                          {item.summary}
                        </p>
                      </div>
                      {item.url && (
                        <div className="mt-4 pt-3 border-t border-stone-200">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline underline-offset-4"
                          >
                            {lang === 'bn' ? 'মূল সংবাদ পড়ুন' : 'Read Full Article'}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="whitespace-pre-line text-sm leading-relaxed text-[#44403C]">
                  {newsResult.rawText}
                </div>
              )}

              {/* Grounded Source Citations */}
              {newsResult.sources.length > 0 && (
                <div className="border-t border-stone-200 pt-5">
                  <h3 className="text-xs font-semibold text-stone-500 mb-3">
                    {lang === 'bn'
                      ? 'যাচাইকৃত সংবাদ সূত্র ও লিংক'
                      : 'Verified News Sources & Links'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {newsResult.sources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-md border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-xs hover:border-[#14532D] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#1C1917] truncate">
                            {src.title}
                          </div>
                          <div className="text-stone-500 truncate">{src.domain}</div>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 text-[#14532D] shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Detailed Manifesto Planks List */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
          {lang === 'bn' ? 'আবিজা পার্টির নির্বাচনী ইশতেহার' : 'Abiza Party Manifesto Planks'}
        </h2>
        {normalizedQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'সব ইশতেহার দেখান' : 'Show All Planks'}
          </button>
        )}
      </div>

      {filteredPlanks.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-sm text-stone-600">
            {lang === 'bn'
              ? 'এই শব্দটির সাথে সরাসরি কোনো দলীয় ইশতেহার মেলেনি — তবে ওপরের "বাংলাদেশ খবর খুঁজুন" বাটনে ক্লিক করে আপনি সরাসরি বাংলাদেশের সংবাদ দেখতে পারেন।'
              : 'No manifesto plank matches that exact keyword — click "Search Bangladesh News" above to search national news on this topic.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPlanks.map((plank) => (
            <article
              key={plank.id}
              className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 transition-colors hover:border-stone-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
                    <span className="font-semibold text-[#14532D]">
                      {plank.number}. {plank.categoryLabel[lang]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{plank.timeline[lang]}</span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#1C1917] leading-snug">
                    {plank.title[lang]}
                  </h3>
                  <p className="text-base leading-relaxed text-stone-600">
                    {plank.summary[lang]}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    <div>
                      <span className="text-stone-500">
                        {lang === 'bn' ? 'লক্ষ্যমাত্রা: ' : 'Target: '}
                      </span>
                      <span className="font-mono font-semibold text-[#14532D] tabular-nums">
                        {plank.targetMetric[lang]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-stone-200 pt-5 lg:pt-0 lg:pl-8">
                  <div>
                    <h4 className="text-xs font-semibold text-stone-500 mb-3">
                      {lang === 'bn'
                        ? 'বাস্তবায়ন পদক্ষেপসমূহ'
                        : 'Key Legislative Measures'}
                    </h4>
                    <ul className="space-y-2.5">
                      {plank.keyMeasures[lang].map((step) => (
                        <li
                          key={step}
                          className="flex items-start gap-2.5 text-sm text-[#44403C]"
                        >
                          <Check className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
                    <span className="text-xs text-stone-500 truncate">
                      {plank.fundingNote[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectPlank(plank)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {UI_COPY.manifestoSection.viewBrief[lang]}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Bottom Call-to-Action */}
      <div className="mt-12 rounded-xl border border-stone-200 bg-[#F3F1EC] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917]">
            {lang === 'bn'
              ? 'এই ইশতেহার বাস্তবায়নে আপনার এলাকার প্রতিনিধি হোন'
              : 'Help Bring This Platform to Your Constituency'}
          </h3>
          <p className="mt-1.5 text-sm text-stone-600 max-w-xl">
            {lang === 'bn'
              ? 'আবিজা পার্টির নীতি-গবেষণা বা জেলা কমিটিতে যুক্ত হয়ে স্থানীয় সমস্যা ও প্রস্তাবনা জমা দিন।'
              : 'Enroll as a citizen member or policy volunteer to contribute proposals from your district.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onJoinSupport}
          className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-5 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {UI_COPY.hero.primaryCta[lang]}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
