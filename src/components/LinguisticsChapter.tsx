import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';

interface LinguisticsChapterProps {
  onSelectChapter: (id: ChapterId) => void;
}

export function LinguisticsChapter({
  onSelectChapter,
}: LinguisticsChapterProps) {
  const chapterMeta = CHAPTERS[1];
  const sections = CHAPTER_SECTIONS.linguistics;

  return (
    <article id="top" className="w-full">
      {/* Beginning of Chapter: Title & Book-Style Contents Index */}
      <ChapterContentsIndex chapter={chapterMeta} sections={sections} />

      <div className="mx-auto max-w-[1200px] divide-y divide-slate-200 px-5 sm:px-8">
        {/* Section 01: Why Linguistics Helps */}
        <section
          id="ch2-why-linguistics"
          aria-labelledby="ch2-why-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                01.
              </p>
              <h2
                id="ch2-why-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Why Linguistics Helps
              </h2>
            </div>

            <div className="flex max-w-[65ch] flex-col gap-6 lg:col-span-8">
              <div className="space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem]">
                <p>
                  Before we get into actually learning Hindi itself, we will
                  first take a step back and learn how to interpret a few basic
                  linguistic rules.
                </p>
                <p>
                  These rules are essential because they will teach you how to
                  pronounce the words accurately. Once you know how to read them,
                  you will be able to approach new Hindi sounds and vocabulary
                  with clarity instead of guessing how each word should be
                  spoken.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ChapterPagination
          activeChapter="linguistics"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
