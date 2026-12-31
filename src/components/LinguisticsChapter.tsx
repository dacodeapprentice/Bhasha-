import { type Dispatch, type SetStateAction } from 'react';
import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';
import {
  StudyResourceSection,
  StudyResourceStateMap,
} from './StudyResource';

interface LinguisticsChapterProps {
  onSelectChapter: (id: ChapterId) => void;
  onSelectResources: (domId?: string) => void;
  resourceState: StudyResourceStateMap;
  onResourceStateChange: Dispatch<SetStateAction<StudyResourceStateMap>>;
}

export function LinguisticsChapter({
  onSelectChapter,
  onSelectResources,
  resourceState,
  onResourceStateChange,
}: LinguisticsChapterProps) {
  const chapterMeta = CHAPTERS[1];
  const sections = CHAPTER_SECTIONS.linguistics;
  const diacriticsSection = sections[1];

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

        {/* Section 02: Diacritic Code & Marks (connected to Charts, Maps & Schemes) */}
        {diacriticsSection?.resource && (
          <StudyResourceSection
            id={diacriticsSection.id}
            number={diacriticsSection.number}
            title={diacriticsSection.title}
            summary="A diacritic is a small mark added above, below, beside, or through a basic letter—like the bar in ā, the dot in ṭ, or the accent in é—to show a specific change in pronunciation. Together, these marks form a compact “diacritic code” that lets familiar letters represent exact sounds."
            resourceId={diacriticsSection.resource.id}
            resourceState={resourceState}
            onResourceStateChange={onResourceStateChange}
            linkLabel="Open in Charts, Maps & Schemes"
            onLinkClick={() =>
              onSelectResources(`ref-${diacriticsSection.resource!.id}`)
            }
          >
            <div className="mt-2 space-y-5 border-t border-slate-200 pt-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Why it was invented
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  The basic Roman alphabet only has 26 letters, yet spoken
                  languages around the world use far more vowels, tongue
                  positions, nasal tones, and consonant sounds. Instead of
                  inventing dozens of brand-new characters that readers would
                  have to memorize from scratch, scribes and linguists—beginning
                  with ancient Greek and medieval European scholars, and later
                  the 19th-century <strong>IAST</strong> standard for Sanskrit
                  and Hindi—added tiny marks to existing letters so every sound
                  could be written cleanly.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Its purpose in learning Hindi
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  In plain English spelling, words like <em>kam</em> (“less”)
                  and <em>kām</em> (“work”) look nearly identical—yet holding
                  the vowel longer turns one word into a completely different
                  one. Diacritic marks give you a clear, consistent map of vowel
                  length (<strong>ā, ī, ū</strong>), curled retroflex tongue
                  sounds (<strong>ṭ, ḍ, ṇ</strong>), soft nasalization (
                  <strong>ṃ, ā̃</strong>), and borrowed sounds (
                  <strong>z, f, q</strong>) so you can pronounce Hindi accurately
                  from the very first page, even before finishing Devanagari.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  How to use this chart
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  This reference is not meant for memorizing. Throughout the
                  website, Latin examples will be provided to explain how to
                  pronounce certain Hindi words, and these diacritic codes will
                  guide you on how to read those Latin examples accurately.
                  Treat this sheet as a lookup guide and come back to consult it
                  whenever you need as you move through the book.
                </p>
              </div>
            </div>
          </StudyResourceSection>
        )}

        <ChapterPagination
          activeChapter="linguistics"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
