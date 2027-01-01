import { type Dispatch, type SetStateAction } from 'react';
import { CHAPTERS, CHAPTER_SECTIONS, ChapterId } from '../data/navigation';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';
import { PronunciationExercise } from './PronunciationExercise';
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
  const phoneticSection = sections[2];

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

        {/* Section 03: Phonetic Code / IPA (connected to Charts, Maps & Schemes) */}
        {phoneticSection?.resource && (
          <StudyResourceSection
            id={phoneticSection.id}
            number={phoneticSection.number}
            title={phoneticSection.title}
            summary="The phonetic code—officially known as the International Phonetic Alphabet (IPA)—is a universal set of symbols written between slashes (like /kɑːm/) where every single icon represents one exact speech sound, regardless of which language is being read."
            resourceId={phoneticSection.resource.id}
            resourceState={resourceState}
            onResourceStateChange={onResourceStateChange}
            linkLabel="Open in Charts, Maps & Schemes"
            onLinkClick={() =>
              onSelectResources(`ref-${phoneticSection.resource!.id}`)
            }
          >
            <div className="mt-2 space-y-5 border-t border-slate-200 pt-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Its origins
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  In the late 1880s, a group of language teachers and linguists
                  in Paris led by Paul Passy founded the{' '}
                  <strong>International Phonetic Association</strong>. They
                  published the first version of the phonetic alphabet in 1888
                  so teachers and learners anywhere in the world could write
                  down spoken sounds accurately without relying on any single
                  country&rsquo;s spelling habits.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Its purpose
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  Everyday spelling is rarely consistent—for example, in
                  English, <em>though</em>, <em>through</em>, <em>tough</em>,
                  and <em>thought</em> all share the letters <em>ough</em> yet
                  sound completely different. The phonetic code removes that
                  confusion with a strict <strong>one symbol = one sound</strong>{' '}
                  rule. The same icon always stands for the exact same sound,
                  whether you find it in a dictionary, a textbook, or a Hindi
                  pronunciation guide.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Why it helps you pronounce Hindi
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  Hindi separates sounds that plain English letters cannot tell
                  apart—such as flat teeth-position consonants versus curled
                  retroflex ones (<strong>/t̪/</strong> vs. <strong>/ʈ/</strong>
                  ), un-breathed versus breathy puffs (<strong>/p/</strong> vs.{' '}
                  <strong>/pʰ/</strong> and <strong>/b/</strong> vs.{' '}
                  <strong>/bʱ/</strong>), and short versus held vowels (
                  <strong>/ə/</strong> vs. <strong>/ɑː/</strong>). Reading a
                  word&rsquo;s phonetic code tells you exactly where to place
                  your tongue, lips, and breath before you even say it aloud.
                </p>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  How to use this chart
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  Just like the diacritics table above, this chart is built for
                  consulting, not memorizing. Whenever you come across phonetic
                  guides inside <strong>/slashes/</strong> in later chapters or
                  dictionaries, return here to check the icon, its mouth cue,
                  and a familiar example word.
                </p>
              </div>
            </div>
          </StudyResourceSection>
        )}

        {/* Section 04: Putting It Together — One Example Word */}
        <section
          id="ch2-example-word"
          aria-labelledby="ch2-example-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                04.
              </p>
              <h2
                id="ch2-example-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Putting It Together: One Example Word
              </h2>
            </div>

            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem] lg:col-span-8">
              <p>
                To see how both charts work side by side, let&rsquo;s decode a
                single everyday Hindi word—one that uses Devanagari marks,
                combining Latin diacritics, and several key phonetic symbols all
                at once.
              </p>
            </div>
          </div>

          {/* Example Word Showcase Card */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-teal-800">
                  Worked Example · Both Codes Side by Side
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-2">
                  <span className="font-devanagari text-4xl font-semibold text-slate-900 sm:text-5xl">
                    ठंडी
                  </span>
                  <span className="font-display text-2xl font-medium text-slate-800 sm:text-3xl">
                    ṭhaṇḍī
                  </span>
                  <span className="font-ipa text-xl font-medium text-teal-800 sm:text-2xl">
                    /ʈʰəɳɖiː/
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-600 sm:text-right">
                Meaning:{' '}
                <strong className="font-semibold text-slate-900">
                  &ldquo;cold&rdquo;
                </strong>{' '}
                <span className="text-xs text-slate-500">
                  (feminine form, e.g. ठंडी हवा — &ldquo;cold wind&rdquo;)
                </span>
              </p>
            </div>

            {/* 1. Diacritic Code Breakdown */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-900">
                1. Reading the Diacritic Codes (from Section 02)
              </h3>
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-300">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-700">
                        <th className="w-[74px] border-r border-slate-200 px-3 py-2 text-center">
                          Mark
                        </th>
                        <th className="w-[92px] border-r border-slate-200 px-3 py-2">
                          Code
                        </th>
                        <th className="w-[155px] border-r border-slate-200 px-3 py-2">
                          Where It Appears
                        </th>
                        <th className="px-3 py-2">What It Tells You</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr className="bg-white">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-devanagari text-lg font-medium text-teal-900">
                          ं
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-900">
                          U+0902
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-medium text-slate-900">
                          Anusvara on <span className="font-devanagari">ठं</span>
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Adds a nasal consonant beat matching the letter right
                          after it—here right before curled{' '}
                          <span className="font-devanagari">ड</span>, so it is a
                          curled &ldquo;n&rdquo; (<strong>ṇ</strong>).
                        </td>
                      </tr>
                      <tr className="bg-slate-50/55">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-devanagari text-lg font-medium text-teal-900">
                          ◌ी
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-900">
                          U+0940
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-medium text-slate-900">
                          Long I matra on{' '}
                          <span className="font-devanagari">डी</span>
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Replaces the built-in &ldquo;a&rdquo; sound with a
                          long &ldquo;ee&rdquo; sound, placed right after the
                          consonant.
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-devanagari text-lg font-medium text-teal-900">
                          ◌̣
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-900">
                          U+0323
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-medium text-slate-900">
                          Dot below in <strong>ṭ · ṇ · ḍ</strong>
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Curl the tip of your tongue back toward the roof of
                          your mouth for all three middle/opening consonants.
                        </td>
                      </tr>
                      <tr className="bg-slate-50/55">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-devanagari text-lg font-medium text-teal-900">
                          ◌̄
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-900">
                          U+0304
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-medium text-slate-900">
                          Macron on <strong>ī</strong>
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Hold the final &ldquo;ee&rdquo; vowel roughly twice as
                          long as a short &ldquo;i.&rdquo;
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 2. Phonetic Code Breakdown */}
            <div className="mt-7">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Reading the Phonetic Codes / IPA (from Section 03)
              </h3>
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-300">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-700">
                        <th className="w-[74px] border-r border-slate-200 px-3 py-2 text-center">
                          Icon
                        </th>
                        <th className="w-[110px] border-r border-slate-200 px-3 py-2">
                          Code
                        </th>
                        <th className="w-[175px] border-r border-slate-200 px-3 py-2">
                          Name
                        </th>
                        <th className="px-3 py-2">Mouth &amp; Airflow Cue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr className="bg-white">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /ʈ/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+0288
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Voiceless retroflex plosive
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Curl the tongue tip back to the hard roof and tap
                          (deeper than English &ldquo;t&rdquo;).
                        </td>
                      </tr>
                      <tr className="bg-slate-50/55">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /ʰ/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+02B0
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Aspiration mark
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Release a crisp puff of air right after /ʈ/ (so{' '}
                          <strong>ṭh</strong> is curled <em>t + puff</em>,{' '}
                          <strong>not</strong> English &ldquo;th&rdquo;).
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /ə/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+0259
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Schwa
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Short, relaxed neutral &ldquo;uh&rdquo; sound, like
                          the <strong>a</strong> in <em>about</em>.
                        </td>
                      </tr>
                      <tr className="bg-slate-50/55">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /ɳ/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+0273
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Retroflex nasal
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Keep your tongue tip curled back and let air hum
                          briefly through your nose.
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /ɖ/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+0256
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Voiced retroflex plosive
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          From that same curled position, tap forward into a
                          deep, voiced &ldquo;d.&rdquo;
                        </td>
                      </tr>
                      <tr className="bg-slate-50/55">
                        <td className="border-r border-slate-200 px-3 py-2 text-center font-ipa text-base font-semibold text-teal-900">
                          /iː/
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-mono text-[11px] tabular-nums text-slate-700">
                          U+0069 U+02D0
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-900">
                          Long close front vowel
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          Spread lips slightly and hold a clear, long
                          &ldquo;ee&rdquo; sound, like <strong>ee</strong> in{' '}
                          <em>see</em>.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Final Pronunciation Explanation */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem] lg:col-span-8 lg:col-start-5">
              <h3 className="text-base font-semibold text-slate-900">
                How to pronounce ठंडी from both codes
              </h3>
              <p>
                Break the word into two smooth beats:{' '}
                <strong>ṭhaṇ</strong> (<span className="font-ipa">/ʈʰəɳ/</span>)
                + <strong>ḍī</strong> (<span className="font-ipa">/ɖiː/</span>).
                Start with the tongue tip curled slightly back against the roof
                of your mouth, tap out a crisp <em>t</em> with a puff of air (
                <strong>/ʈʰ/</strong> — never like English <em>th</em> in{' '}
                <em>thin</em>), relax into a short &ldquo;uh&rdquo; (
                <strong>/ə/</strong>), then hum a curled <em>n</em> (
                <strong>/ɳ/</strong>) guided by the dot above{' '}
                <span className="font-devanagari">ं</span> and the dot below{' '}
                <strong>ṇ</strong>.
              </p>
              <p>
                From that exact same curled tongue position, drop into a deep{' '}
                <em>d</em> (<strong>/ɖ/</strong>) and finish by holding a clear
                long &ldquo;ee&rdquo; (<strong>/iː/</strong>), confirmed by both
                the Devanagari matra <span className="font-devanagari">◌ी</span>{' '}
                and the macron on <strong>ī</strong>. Put together, it sounds
                close to <strong>&ldquo;THUHN-dee&rdquo;</strong>—one quick
                puffed syllable followed by a smooth, longer &ldquo;dee.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Section 05: Quick Exercise — Read the Codes */}
        <section
          id="ch2-exercise"
          aria-labelledby="ch2-exercise-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">
                05.
              </p>
              <h2
                id="ch2-exercise-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Quick Exercise: Read the Codes
              </h2>
            </div>

            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-slate-700 sm:text-[1.0625rem] lg:col-span-8">
              <p>
                Try reading the three Hindi words below using their diacritic
                and phonetic codes. For each word, choose the description that
                best fits how it is pronounced—feel free to glance back at
                Sections 02 and 03 as you go.
              </p>
            </div>
          </div>

          <PronunciationExercise />
        </section>

        <ChapterPagination
          activeChapter="linguistics"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
