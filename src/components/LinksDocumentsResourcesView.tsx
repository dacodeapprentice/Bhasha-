import { useMemo, useState } from 'react';
import { ArrowUpRight, Printer, Search, X } from 'lucide-react';
import { ChapterId } from '../data/navigation';
import { SOURCE_CATEGORIES, SourceCategoryId } from '../data/sources';

interface LinksDocumentsResourcesViewProps {
  onSelectChapter: (id: ChapterId, sectionId?: string) => void;
}

const SHORT_CATEGORY_LABELS: Record<SourceCategoryId, string> = {
  'scripts-diacritics': 'Devanagari & Diacritics',
  'phonetics-ipa': 'Phonetics (IPA)',
  'languages-context': 'India & Languages',
  'maps-cartography': 'Maps & Cartography',
  'typography-fonts': 'Fonts & Scripts',
};

export function LinksDocumentsResourcesView({
  onSelectChapter,
}: LinksDocumentsResourcesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    SourceCategoryId | 'all'
  >('all');
  const [query, setQuery] = useState('');

  const totalItems = useMemo(
    () => SOURCE_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0),
    []
  );

  const filteredCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return SOURCE_CATEGORIES.filter(
      (cat) => selectedCategory === 'all' || cat.id === selectedCategory
    )
      .map((cat) => {
        if (!normalized) return cat;

        const matchingItems = cat.items.filter(
          (item) =>
            item.title.toLowerCase().includes(normalized) ||
            item.kind.toLowerCase().includes(normalized) ||
            item.publisher.toLowerCase().includes(normalized) ||
            item.description.toLowerCase().includes(normalized) ||
            (item.usedIn?.label.toLowerCase().includes(normalized) ?? false)
        );

        return { ...cat, items: matchingItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, query]);

  const scrollToSection = (domId: string) => {
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasActiveFilter = selectedCategory !== 'all' || query.trim().length > 0;

  return (
    <article id="top" className="w-full">
      {/* Page Header & Category Index */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-xs font-medium text-teal-800">
            Sources &amp; Bibliography
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Links, Documents &amp; Resources
          </h1>
          <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-slate-600 sm:text-[1.0625rem]">
            An organized index of the official Unicode charts, IPA references,
            language data, map datasets, and regional script fonts consulted to
            build Bhasha. Use these links to verify symbols, explore deeper
            readings, or inspect original source documents.
          </p>

          <nav
            aria-label="Links, documents and resources index"
            className="mt-8 print:hidden"
          >
            <ol className="divide-y divide-slate-200 border-y border-slate-200">
              {SOURCE_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setQuery('');
                      window.setTimeout(
                        () => scrollToSection(category.domId),
                        20
                      );
                    }}
                    className="group flex w-full flex-col gap-1 py-4 text-left transition-colors duration-150 hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-2"
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                        {category.number}
                      </span>
                      <span className="text-base font-medium text-slate-900 group-hover:text-teal-800">
                        {category.title}
                      </span>
                    </div>
                    <span className="pl-7 text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0 sm:pl-0">
                      {category.items.length}{' '}
                      {category.items.length === 1 ? 'source' : 'sources'}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {/* Filter Bar & Source Sections */}
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 print:hidden lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter sources by category"
            className="flex flex-wrap items-center gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                selectedCategory === 'all'
                  ? 'bg-teal-800 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              All ({totalItems})
            </button>
            {SOURCE_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  selectedCategory === category.id
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {SHORT_CATEGORY_LABELS[category.id]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-56 sm:flex-initial">
              <label htmlFor="sources-search" className="sr-only">
                Filter links, documents and resources
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="sources-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter sources..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print List</span>
            </button>
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-slate-600">
              No links or documents match “{query.trim()}”.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setQuery('');
                }}
                className="mt-3 text-xs font-medium text-teal-800 underline underline-offset-4 hover:text-teal-900"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredCategories.map((category) => (
              <section
                key={category.id}
                id={category.domId}
                className="scroll-mt-20 py-10 first:pt-8 last:pb-6"
              >
                <div className="max-w-[68ch]">
                  <p className="font-mono text-xs tabular-nums text-teal-800">
                    {category.number}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900">
                    {category.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {category.summary}
                  </p>
                </div>

                <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200 bg-white">
                  {category.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 px-4 py-4 transition-colors duration-150 hover:bg-slate-50/70 sm:px-5 lg:flex-row lg:items-start lg:justify-between lg:gap-8"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-base font-medium text-slate-900 underline-offset-4 transition-colors duration-150 hover:text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                          >
                            <span>{item.title}</span>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-slate-400 print:hidden"
                              aria-hidden="true"
                            />
                          </a>
                          <span className="text-xs text-slate-500">
                            {item.kind}
                          </span>
                        </div>

                        <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-slate-600">
                          {item.description}
                        </p>

                        <p className="mt-1.5 font-mono text-[11px] text-slate-400 break-all">
                          {item.publisher}
                          <span className="hidden print:inline">
                            {' '}
                            — {item.url}
                          </span>
                        </p>
                      </div>

                      {item.usedIn && (
                        <div className="shrink-0 pt-0.5 print:hidden">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectChapter(
                                item.usedIn!.chapterId,
                                item.usedIn!.sectionId
                              )
                            }
                            className="text-xs font-medium text-teal-800 whitespace-nowrap underline-offset-4 transition-colors duration-150 hover:text-teal-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                          >
                            Used in {item.usedIn.label}
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
