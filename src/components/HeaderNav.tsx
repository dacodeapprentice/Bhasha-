import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, Menu, X } from 'lucide-react';
import {
  AppView,
  BOOK_PARTS,
  CHAPTERS,
  CHAPTER_SECTIONS,
  ChapterId,
  PartId,
  REFERENCE_ITEMS,
} from '../data/navigation';
import { SOURCE_CATEGORIES } from '../data/sources';
import { BookSearch } from './BookSearch';

interface HeaderNavProps {
  activeView: AppView;
  activeChapter: ChapterId;
  onSelectChapter: (id: ChapterId, sectionId?: string) => void;
  onSelectResources: (domId?: string) => void;
  onSelectLinks: (domId?: string) => void;
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onCloseDrawer: () => void;
}

export function HeaderNav({
  activeView,
  activeChapter,
  onSelectChapter,
  onSelectResources,
  onSelectLinks,
  isDrawerOpen,
  onOpenDrawer,
  onCloseDrawer,
}: HeaderNavProps) {
  const [openPartId, setOpenPartId] = useState<PartId | null>(null);
  const partsNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openPartId) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        partsNavRef.current &&
        !partsNavRef.current.contains(event.target as Node)
      ) {
        setOpenPartId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openPartId]);

  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(BOOK_PARTS.map((part, idx) => [part.id, idx === 0]))
  );

  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CHAPTERS.map((chapter, idx) => [chapter.id, idx === 0]))
  );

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

  const handleDrawerSectionClick = (chapterId: ChapterId, sectionId?: string) => {
    onSelectChapter(chapterId, sectionId);
    onCloseDrawer();
  };

  const togglePartExpand = (id: PartId) => {
    setExpandedParts((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleChapterExpand = (id: ChapterId) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const isResourcesActive = activeView === 'resources';
  const isLinksActive = activeView === 'links';

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-full max-w-[1280px] items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left Hamburger Menu Trigger + Brand Wordmark + Left-Aligned Menus */}
          <div className="flex min-w-0 items-center gap-2 shrink-0">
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

          {/* Top Bar Menu: equal-width columns automatically distributed by item count */}
          <nav
            ref={partsNavRef}
            aria-label="Book navigation"
            className="hidden lg:grid min-w-0 flex-1 grid-flow-col auto-cols-[minmax(0,1fr)] items-center gap-1 lg:mx-3 xl:mx-5"
          >
            {BOOK_PARTS.map((part) => {
              const partChapters = part.chapterIds
                .map((id) => CHAPTERS.find((c) => c.id === id))
                .filter((c): c is (typeof CHAPTERS)[number] => Boolean(c));
              const isPartActive =
                activeView === 'chapter' &&
                part.chapterIds.includes(activeChapter);
              const isSubmenuOpen = openPartId === part.id;

              return (
                <div
                  key={part.id}
                  className="relative min-w-0"
                  onMouseEnter={() => setOpenPartId(part.id)}
                  onMouseLeave={() =>
                    setOpenPartId((prev) => (prev === part.id ? null : prev))
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setOpenPartId(null);
                    }
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isSubmenuOpen}
                    aria-haspopup="menu"
                    onClick={() =>
                      setOpenPartId((prev) =>
                        prev === part.id ? null : part.id
                      )
                    }
                    className={`group relative flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      isPartActive || isSubmenuOpen
                        ? 'text-teal-800'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <span className="min-w-0 truncate">{part.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isSubmenuOpen ? 'rotate-180 text-teal-700' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2.5 bottom-1.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                        isPartActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>

                  {/* Hoverable Dropdown Submenu: reveals full part title and chapters */}
                  <div
                    className={`absolute left-0 top-full z-50 w-80 max-w-[min(22rem,calc(100vw-2rem))] pt-2 transition-all duration-150 motion-reduce:transition-none ${
                      isSubmenuOpen
                        ? 'pointer-events-auto translate-y-0 opacity-100'
                        : 'pointer-events-none -translate-y-1 opacity-0'
                    }`}
                  >
                    <div
                      role="menu"
                      aria-label={`${part.title} chapters`}
                      className="rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                    >
                      <div className="border-b border-slate-200 px-3 py-2 text-xs text-slate-500">
                        <span className="block font-medium leading-snug text-slate-800">
                          {part.number} · {part.title}
                        </span>
                      </div>

                      {partChapters.length > 0 ? (
                        <ol className="mt-1 divide-y divide-slate-100">
                          {partChapters.map((chapter, idx) => {
                            const isActive = activeChapter === chapter.id;
                            const chapterNum = String(idx + 1).padStart(
                              2,
                              '0'
                            );

                            return (
                              <li key={chapter.id} role="none">
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onSelectChapter(chapter.id);
                                    setOpenPartId(null);
                                  }}
                                  aria-current={isActive ? 'page' : undefined}
                                  className={`flex min-h-[42px] w-full items-baseline gap-2.5 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 ${
                                    isActive
                                      ? 'bg-teal-50/80 text-teal-900'
                                      : 'hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                                    {chapterNum}
                                  </span>
                                  <span
                                    className={`text-sm font-medium ${
                                      isActive
                                        ? 'text-teal-800'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {chapter.title}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      ) : (
                        <p className="px-3 py-3 text-xs leading-relaxed text-slate-500">
                          No chapters added yet.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="group relative min-w-0">
              <button
                type="button"
                onClick={() => {
                  setOpenPartId(null);
                  onSelectResources();
                }}
                aria-current={isResourcesActive ? 'page' : undefined}
                className={`relative flex h-11 w-full min-w-0 items-center justify-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isResourcesActive
                    ? 'text-teal-800'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <span className="min-w-0 truncate">
                  Charts, Maps &amp; Schemes
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2.5 bottom-1.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                    isResourcesActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>

              {/* Hover tooltip revealing the full label when truncated */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-full z-50 pt-2 opacity-0 -translate-y-1 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none"
              >
                <div className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-lg">
                  Charts, Maps &amp; Schemes
                </div>
              </div>
            </div>

            <div className="group relative min-w-0">
              <button
                type="button"
                onClick={() => {
                  setOpenPartId(null);
                  onSelectLinks();
                }}
                aria-current={isLinksActive ? 'page' : undefined}
                className={`relative flex h-11 w-full min-w-0 items-center justify-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isLinksActive
                    ? 'text-teal-800'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <span className="min-w-0 truncate">
                  Links, Documents &amp; Resources
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2.5 bottom-1.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                    isLinksActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>

              {/* Hover tooltip revealing the full label when truncated */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-full z-50 pt-2 opacity-0 -translate-y-1 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none"
              >
                <div className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-lg">
                  Links, Documents &amp; Resources
                </div>
              </div>
            </div>
          </nav>

          {/* Right Top Bar Live Search */}
          <div className="ml-auto flex items-center shrink-0">
            <BookSearch
              activeChapter={activeChapter}
              variant="topbar"
              onSelectResult={(chapterId, sectionId) =>
                onSelectChapter(chapterId, sectionId)
              }
            />
          </div>
        </div>
      </header>

      {/* Left Hamburger Drawer: Book Index Grouped by Parts */}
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

          <div className="border-b border-slate-200 px-5 py-3">
            <BookSearch
              activeChapter={activeChapter}
              variant="drawer"
              onSelectResult={handleDrawerSectionClick}
            />
          </div>

          <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-2 text-xs text-slate-500">
            <span>Parts &amp; Chapters</span>
          </div>

          <nav
            aria-label="Drawer book index"
            className="flex-1 overflow-y-auto px-5 py-3"
          >
            <div className="space-y-4">
              {BOOK_PARTS.map((part) => {
                const isPartExpanded = expandedParts[part.id];
                const partChapters = part.chapterIds
                  .map((id) => CHAPTERS.find((c) => c.id === id))
                  .filter((c): c is (typeof CHAPTERS)[number] => Boolean(c));

                return (
                  <section key={part.id} aria-label={part.title}>
                    <button
                      type="button"
                      onClick={() => togglePartExpand(part.id)}
                      aria-expanded={isPartExpanded}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-left transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-teal-800">
                          {part.number}
                        </p>
                        <p className="truncate font-display text-sm font-semibold text-slate-900">
                          {part.title}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                          isPartExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isPartExpanded &&
                      (partChapters.length > 0 ? (
                        <ol className="mt-2 divide-y divide-slate-200 pl-2">
                          {partChapters.map((chapter, idx) => {
                            const isActive = activeChapter === chapter.id;
                            const isExpanded = expandedChapters[chapter.id];
                            const chapterNum = String(idx + 1).padStart(2, '0');
                            const sections = CHAPTER_SECTIONS[chapter.id];

                            return (
                              <li key={chapter.id} className="py-2">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDrawerChapterClick(chapter.id)
                                    }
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
                                          : 'text-slate-900 group-hover:text-teal-800'
                                      }`}
                                    >
                                      {chapter.title}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleChapterExpand(chapter.id)
                                    }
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
                                            handleDrawerSectionClick(
                                              chapter.id,
                                              section.id
                                            )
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
                      ) : (
                        <p className="mt-2 pl-3 pr-2 text-xs leading-relaxed text-slate-500">
                          No chapters added yet.
                        </p>
                      ))}
                  </section>
                );
              })}

              <section
                aria-label="Charts, Maps & Schemes"
                className="border-t border-slate-200 pt-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectResources();
                    onCloseDrawer();
                  }}
                  aria-current={isResourcesActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isResourcesActive
                      ? 'bg-teal-50/80 text-teal-900'
                      : 'bg-slate-50 text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-teal-800">
                      Quick Reference
                    </p>
                    <p className="truncate font-display text-sm font-semibold">
                      Charts, Maps &amp; Schemes
                    </p>
                  </div>
                </button>

                <ol className="mt-2 ml-3 space-y-0.5">
                  {REFERENCE_ITEMS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectResources(item.domId);
                          onCloseDrawer();
                        }}
                        className="flex min-h-[36px] w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <span className="font-mono tabular-nums text-slate-400 shrink-0">
                          {item.number}
                        </span>
                        <span className="text-slate-600">{item.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>

              <section
                aria-label="Links, Documents & Resources"
                className="border-t border-slate-200 pt-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectLinks();
                    onCloseDrawer();
                  }}
                  aria-current={isLinksActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isLinksActive
                      ? 'bg-teal-50/80 text-teal-900'
                      : 'bg-slate-50 text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-teal-800">
                      Sources &amp; Bibliography
                    </p>
                    <p className="truncate font-display text-sm font-semibold">
                      Links, Documents &amp; Resources
                    </p>
                  </div>
                </button>

                <ol className="mt-2 ml-3 space-y-0.5">
                  {SOURCE_CATEGORIES.map((category) => (
                    <li key={category.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectLinks(category.domId);
                          onCloseDrawer();
                        }}
                        className="flex min-h-[36px] w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <span className="font-mono tabular-nums text-slate-400 shrink-0">
                          {category.number}
                        </span>
                        <span className="text-slate-600">{category.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
}
