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
                  You do not need to be a linguist to speak or read Hindi—but a
                  handful of simple ideas about how human language works removes
                  almost all the mystery from the script and sounds you are
                  about to meet.
                </p>
                <p>
                  Instead of memorizing letters as random shapes or guessing why
                  a sentence feels flipped around, this short chapter gives you
                  a calm mental map: how sounds are made in the mouth, how
                  writing systems differ from one another, and how Hindi builds
                  sentences differently from English.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-teal-800">
                  Keep in your notebook
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  Three quick words will return throughout this book:{' '}
                  <strong className="font-semibold text-slate-900">
                    aspiration
                  </strong>{' '}
                  (a small puff of air),{' '}
                  <strong className="font-semibold text-slate-900">
                    abugida
                  </strong>{' '}
                  (consonants with a built-in vowel), and{' '}
                  <strong className="font-semibold text-slate-900">
                    postposition
                  </strong>{' '}
                  (words like <em>in</em> or <em>on</em> placed after the noun).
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
