import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UI_COPY, type Language } from '../data/partyData';

export type AppPage = 'home' | 'manifesto';

interface HeaderProps {
  lang: Language;
  currentPage: AppPage;
  onNavigatePage: (page: AppPage, sectionId?: string) => void;
}

export function Header({ lang, currentPage, onNavigatePage }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; page: AppPage; sectionId?: string }[] = [
    { label: UI_COPY.nav.manifesto[lang], page: 'manifesto' },
    { label: UI_COPY.nav.leadership[lang], page: 'home', sectionId: 'leadership' },
    { label: UI_COPY.nav.townhalls[lang], page: 'home', sectionId: 'townhalls' },
    { label: UI_COPY.nav.dispatches[lang], page: 'home', sectionId: 'dispatches' },
    {
      label: lang === 'bn' ? '৬৪ জেলা' : '64 Districts',
      page: 'home',
      sectionId: 'district-portal',
    },
  ];

  const handleNavClick = (page: AppPage, sectionId?: string) => {
    setMobileOpen(false);
    onNavigatePage(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-sm cursor-pointer"
        >
          {lang === 'bn' ? 'আবিজা পার্টি' : 'Abiza Party'}
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          {navItems.map((item) => {
            const isManifestoActive =
              item.page === 'manifesto' && currentPage === 'manifesto';
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.page, item.sectionId)}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#14532D] hover:underline underline-offset-4 decoration-[#14532D]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-sm cursor-pointer ${
                  isManifestoActive
                    ? 'text-[#14532D] underline underline-offset-4 decoration-[#14532D]'
                    : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('home', 'membership')}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#14532D] px-4 py-2 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] cursor-pointer"
          >
            {UI_COPY.nav.joinAction[lang]}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-md border border-stone-300 p-2 text-[#1C1917] hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer min-h-[44px] min-w-[44px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF9F6] px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.page, item.sectionId)}
                className="text-left py-2 text-base font-medium text-[#1C1917] hover:text-[#14532D] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('home', 'membership')}
              className="mt-2 w-full rounded-md bg-[#14532D] px-4 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.joinAction[lang]}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
