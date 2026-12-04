import { BookOpen } from 'lucide-react';
import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';

interface UpcomingChapterProps {
  chapterId: Exclude<ChapterId, 'welcome' | 'pronunciation'>;
  onSelectChapter: (id: ChapterId) => void;
}

export function UpcomingChapter({
  chapterId,
  onSelectChapter,
}: UpcomingChapterProps) {
  const chapterMeta =
    CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[2];
  const sections = CHAPTER_SECTIONS[chapterId];

  return (
    <article id="top" className="w-full">
      <ChapterContentsIndex chapter={chapterMeta} sections={sections} />

      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="flex flex-col items-start gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{chapterMeta.number}</span>
              <span aria-hidden="true">·</span>
              <span>Coming Soon</span>
            </div>

            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              This chapter will be written next.
            </h2>

            <p className="max-w-[58ch] text-sm leading-relaxed text-slate-600 sm:text-base">
              Chapters are being added bit by bit as study moves forward. Below
              are the main topics planned for{' '}
              <span className="font-medium text-slate-900">
                {chapterMeta.title}
              </span>
              .
            </p>
          </div>

          <ol className="mt-8 divide-y divide-slate-200 border-t border-slate-200">
            {sections.map((section) => (
              <li
                key={section.id}
                id={section.id}
                className="scroll-mt-20 flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                  {section.number}
                </span>
                <div>
                  <p className="text-base font-medium text-slate-900">
                    {section.title}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {section.summary}
                  </p>
                </div>
              </li>
            ))}
          </ol>

        </div>

        <div className="mt-4 border-t border-slate-200">
          <ChapterPagination
            activeChapter={chapterId}
            onSelectChapter={onSelectChapter}
          />
        </div>
      </div>
    </article>
  );
}
