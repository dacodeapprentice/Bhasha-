import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';
import { SharedOriginsScheme } from './SharedOriginsScheme';

interface WelcomeChapterProps {
  onSelectChapter: (id: ChapterId) => void;
}

export function WelcomeChapter({ onSelectChapter }: WelcomeChapterProps) {
  const chapterMeta = CHAPTERS[0];
  const sections = CHAPTER_SECTIONS.welcome;

  return (
    <article id="top" className="w-full">
      {/* Beginning of Chapter: Title & Book-Style Contents Index */}
      <ChapterContentsIndex chapter={chapterMeta} sections={sections} />

      <div className="mx-auto max-w-[1200px] divide-y divide-slate-200 px-5 sm:px-8">
        {/* Section 01: Welcome */}
        <section
          id="ch1-welcome"
          aria-labelledby="ch1-welcome-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                01.
              </p>
              <h2
                id="ch1-welcome-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Welcome
              </h2>
            </div>

            <div className="flex max-w-[65ch] flex-col gap-8 lg:col-span-8">
              <div className="space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem]">
                <p>
                  Welcome to <strong className="font-semibold text-slate-900">Bhasha</strong>,
                  a quiet, chapter-by-chapter study book designed to guide you
                  through learning Hindi from the very beginning. Whether you
                  are picking up the language out of curiosity, heritage, or
                  personal study, everything here is arranged so you can move
                  forward calmly and at your own pace.
                </p>
                <p>
                  As this book grows, you will find clear, structured chapters
                  covering how Hindi characters sound, how to recognize and form
                  the Devanagari script, how words fit together, and the
                  everyday expressions used in real conversation. By the end of
                  this journey, you will be able to both{' '}
                  <strong className="font-semibold text-slate-900">
                    speak and write Hindi
                  </strong>{' '}
                  with confidence.
                </p>
              </div>

              <div className="border-t border-slate-200 pt-7">
                <h3 className="font-display text-lg font-semibold tracking-tight text-slate-900">
                  What you will need
                </h3>
                <ol className="mt-4 divide-y divide-slate-200">
                  <li className="flex flex-col gap-1.5 py-4 first:pt-0 sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                      01
                    </span>
                    <div>
                      <p className="text-base font-medium text-slate-900">
                        Keep a notebook for your own notes
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        You will need a dedicated book or notebook to write down
                        notes, copy examples, and practice shaping each
                        character by hand as we go along.
                      </p>
                    </div>
                  </li>
                  <li className="flex flex-col gap-1.5 py-4 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                      02
                    </span>
                    <div>
                      <p className="text-base font-medium text-slate-900">
                        Print the study schemes along the way
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        It is not mandatory, but it is advisable to print the
                        schemes we will provide throughout the chapters so you
                        can keep them beside your notebook for quick reference
                        and steady practice.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: Before We Begin */}
        <section
          id="ch1-before-we-begin"
          aria-labelledby="ch1-before-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                02.
              </p>
              <h2
                id="ch1-before-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Before We Begin
              </h2>
            </div>

            <div className="flex max-w-[65ch] flex-col gap-8 lg:col-span-8">
              <div className="space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem]">
                <p>
                  Before diving into the gist of Hindi itself, it helps to step
                  back and take in the context of the country behind the
                  language. Languages do not grow in isolation—they carry the
                  history, migrations, empires, and daily life of the people who
                  speak them. Understanding how India came to be makes Hindi
                  feel far more vivid and familiar right from the first page.
                </p>
              </div>

              <ol className="divide-y divide-slate-200 border-y border-slate-200">
                <li className="flex flex-col gap-1.5 py-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0 sm:w-28">
                    2600–500 BCE
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Ancient civilizations &amp; early roots
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                      Thousands of years ago, the Indus Valley Civilization
                      built carefully planned cities like Harappa and
                      Mohenjo-daro across the northwestern plains. Later, during
                      the Vedic period, early Sanskrit oral traditions took shape
                      across northern India—laying the deep linguistic roots
                      from which Hindi and many neighboring languages eventually
                      emerged.
                    </p>
                  </div>
                </li>

                <li className="flex flex-col gap-1.5 py-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0 sm:w-28">
                    320 BCE–1700 CE
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Empires, faiths &amp; cultural blending
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                      Across the centuries, powerful empires such as the Maurya
                      and Gupta dynasties linked distant regions through trade,
                      literature, and philosophy, while traditions like
                      Hinduism, Buddhism, and Jainism flourished alongside one
                      another. From the medieval era onward, the Delhi Sultanate
                      and the Mughal Empire brought Persian, Arabic, and Turkic
                      influences into northern India. Local speech blended
                      naturally with these new vocabularies, giving rise to the
                      rich shared language that shaped modern Hindi and Urdu.
                    </p>
                  </div>
                </li>

                <li className="flex flex-col gap-1.5 py-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0 sm:w-28">
                    1757–1947
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Colonial rule &amp; the road to independence
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                      In the eighteenth and nineteenth centuries, the British
                      East India Company and then the British Crown took control
                      of much of the subcontinent, connecting cities with
                      railways and a single administration while spurring a
                      nationwide movement for self-rule. On August 15, 1947,
                      India won independence alongside the Partition of the
                      subcontinent, closing the colonial chapter and opening the
                      era of a modern nation.
                    </p>
                  </div>
                </li>

                <li className="flex flex-col gap-1.5 py-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0 sm:w-28">
                    1950–Present
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      One republic of many languages
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                      After independence, hundreds of formerly separate princely
                      states joined together to form a single federation. On
                      January 26, 1950, India adopted its Constitution and
                      became a democratic republic, and in the years that
                      followed its states were largely organized along shared
                      languages. Today, India is home to hundreds of spoken
                      tongues and distinct scripts—and Hindi, written in the
                      Devanagari script, serves as a major official language and
                      an everyday bridge connecting millions of people across
                      the country.
                    </p>
                  </div>
                </li>
              </ol>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                With this history in mind, it becomes easier to see why Hindi
                carries Sanskrit roots, Persian-influenced everyday words, and a
                remarkably clear writing system shaped over generations.
              </p>
            </div>
          </div>
        </section>

        {/* Section 03: India & Shared-Origin Map */}
        <section
          id="ch1-shared-origins-map"
          aria-labelledby="ch1-map-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                03.
              </p>
              <h2
                id="ch1-map-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                India &amp; Shared-Origin Map
              </h2>
            </div>

            <div className="max-w-[65ch] text-base leading-relaxed text-slate-700 sm:text-[1.0625rem] lg:col-span-8">
              <p>
                Consult this interactive study scheme to explore every Indian
                state, union territory, and neighboring country that shares the
                same historical roots—seeing at a glance what languages are
                spoken and which religions are practiced in each place.
              </p>
            </div>
          </div>

          <SharedOriginsScheme />
        </section>

        <ChapterPagination
          activeChapter="welcome"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
