import {
  BOOK_PARTS,
  CHAPTERS,
  CHAPTER_SECTIONS,
  ChapterId,
  PartId,
} from '../data/navigation';

export type SearchEntryKind = 'part' | 'chapter' | 'section';

export interface SearchEntry {
  id: string;
  chapterId: ChapterId;
  chapterNumber: string;
  chapterLabel: string;
  partLabel: string;
  sectionId?: string;
  sectionNumber?: string;
  title: string;
  subtitle: string;
  status: 'available' | 'upcoming';
  kind: SearchEntryKind;
  searchText: string;
  bodyText?: string;
}

export interface SearchResult extends SearchEntry {
  snippet?: string;
}

export interface LiveSectionContent {
  sectionId: string;
  heading: string;
  text: string;
}

function getPartMap(): Record<PartId, (typeof BOOK_PARTS)[number]> {
  return Object.fromEntries(BOOK_PARTS.map((p) => [p.id, p])) as Record<
    PartId,
    (typeof BOOK_PARTS)[number]
  >;
}

function getChapterMap(): Record<ChapterId, (typeof CHAPTERS)[number]> {
  return Object.fromEntries(CHAPTERS.map((ch) => [ch.id, ch])) as Record<
    ChapterId,
    (typeof CHAPTERS)[number]
  >;
}

function buildSnippet(text: string, query: string): string | undefined {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  const normalizedQuery = query.trim().toLowerCase();
  if (!cleanText || !normalizedQuery) return undefined;

  const lower = cleanText.toLowerCase();
  const firstToken = normalizedQuery.split(/\s+/).filter(Boolean)[0];
  const matchIndex =
    lower.indexOf(normalizedQuery) >= 0
      ? lower.indexOf(normalizedQuery)
      : firstToken
        ? lower.indexOf(firstToken)
        : -1;

  if (matchIndex < 0) return undefined;

  const windowBefore = 36;
  const windowAfter = 76;
  const start = Math.max(0, matchIndex - windowBefore);
  const end = Math.min(cleanText.length, matchIndex + windowAfter);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < cleanText.length ? '…' : '';
  return `${prefix}${cleanText.slice(start, end).trim()}${suffix}`;
}

export function extractLiveSectionsFromMain(
  activeChapter: ChapterId
): Map<string, LiveSectionContent> {
  const map = new Map<string, LiveSectionContent>();
  if (typeof document === 'undefined') return map;

  const mainEl = document.querySelector('main');
  if (!mainEl) return map;

  const sectionEls = mainEl.querySelectorAll<HTMLElement>('section[id], li[id]');
  sectionEls.forEach((el) => {
    const id = el.id?.trim();
    if (!id || id === 'top' || id.startsWith('ref-')) return;

    const headingEl = el.querySelector('h1, h2, h3');
    const heading = headingEl?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    if (!text) return;

    map.set(`${activeChapter}:${id}`, {
      sectionId: id,
      heading,
      text,
    });
  });

  return map;
}

export function getSearchPlaceholder(): string {
  const partCount = BOOK_PARTS.length;
  const chapterCount = CHAPTERS.length;

  if (partCount === 1) {
    return `Search ${BOOK_PARTS[0].title}…`;
  }

  return `Search ${partCount} parts, ${chapterCount} chapters…`;
}

export function getQuickSuggestions(activeChapter: ChapterId): SearchEntry[] {
  const partMap = getPartMap();
  const chapterMap = getChapterMap();
  const currentChapter = chapterMap[activeChapter];
  const suggestions: SearchEntry[] = [];

  if (currentChapter) {
    const currentPart = partMap[currentChapter.partId];
    const currentSections = CHAPTER_SECTIONS[activeChapter] ?? [];
    currentSections.slice(0, 4).forEach((section) => {
      suggestions.push({
        id: `quick-section-${activeChapter}-${section.id}`,
        chapterId: activeChapter,
        chapterNumber: currentChapter.number,
        chapterLabel: currentChapter.navLabel,
        partLabel: currentPart ? `${currentPart.number} · ${currentPart.title}` : '',
        sectionId: section.id,
        sectionNumber: section.number,
        title: section.title,
        subtitle: section.summary,
        status: currentChapter.status,
        kind: 'section',
        searchText: '',
      });
    });
  }

  CHAPTERS.filter((ch) => ch.id !== activeChapter)
    .slice(0, 3)
    .forEach((chapter) => {
      const part = partMap[chapter.partId];
      suggestions.push({
        id: `quick-chapter-${chapter.id}`,
        chapterId: chapter.id,
        chapterNumber: chapter.number,
        chapterLabel: chapter.navLabel,
        partLabel: part ? `${part.number} · ${part.title}` : '',
        title: chapter.title,
        subtitle: chapter.subtitle,
        status: chapter.status,
        kind: 'chapter',
        searchText: '',
      });
    });

  return suggestions;
}

export function buildSearchIndex(
  activeChapter: ChapterId,
  liveSectionCache: Map<string, LiveSectionContent>
): SearchEntry[] {
  const partMap = getPartMap();
  const chapterMap = getChapterMap();
  const entries: SearchEntry[] = [];
  const indexedSectionKeys = new Set<string>();

  // 1. Parts
  BOOK_PARTS.forEach((part) => {
    const firstChapterId = part.chapterIds[0];
    const firstChapter = firstChapterId ? chapterMap[firstChapterId] : undefined;
    if (!firstChapter) return;

    const partChapters = part.chapterIds
      .map((id) => chapterMap[id])
      .filter(Boolean);
    const hasAvailable = partChapters.some((ch) => ch.status === 'available');
    const chapterCountLabel =
      partChapters.length === 1
        ? '1 chapter'
        : `${partChapters.length} chapters`;

    entries.push({
      id: `part-${part.id}`,
      chapterId: firstChapter.id,
      chapterNumber: part.number,
      chapterLabel: part.number,
      partLabel: `${part.number} · ${part.title}`,
      title: part.title,
      subtitle: `${chapterCountLabel} · ${part.subtitle}`,
      status: hasAvailable ? 'available' : 'upcoming',
      kind: 'part',
      searchText: `${part.number} ${part.title} ${part.subtitle} ${partChapters.map((c) => c.title).join(' ')}`.toLowerCase(),
    });
  });

  // 2. Chapters
  CHAPTERS.forEach((chapter) => {
    const part = partMap[chapter.partId];
    const partLabel = part ? `${part.number} · ${part.title}` : '';
    entries.push({
      id: `chapter-${chapter.id}`,
      chapterId: chapter.id,
      chapterNumber: chapter.number,
      chapterLabel: chapter.navLabel,
      partLabel,
      title: chapter.title,
      subtitle: chapter.subtitle,
      status: chapter.status,
      kind: 'chapter',
      searchText: `${partLabel} ${chapter.number} ${chapter.navLabel} ${chapter.title} ${chapter.subtitle}`.toLowerCase(),
    });
  });

  // 3. Structured Sections (+ merged live DOM prose)
  (Object.keys(CHAPTER_SECTIONS) as ChapterId[]).forEach((chapterId) => {
    const chapter = chapterMap[chapterId];
    if (!chapter) return;
    const part = partMap[chapter.partId];
    const partLabel = part ? `${part.number} · ${part.title}` : '';

    CHAPTER_SECTIONS[chapterId].forEach((section) => {
      const liveKey = `${chapterId}:${section.id}`;
      indexedSectionKeys.add(liveKey);
      const live = liveSectionCache.get(liveKey);
      const bodyText = live?.text ?? '';

      entries.push({
        id: `section-${chapterId}-${section.id}`,
        chapterId,
        chapterNumber: chapter.number,
        chapterLabel: chapter.navLabel,
        partLabel,
        sectionId: section.id,
        sectionNumber: section.number,
        title: section.title,
        subtitle: section.summary,
        status: chapter.status,
        kind: 'section',
        bodyText,
        searchText: `${partLabel} ${chapter.number} ${chapter.navLabel} ${chapter.title} ${section.number} ${section.title} ${section.summary} ${bodyText}`.toLowerCase(),
      });
    });
  });

  // 4. Any extra live DOM sections rendered in a chapter that aren't in CHAPTER_SECTIONS yet
  liveSectionCache.forEach((live, key) => {
    if (indexedSectionKeys.has(key)) return;
    const [rawChapterId] = key.split(':');
    const chapterId = (rawChapterId as ChapterId) || activeChapter;
    const chapter = chapterMap[chapterId];
    if (!chapter || !live.heading) return;
    const part = partMap[chapter.partId];
    const partLabel = part ? `${part.number} · ${part.title}` : '';

    entries.push({
      id: `live-section-${key}`,
      chapterId,
      chapterNumber: chapter.number,
      chapterLabel: chapter.navLabel,
      partLabel,
      sectionId: live.sectionId,
      title: live.heading,
      subtitle: live.text.slice(0, 110),
      status: chapter.status,
      kind: 'section',
      bodyText: live.text,
      searchText: `${partLabel} ${chapter.title} ${live.heading} ${live.text}`.toLowerCase(),
    });
  });

  return entries;
}

export function searchBookContents(
  query: string,
  activeChapter: ChapterId,
  liveSectionCache: Map<string, LiveSectionContent>
): SearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const index = buildSearchIndex(activeChapter, liveSectionCache);

  const kindOrder: Record<SearchEntryKind, number> = {
    part: 0,
    chapter: 1,
    section: 2,
  };

  return index
    .filter((entry) => tokens.every((token) => entry.searchText.includes(token)))
    .map<SearchResult>((entry) => {
      const titleMatches = entry.title.toLowerCase().includes(normalized);
      const subtitleMatches = entry.subtitle.toLowerCase().includes(normalized);
      const snippet =
        !titleMatches && !subtitleMatches && entry.bodyText
          ? buildSnippet(entry.bodyText, normalized)
          : undefined;
      return { ...entry, snippet };
    })
    .sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(normalized) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(normalized) ? 0 : 1;
      if (aTitle !== bTitle) return aTitle - bTitle;

      const aActiveChapter = a.chapterId === activeChapter ? 0 : 1;
      const bActiveChapter = b.chapterId === activeChapter ? 0 : 1;
      if (kindOrder[a.kind] !== kindOrder[b.kind]) {
        return kindOrder[a.kind] - kindOrder[b.kind];
      }
      if (aActiveChapter !== bActiveChapter) {
        return aActiveChapter - bActiveChapter;
      }
      return 0;
    });
}
