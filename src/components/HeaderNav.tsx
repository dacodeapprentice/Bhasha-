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

type TopMenuId = 'lessons' | 'library';
type DrawerGroupId = 'lessons' | 'library';
type DrawerLibrarySectionId = 'resources' | 'links';

interface DrawerMenuState {
  groups: Record<DrawerGroupId, boolean>;
  parts: Record<string, boolean>;
  chapters: Record<string, boolean>;
  librarySections: Record<DrawerLibrarySectionId, boolean>;
}

const DRAWER_COOKIE_NAME = 'bhasha_drawer_state';
const DRAWER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const DEFAULT_DRAWER_STATE: DrawerMenuState = {
  groups: { lessons: false, library: false },
  parts: {},
  chapters: {},
  librarySections: { resources: false, links: false },
};

function readDrawerStateCookie(): DrawerMenuState {
  if (typeof document === 'undefined') return DEFAULT_DRAWER_STATE;

  try {
    const match = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${DRAWER_COOKIE_NAME}=`));

    if (!match) return DEFAULT_DRAWER_STATE;

    const rawValue = match.slice(DRAWER_COOKIE_NAME.length + 1);
    const parsed = JSON.parse(decodeURIComponent(rawValue)) as Partial<DrawerMenuState>;

    return {
      groups: {
        lessons: Boolean(parsed.groups?.lessons),
        library: Boolean(parsed.groups?.library),
      },
      parts:
        parsed.parts && typeof parsed.parts === 'object' ? parsed.parts : {},
      chapters:
        parsed.chapters && typeof parsed.chapters === 'object'
          ? parsed.chapters
          : {},
      librarySections: {
        resources: Boolean(parsed.librarySections?.resources),
        links: Boolean(parsed.librarySections?.links),
      },
    };
  } catch {
    return DEFAULT_DRAWER_STATE;
  }
}

function writeDrawerStateCookie(state: DrawerMenuState) {
  if (typeof document === 'undefined') return;

  try {
    const serialized = encodeURIComponent(JSON.stringify(state));
    document.cookie = `${DRAWER_COOKIE_NAME}=${serialized}; Path=/; Max-Age=${DRAWER_COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch {
    // Ignore cookie write failures (e.g., restricted browser contexts)
  }
}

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
  const [openMenuId, setOpenMenuId] = useState<TopMenuId | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenuId) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  // All drawer menus start closed on first visit; user toggles are persisted in a cookie
  const [drawerState, setDrawerState] = useState<DrawerMenuState>(() =>
    readDrawerStateCookie()
  );

  const updateDrawerState = (
    updater: (prev: DrawerMenuState) => DrawerMenuState
  ) => {
    setDrawerState((prev) => {
      const next = updater(prev);
      writeDrawerStateCookie(next);
      return next;
    });
  };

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

  const toggleGroupExpand = (id: DrawerGroupId) => {
    updateDrawerState((prev) => ({
      ...prev,
      groups: {
        ...prev.groups,
        [id]: !prev.groups[id],
      },
    }));
  };

  const togglePartExpand = (id: PartId) => {
    updateDrawerState((prev) => ({
      ...prev,
      parts: {
        ...prev.parts,
        [id]: !prev.parts[id],
      },
    }));
  };

  const toggleChapterExpand = (id: ChapterId) => {
    updateDrawerState((prev) => ({
      ...prev,
      chapters: {
        ...prev.chapters,
        [id]: !prev.chapters[id],
      },
    }));
  };

  const toggleLibrarySectionExpand = (id: DrawerLibrarySectionId) => {
    updateDrawerState((prev) => ({
      ...prev,
      librarySections: {
        ...prev.librarySections,
        [id]: !prev.librarySections[id],
      },
    }));
  };

  const isLessonsActive = activeView === 'chapter';
  const isResourcesActive = activeView === 'resources';
  const isLinksActive = activeView === 'links';
  const isLibraryActive = isResourcesActive || isLinksActive;

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-full max-w-[1280px] items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
          {/* Left Hamburger Menu Trigger + Brand Wordmark */}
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

          {/* Top Bar Navigation: Lessons & Library */}
          <nav
            ref={navRef}
            aria-label="Book navigation"
            className="hidden md:flex items-center gap-2 md:ml-4 lg:ml-6"
          >
            {/* Lessons Dropdown (groups all Parts & Chapters) */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenuId('lessons')}
              onMouseLeave={() =>
                setOpenMenuId((prev) => (prev === 'lessons' ? null : prev))
              }
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setOpenMenuId(null);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={openMenuId === 'lessons'}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenMenuId((prev) =>
                    prev === 'lessons' ? null : 'lessons'
                  )
                }
                className={`relative inline-flex h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isLessonsActive || openMenuId === 'lessons'
                    ? 'text-teal-800'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <span>Lessons</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                    openMenuId === 'lessons' ? 'rotate-180 text-teal-700' : ''
                  }`}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 bottom-1.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                    isLessonsActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>

              <div
                className={`absolute left-0 top-full z-50 w-96 max-w-[calc(100vw-2rem)] pt-2 transition-all duration-150 motion-reduce:transition-none ${
                  openMenuId === 'lessons'
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                <div
                  role="menu"
                  aria-label="Lessons parts and chapters"
                  className="max-h-[75vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                >
                  <div className="border-b border-slate-200 px-3 py-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-800">
                      Lessons · Parts &amp; Chapters
                    </span>
                  </div>

                  <div className="mt-1 divide-y divide-slate-200">
                    {BOOK_PARTS.map((part) => {
                      const partChapters = part.chapterIds
                        .map((id) => CHAPTERS.find((c) => c.id === id))
                        .filter((c): c is (typeof CHAPTERS)[number] =>
                          Boolean(c)
                        );

                      return (
                        <div key={part.id} className="py-2 first:pt-1.5 last:pb-1">
                          <p className="px-3 pb-1 text-[11px] font-medium text-teal-800">
                            {part.number} · {part.title}
                          </p>

                          {partChapters.length > 0 ? (
                            <ol className="space-y-0.5">
                              {partChapters.map((chapter, idx) => {
                                const isActive =
                                  activeView === 'chapter' &&
                                  activeChapter === chapter.id;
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
                                        setOpenMenuId(null);
                                      }}
                                      aria-current={isActive ? 'page' : undefined}
                                      className={`flex min-h-[40px] w-full items-baseline gap-2.5 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 ${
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
                            <p className="px-3 py-1.5 text-xs text-slate-500">
                              No chapters added yet.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Library Dropdown (groups Charts, Maps & Schemes + Links, Documents & Resources) */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenuId('library')}
              onMouseLeave={() =>
                setOpenMenuId((prev) => (prev === 'library' ? null : prev))
              }
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setOpenMenuId(null);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={openMenuId === 'library'}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenMenuId((prev) =>
                    prev === 'library' ? null : 'library'
                  )
                }
                className={`relative inline-flex h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isLibraryActive || openMenuId === 'library'
                    ? 'text-teal-800'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <span>Library</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                    openMenuId === 'library' ? 'rotate-180 text-teal-700' : ''
                  }`}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 bottom-1.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                    isLibraryActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>

              <div
                className={`absolute left-0 top-full z-50 w-80 max-w-[calc(100vw-2rem)] pt-2 transition-all duration-150 motion-reduce:transition-none ${
                  openMenuId === 'library'
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0'
                }`}
              >
                <div
                  role="menu"
                  aria-label="Library resources"
                  className="rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                >
                  <div className="border-b border-slate-200 px-3 py-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-800">
                      Library · Charts &amp; Resources
                    </span>
                  </div>

                  <ul className="mt-1 divide-y divide-slate-100">
                    <li role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectResources();
                          setOpenMenuId(null);
                        }}
                        aria-current={isResourcesActive ? 'page' : undefined}
                        className={`flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 ${
                          isResourcesActive
                            ? 'bg-teal-50/80 text-teal-900'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`text-sm font-medium ${
                            isResourcesActive
                              ? 'text-teal-800'
                              : 'text-slate-900'
                          }`}
                        >
                          Charts, Maps &amp; Schemes
                        </span>
                        <span className="text-xs text-slate-500">
                          Interactive map, diacritic &amp; IPA reference charts
                        </span>
                      </button>
                    </li>

                    <li role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectLinks();
                          setOpenMenuId(null);
                        }}
                        aria-current={isLinksActive ? 'page' : undefined}
                        className={`flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 ${
                          isLinksActive ? 'bg-teal-50/80 text-teal-900' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`text-sm font-medium ${
                            isLinksActive ? 'text-teal-800' : 'text-slate-900'
                          }`}
                        >
                          Links, Documents &amp; Resources
                        </span>
                        <span className="text-xs text-slate-500">
                          Standards, official PDFs, datasets &amp; script fonts
                        </span>
                      </button>
                    </li>
                  </ul>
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

      {/* Left Hamburger Drawer: Grouped into Lessons & Library (all closed by default, persisted in cookie) */}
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

          <nav
            aria-label="Drawer book index"
            className="flex-1 overflow-y-auto px-5 py-4"
          >
            <div className="space-y-3">
              {/* Group 1: Lessons (contains all Parts & Chapters) */}
              <section aria-label="Lessons">
                <button
                  type="button"
                  onClick={() => toggleGroupExpand('lessons')}
                  aria-expanded={drawerState.groups.lessons}
                  className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-slate-900">
                      Lessons
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Parts &amp; chapters
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      drawerState.groups.lessons ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {drawerState.groups.lessons && (
                  <div className="mt-2.5 space-y-2.5 pl-2">
                    {BOOK_PARTS.map((part) => {
                      const isPartExpanded = Boolean(
                        drawerState.parts[part.id]
                      );
                      const partChapters = part.chapterIds
                        .map((id) => CHAPTERS.find((c) => c.id === id))
                        .filter((c): c is (typeof CHAPTERS)[number] =>
                          Boolean(c)
                        );

                      return (
                        <div key={part.id}>
                          <button
                            type="button"
                            onClick={() => togglePartExpand(part.id)}
                            aria-expanded={isPartExpanded}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg bg-slate-50/80 px-3 py-2 text-left transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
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
                              <ol className="mt-1.5 divide-y divide-slate-200 pl-2">
                                {partChapters.map((chapter, idx) => {
                                  const isActive =
                                    activeView === 'chapter' &&
                                    activeChapter === chapter.id;
                                  const isExpanded = Boolean(
                                    drawerState.chapters[chapter.id]
                                  );
                                  const chapterNum = String(idx + 1).padStart(
                                    2,
                                    '0'
                                  );
                                  const sections = CHAPTER_SECTIONS[chapter.id];

                                  return (
                                    <li key={chapter.id} className="py-1.5">
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDrawerChapterClick(chapter.id)
                                          }
                                          aria-current={
                                            isActive ? 'page' : undefined
                                          }
                                          className="group flex min-h-[40px] flex-1 items-baseline gap-2.5 rounded-md px-1.5 py-1.5 text-left transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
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
                                          aria-label={`${
                                            isExpanded ? 'Collapse' : 'Expand'
                                          } sections for ${chapter.title}`}
                                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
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
                                                className="flex min-h-[34px] w-full items-baseline gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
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
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Group 2: Library (contains Charts, Maps & Schemes + Links, Documents & Resources) */}
              <section aria-label="Library">
                <button
                  type="button"
                  onClick={() => toggleGroupExpand('library')}
                  aria-expanded={drawerState.groups.library}
                  className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-slate-900">
                      Library
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Charts, maps &amp; resources
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      drawerState.groups.library ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {drawerState.groups.library && (
                  <div className="mt-2.5 space-y-2.5 pl-2">
                    {/* Charts, Maps & Schemes */}
                    <div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectResources();
                            onCloseDrawer();
                          }}
                          aria-current={isResourcesActive ? 'page' : undefined}
                          className={`flex min-h-[44px] flex-1 flex-col justify-center rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                            isResourcesActive
                              ? 'bg-teal-50/80 text-teal-900'
                              : 'bg-slate-50/80 text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <p className="text-[11px] font-medium text-teal-800">
                            Quick Reference
                          </p>
                          <p className="truncate font-display text-sm font-semibold">
                            Charts, Maps &amp; Schemes
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleLibrarySectionExpand('resources')
                          }
                          aria-expanded={drawerState.librarySections.resources}
                          aria-label={`${
                            drawerState.librarySections.resources
                              ? 'Collapse'
                              : 'Expand'
                          } Charts, Maps & Schemes items`}
                          className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-150 ${
                              drawerState.librarySections.resources
                                ? 'rotate-180'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {drawerState.librarySections.resources && (
                        <ol className="mt-1.5 ml-3 space-y-0.5">
                          {REFERENCE_ITEMS.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectResources(item.domId);
                                  onCloseDrawer();
                                }}
                                className="flex min-h-[34px] w-full items-baseline gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                              >
                                <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                  {item.number}
                                </span>
                                <span className="text-slate-600">
                                  {item.title}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>

                    {/* Links, Documents & Resources */}
                    <div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectLinks();
                            onCloseDrawer();
                          }}
                          aria-current={isLinksActive ? 'page' : undefined}
                          className={`flex min-h-[44px] flex-1 flex-col justify-center rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                            isLinksActive
                              ? 'bg-teal-50/80 text-teal-900'
                              : 'bg-slate-50/80 text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <p className="text-[11px] font-medium text-teal-800">
                            Sources &amp; Bibliography
                          </p>
                          <p className="truncate font-display text-sm font-semibold">
                            Links, Documents &amp; Resources
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleLibrarySectionExpand('links')}
                          aria-expanded={drawerState.librarySections.links}
                          aria-label={`${
                            drawerState.librarySections.links
                              ? 'Collapse'
                              : 'Expand'
                          } Links, Documents & Resources categories`}
                          className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-150 ${
                              drawerState.librarySections.links
                                ? 'rotate-180'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {drawerState.librarySections.links && (
                        <ol className="mt-1.5 ml-3 space-y-0.5">
                          {SOURCE_CATEGORIES.map((category) => (
                            <li key={category.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectLinks(category.domId);
                                  onCloseDrawer();
                                }}
                                className="flex min-h-[34px] w-full items-baseline gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors duration-150 hover:bg-slate-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                              >
                                <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                  {category.number}
                                </span>
                                <span className="text-slate-600">
                                  {category.title}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
}
