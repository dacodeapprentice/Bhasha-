import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, Search, X } from 'lucide-react';
import { ChapterId } from '../data/navigation';
import {
  extractLiveSectionsFromMain,
  getQuickSuggestions,
  getSearchPlaceholder,
  LiveSectionContent,
  searchBookContents,
  SearchResult,
} from '../utils/search';

interface BookSearchProps {
  activeChapter: ChapterId;
  onSelectResult: (chapterId: ChapterId, sectionId?: string) => void;
  variant: 'topbar' | 'drawer';
}

export function BookSearch({
  activeChapter,
  onSelectResult,
  variant,
}: BookSearchProps) {
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const liveCacheRef = useRef<Map<string, LiveSectionContent>>(new Map());
  const [contentVersion, setContentVersion] = useState(0);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isCompactOpen, setIsCompactOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Sync live rendered text from <main> so search always reflects actual site content
  useEffect(() => {
    const syncLiveContent = () => {
      const extracted = extractLiveSectionsFromMain(activeChapter);
      if (extracted.size === 0) return;

      let changed = false;
      extracted.forEach((value, key) => {
        const existing = liveCacheRef.current.get(key);
        if (
          !existing ||
          existing.text !== value.text ||
          existing.heading !== value.heading
        ) {
          liveCacheRef.current.set(key, value);
          changed = true;
        }
      });

      if (changed) {
        setContentVersion((v) => v + 1);
      }
    };

    const timer = window.setTimeout(syncLiveContent, 40);

    const mainEl = document.querySelector('main');
    let observer: MutationObserver | null = null;
    if (mainEl && typeof MutationObserver !== 'undefined') {
      let debounceTimer: number | null = null;
      observer = new MutationObserver(() => {
        if (debounceTimer !== null) window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(syncLiveContent, 120);
      });
      observer.observe(mainEl, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [activeChapter]);

  const placeholder = useMemo(
    () => getSearchPlaceholder(),
    [contentVersion]
  );

  const quickSuggestions = useMemo(
    () => getQuickSuggestions(activeChapter),
    [activeChapter, contentVersion]
  );

  const results = useMemo(
    () => searchBookContents(query, activeChapter, liveCacheRef.current),
    [query, activeChapter, contentVersion]
  );

  const isQueryEmpty = query.trim().length === 0;
  const displayedItems: SearchResult[] = isQueryEmpty
    ? quickSuggestions
    : results.slice(0, 8);

  useEffect(() => {
    setActiveIndex(displayedItems.length > 0 ? 0 : -1);
  }, [query, displayedItems.length]);

  useEffect(() => {
    if (variant !== 'topbar') return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsCompactOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variant]);

  useEffect(() => {
    if (isCompactOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isCompactOpen]);

  const handleSelect = (entry: SearchResult) => {
    onSelectResult(entry.chapterId, entry.sectionId);
    setQuery('');
    setIsOpen(false);
    setIsCompactOpen(false);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    setQuery('');
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setIsCompactOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (event.key === 'ArrowDown' && displayedItems.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev + 1) % displayedItems.length);
      return;
    }

    if (event.key === 'ArrowUp' && displayedItems.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        prev <= 0 ? displayedItems.length - 1 : prev - 1
      );
      return;
    }

    if (event.key === 'Enter' && displayedItems.length > 0) {
      event.preventDefault();
      const target = displayedItems[activeIndex >= 0 ? activeIndex : 0];
      if (target) handleSelect(target);
    }
  };

  const showDropdown =
    variant === 'drawer' ? !isQueryEmpty : isOpen;

  const renderResults = () => (
    <div
      role="listbox"
      aria-label={isQueryEmpty ? 'Suggested contents' : 'Search results'}
      className={
        variant === 'topbar'
          ? 'absolute right-0 top-full z-50 mt-2 max-h-96 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-lg sm:w-96'
          : 'mt-2 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1'
      }
    >
      {isQueryEmpty ? (
        <div className="border-b border-slate-100 px-4 py-1.5 text-[11px] font-medium text-slate-500">
          On this site · Quick jump
        </div>
      ) : results.length > 0 ? (
        <div className="border-b border-slate-100 px-4 py-1.5 text-[11px] font-medium text-slate-500">
          {results.length} {results.length === 1 ? 'match' : 'matches'} found
        </div>
      ) : null}

      {!isQueryEmpty && results.length === 0 ? (
        <p className="px-4 py-3 text-xs text-slate-500">
          No chapters, sections, or notes match “{query.trim()}”.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {displayedItems.map((entry, idx) => {
            const isHighlighted = idx === activeIndex;
            const detailText = entry.snippet ?? entry.subtitle;

            return (
              <li key={entry.id} role="option" aria-selected={isHighlighted}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(entry)}
                  className={`flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 ${
                    isHighlighted ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="truncate">{entry.chapterLabel}</span>
                      {entry.sectionNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {entry.sectionNumber}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="truncate text-sm font-medium text-slate-900">
                      {entry.title}
                    </p>
                    <p className="line-clamp-2 text-xs text-slate-500">
                      {detailText}
                    </p>
                  </div>
                  <ArrowDownRight
                    className="mt-1 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  if (variant === 'drawer') {
    return (
      <div ref={containerRef} className="w-full">
        <label htmlFor={inputId} className="sr-only">
          Search site contents
        </label>
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        {showDropdown && renderResults()}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative flex h-10 w-10 items-center justify-end shrink-0 xl:w-52"
    >
      {/* Compact Search Trigger on < xl screens */}
      {!isCompactOpen && (
        <button
          type="button"
          onClick={() => {
            setIsCompactOpen(true);
            setIsOpen(true);
          }}
          aria-label="Search site contents"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 xl:hidden"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Always-visible search bar on xl+, overlaid bar when toggled on smaller screens */}
      <div
        className={
          isCompactOpen
            ? 'absolute right-0 top-0 z-40 flex w-64 max-w-[calc(100vw-6rem)] items-center rounded-lg shadow-sm sm:w-72'
            : 'relative hidden w-full items-center xl:flex'
        }
      >
        <label htmlFor={inputId} className="sr-only">
          Search site contents
        </label>
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
        />
        {(query || isCompactOpen) && (
          <button
            type="button"
            onClick={() => {
              if (query) {
                handleClear();
              } else {
                setIsCompactOpen(false);
                setIsOpen(false);
              }
            }}
            aria-label={query ? 'Clear search' : 'Close search'}
            className="absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {showDropdown && renderResults()}
    </div>
  );
}
