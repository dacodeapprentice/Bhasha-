import { ArrowDownRight } from 'lucide-react';
import { BOOK_PARTS, ChapterMeta, ChapterSectionLink } from '../data/navigation';

interface ChapterContentsIndexProps {
  chapter: ChapterMeta;
  sections: ChapterSectionLink[];
}

export function ChapterContentsIndex({
  chapter,
  sections,
}: ChapterContentsIndexProps) {
  const part = BOOK_PARTS.find((p) => p.id === chapter.partId);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Chapter Title & Epigraph */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium tracking-wide text-teal-800">
              {part && (
                <>
                  <span>{part.number}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{part.title}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                </>
              )}
              <span>{chapter.number}</span>
            </div>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-slate-900 text-balance">
              {chapter.title}
            </h1>
            <p className="max-w-[44ch] text-sm leading-relaxed text-slate-600 sm:text-base">
              {chapter.subtitle}
            </p>
          </div>

          {/* Book-Style Index List */}
          <div className="lg:col-span-7">
            <div className="border-y border-slate-300/80 py-5">
              <div className="pb-3">
                <h2 className="font-display text-lg font-medium tracking-tight text-slate-900">
                  Contents
                </h2>
              </div>

              <nav aria-label={`${chapter.title} index`}>
                <ol className="space-y-1">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          scrollToSection(section.id);
                        }}
                        title={section.summary}
                        className="group flex min-h-[40px] items-center gap-2.5 py-1.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                          {section.number}
                        </span>
                        <span className="font-display text-sm font-medium text-slate-800 underline-offset-4 transition-colors duration-150 group-hover:text-teal-800 group-hover:underline sm:text-base">
                          {section.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className="mx-1 min-w-[1.5rem] flex-1 self-end border-b border-dotted border-slate-300 mb-1.5"
                        />
                        <ArrowDownRight
                          className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-teal-700"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
