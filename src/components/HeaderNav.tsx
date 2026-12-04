import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, Menu, X } from 'lucide-react';
import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';

interface HeaderNavProps {
  activeChapter: ChapterId;
  onSelectChapter: (id: ChapterId, sectionId?: string) => void;
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onCloseDrawer: () => void;
}

export function HeaderNav({
  activeChapter,
  onSelectChapter,
  isDrawerOpen,
  onOpenDrawer,
  onCloseDrawer,
}: HeaderNavProps) {
  const [expandedChapters, setExpandedChapters] = useState<Record<ChapterId, boolean>>({
    welcome: true,
    pronunciation: false,
    vowels: false,
    consonants: false,
    phrases: false,
  });

  useEffect(() => {
    setExpandedChapters((prev) => ({
      ...prev,
      [activeChapter]: true,
    }));
  }, [activeChapter]);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, onCloseDrawer]);

  const handleDrawerChapterClick = (id: ChapterId) => {
    onSelectChapter(id);
    onCloseDrawer();
  };

  const handleDrawerSectionClick = (chapterId: ChapterId, sectionId: string) => {
    onSelectChapter(chapterId, sectionId);
    onCloseDrawer();
  };

  const toggleChapterExpand = (id: ChapterId) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
          {/* Left Hamburger Menu Trigger + Single-Element Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open book index menu"
              aria-expanded={isDrawerOpen}
              aria-controls="left-navigation-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 transition-colors duration-150 hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                onSelectChapter('welcome');
              }}
              className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
            >
              Bhasha
            </a>
          </div>

          {/* Top Bar Chapter Navigation */}
          <nav
            aria-label="Book chapters"
            className="hidden md:flex items-center gap-4 lg:gap-7"
          >
            {CHAPTERS.map((chapter) => {
              const isActive = activeChapter === chapter.id;
              const isUpcoming = chapter.status === 'upcoming';
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectChapter(chapter.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
                    isActive
                      ? 'text-teal-800'
                      : isUpcoming
                        ? 'text-slate-400 hover:text-slate-700'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {chapter.navLabel}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Left Hamburger Drawer: Book Index Format */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-200 motion-reduce:transition-none ${
          isDrawerOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isDrawerOpen}
      >
        <div
          onClick={onCloseDrawer}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
        />

        <aside
          id="left-navigation-drawer"
          aria-label="Book index"
          className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[90vw] flex-col border-r border-slate-200 bg-white sm:w-96 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap">
                Bhasha · Book Index
              </span>
            </div>
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close book index menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-2 text-xs text-slate-500">
            <span>Chapters &amp; Topics</span>
            <span>Status</span>
          </div>

          <nav
            aria-label="Drawer book index"
            className="flex-1 overflow-y-auto px-5 py-3"
          >
            <ol className="divide-y divide-slate-200">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = activeChapter === chapter.id;
                const isUpcoming = chapter.status === 'upcoming';
                const isExpanded = expandedChapters[chapter.id];
                const chapterNum = String(idx + 1).padStart(2, '0');
                const sections = CHAPTER_SECTIONS[chapter.id];

                return (
                  <li key={chapter.id} className="py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDrawerChapterClick(chapter.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className="group flex min-h-[44px] flex-1 items-baseline gap-2.5 rounded-md px-1.5 py-2 text-left transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                          {chapterNum}
                        </span>
                        <span
                          className={`text-sm font-medium transition-colors duration-150 ${
                            isActive
                              ? 'text-teal-800'
                              : isUpcoming
                                ? 'text-slate-500 group-hover:text-slate-800'
                                : 'text-slate-900 group-hover:text-teal-800'
                          }`}
                        >
                          {chapter.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className="mx-1 hidden flex-1 border-b border-dotted border-slate-300 sm:block"
                        />
                        <span
                          className={`ml-auto text-xs whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'font-medium text-teal-700'
                              : isUpcoming
                                ? 'text-slate-400'
                                : 'text-slate-500'
                          }`}
                        >
                          {isActive ? 'Reading' : isUpcoming ? 'Soon' : 'Open'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleChapterExpand(chapter.id)}
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} sections for ${chapter.title}`}
                        className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <ol className="mt-1 ml-7 space-y-0.5">
                        {sections.map((section) => (
                          <li key={section.id}>
                            <button
                              type="button"
                              onClick={() =>
                                handleDrawerSectionClick(chapter.id, section.id)
                              }
                              className="flex min-h-[36px] w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                            >
                              <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                {section.number}
                              </span>
                              <span className="text-slate-600">
                                {section.title}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>
      </div>
    </>
  );
}
