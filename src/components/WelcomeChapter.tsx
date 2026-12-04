import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';

interface WelcomeChapterProps {
  onSelectChapter: (id: ChapterId) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hindi_study_desk_hero_1796249250082.jpg';

export function WelcomeChapter({ onSelectChapter }: WelcomeChapterProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const chapterMeta = CHAPTERS[0];
  const sections = CHAPTER_SECTIONS.welcome;

  return (
    <article id="top" className="w-full">
      {/* Beginning of Chapter: Title & Main Titles Redirect Index */}
      <ChapterContentsIndex chapter={chapterMeta} sections={sections} />

      <div className="mx-auto max-w-[1200px] divide-y divide-slate-200 px-5 sm:px-8">
        {/* Section 01: Welcome & Purpose */}
        <section
          id="ch1-purpose"
          aria-labelledby="ch1-purpose-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center gap-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
                <span className="font-mono tabular-nums text-slate-400">01.</span>
                <span className="font-devanagari font-medium text-teal-800">
                  नमस्ते
                </span>
                <span aria-hidden="true">·</span>
                <span>Personal Hindi Study</span>
                <span aria-hidden="true">·</span>
                <span>Open to All Learners</span>
              </div>

              <h2
                id="ch1-purpose-heading"
                className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold leading-[1.12] tracking-tight text-slate-900 text-balance"
              >
                Welcome to studying Hindi, step by step.
              </h2>

              <p className="max-w-[54ch] text-base leading-relaxed text-slate-600 sm:text-lg">
                This website is written like a quiet, structured study book—built
                primarily to guide my own Hindi learning from scratch, and kept
                open so anyone else who wants to learn alongside can follow the
                exact same path.
              </p>

              <p className="max-w-[54ch] text-base leading-relaxed text-slate-600">
                Instead of rushing through memorized phrases without knowing why
                they sound the way they do, each chapter slows down to explain one
                layer clearly before moving on to the next.
              </p>
            </div>

            <div className="flex flex-col lg:col-span-6">
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="relative h-72 w-full flex-1 overflow-hidden bg-slate-100 sm:h-88 lg:min-h-[340px]">
                  {!imageFailed ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Sunlit wooden study desk with an open Devanagari handwriting notebook, fountain pen, and a warm cup of chai"
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50 px-6 text-center">
                      <BookOpen className="h-8 w-8 text-teal-700" aria-hidden="true" />
                      <p className="font-devanagari text-2xl font-medium text-slate-800">
                        नमस्ते
                      </p>
                      <p className="text-xs text-slate-500">
                        Welcome to Studying Hindi
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: How This Book Works */}
        <section
          id="ch1-how-it-works"
          aria-labelledby="ch1-how-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">02.</p>
              <h2
                id="ch1-how-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                How This Book Works
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-medium text-teal-800">
                  Chapters as Long Pages
                </p>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  Read from top to bottom
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Each chapter opens as a single scrollable tab. At the top of
                  every chapter, the main titles act as quick redirects so you
                  can jump straight to the exact note you want to review.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-medium text-teal-800">
                  Grows Bit by Bit
                </p>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  New chapters added steadily
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Chapters are added one topic at a time as study progresses—from
                  hearing and pronouncing individual sounds, to reading vowels and
                  consonants, to building everyday sentences.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: What You Will Need */}
        <section
          id="ch1-what-you-need"
          aria-labelledby="ch1-need-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">03.</p>
              <h2
                id="ch1-need-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                What You Will Need
              </h2>
            </div>

            <div className="lg:col-span-8">
              <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Item 01
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      A simple paper notebook and pen
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Writing Hindi characters by hand builds visual memory far
                      faster than tapping flashcards on a screen alone.
                    </p>
                  </div>
                </li>
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Item 02
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      Ten to fifteen quiet minutes
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Short, regular sessions keep sounds fresh without turning
                      language study into a chore.
                    </p>
                  </div>
                </li>
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Item 03
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      Speaking every character out loud
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Hindi uses tongue positions and breath puffs that feel new
                      at first—practicing aloud helps your mouth and ear agree.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Section 04: Your First Look at Hindi */}
        <section
          id="ch1-first-look"
          aria-labelledby="ch1-first-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">04.</p>
              <h2
                id="ch1-first-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Your First Look at Hindi
              </h2>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <p className="text-xs font-medium text-slate-500">
                  Devanagari Script · Left to Right
                </p>
                <p className="mt-3 font-devanagari text-4xl font-semibold tracking-normal text-slate-900 sm:text-5xl">
                  देवनागरी
                </p>
                <p className="mt-2 text-sm font-medium text-teal-800">
                  Devanāgarī — Notice the horizontal top bar linking the word together
                </p>
                <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-slate-600 sm:text-base">
                  Hindi is written from left to right in the Devanagari script.
                  Unlike English, where letters often change sound unpredictably,
                  each Hindi character represents a steady, reliable sound. Learn
                  how to form and hear the characters first, and reading whole
                  words becomes natural.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ChapterPagination
          activeChapter="welcome"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
