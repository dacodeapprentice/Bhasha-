import { type Dispatch, type SetStateAction } from 'react';
import { ChapterId, REFERENCE_ITEMS } from '../data/navigation';
import {
  StudyResourceSection,
  StudyResourceStateMap,
} from './StudyResource';

interface ChartsMapsSchemesViewProps {
  onSelectChapter: (id: ChapterId, sectionId?: string) => void;
  resourceState: StudyResourceStateMap;
  onResourceStateChange: Dispatch<SetStateAction<StudyResourceStateMap>>;
}

export function ChartsMapsSchemesView({
  onSelectChapter,
  resourceState,
  onResourceStateChange,
}: ChartsMapsSchemesViewProps) {
  const scrollToRef = (domId: string) => {
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article id="top" className="w-full">
      {/* Page Header & Quick Reference Index (auto-derived from chapter contents) */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-xs font-medium text-teal-800">
            Quick Reference Library
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Charts, Maps &amp; Schemes
          </h1>
          <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-slate-600 sm:text-[1.0625rem]">
            Open any interactive map, visual chart, or printable study scheme
            directly from here. Every item stays linked to its chapter section
            and keeps your current view and selections in sync.
          </p>

          <nav aria-label="Charts, maps and schemes index" className="mt-8">
            <ol className="divide-y divide-slate-200 border-y border-slate-200">
              {REFERENCE_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToRef(item.domId)}
                    className="group flex w-full flex-col gap-1 py-4 text-left transition-colors duration-150 hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-2"
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                        {item.number}
                      </span>
                      <div className="min-w-0">
                        <span className="text-base font-medium text-slate-900 group-hover:text-teal-800">
                          {item.title}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          {item.kind}
                        </span>
                      </div>
                    </div>
                    <span className="pl-7 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0 sm:pl-0">
                      From {item.sourceLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {/* Connected Reference Sections */}
      <div className="mx-auto max-w-[1200px] divide-y divide-slate-200 px-5 sm:px-8">
        {REFERENCE_ITEMS.map((item) => (
          <StudyResourceSection
            key={item.id}
            id={item.domId}
            number={item.number}
            title={item.title}
            summary={item.summary}
            resourceId={item.id}
            resourceState={resourceState}
            onResourceStateChange={onResourceStateChange}
            linkLabel={`Open in ${item.sourceLabel}`}
            onLinkClick={() =>
              onSelectChapter(item.chapterId, item.chapterSectionId)
            }
          />
        ))}
      </div>
    </article>
  );
}
