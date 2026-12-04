import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  ASPIRATION_PAIRS,
  CHAPTERS,
  CHAPTER_SECTIONS,
  ChapterId,
  MOUTH_POSITION_GROUPS,
  VOWEL_GUIDES,
} from '../data/navigation';
import { speakHindiText } from '../utils/speech';
import { ChapterContentsIndex } from './ChapterContentsIndex';
import { ChapterPagination } from './ChapterPagination';

interface PronunciationChapterProps {
  onSelectChapter: (id: ChapterId) => void;
}

export function PronunciationChapter({
  onSelectChapter,
}: PronunciationChapterProps) {
  const chapterMeta = CHAPTERS[1];
  const sections = CHAPTER_SECTIONS.pronunciation;

  const [selectedGroupId, setSelectedGroupId] = useState(
    MOUTH_POSITION_GROUPS[0].id
  );
  const [selectedCharTranslit, setSelectedCharTranslit] = useState(
    MOUTH_POSITION_GROUPS[0].characters[0].translit
  );
  const [audioFeedback, setAudioFeedback] = useState<string | null>(null);

  const selectedGroup =
    MOUTH_POSITION_GROUPS.find((g) => g.id === selectedGroupId) ??
    MOUTH_POSITION_GROUPS[0];
  const selectedChar =
    selectedGroup.characters.find((c) => c.translit === selectedCharTranslit) ??
    selectedGroup.characters[0];

  const handleHearSound = (hindiText: string, description: string) => {
    speakHindiText(hindiText);
    setAudioFeedback(description);
  };

  return (
    <article id="top" className="w-full">
      {/* Beginning of Chapter: Title & Main Titles Redirect Index */}
      <ChapterContentsIndex chapter={chapterMeta} sections={sections} />

      <div className="mx-auto max-w-[1200px] divide-y divide-slate-200 px-5 sm:px-8">
        {/* Section 01: One Sound per Character */}
        <section
          id="ch2-phonetic-rule"
          aria-labelledby="ch2-phonetic-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">01.</p>
              <h2
                id="ch2-phonetic-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                One Sound per Character
              </h2>
            </div>

            <div className="flex flex-col gap-5 lg:col-span-8">
              <p className="max-w-[64ch] text-base leading-relaxed text-slate-700">
                The biggest relief when learning Hindi pronunciation is that
                Devanagari does not play guessing games. In English, the letter{' '}
                <em>a</em> sounds different in <em>cat</em>, <em>father</em>, and{' '}
                <em>about</em>. In Hindi, each character maps to one steady
                sound.
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <p className="text-xs font-medium text-teal-800">
                    The Built-In “a” Sound
                  </p>
                  <p className="mt-2 font-devanagari text-3xl font-semibold text-slate-900">
                    क = क् + अ
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Every plain consonant naturally carries a short, relaxed{' '}
                    <strong>“uh”</strong> sound (like the <em>a</em> in{' '}
                    <em>about</em>) at the end—so{' '}
                    <span className="font-devanagari font-medium text-slate-900">
                      क
                    </span>{' '}
                    is read as <strong>ka</strong>, not just a bare <em>k</em>.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <p className="text-xs font-medium text-teal-800">
                    How to Read a New Letter
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-900">
                    Ask two questions first
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Whenever you meet a Hindi consonant, your mouth only needs
                    two instructions: <strong>where</strong> in the mouth the
                    tongue touches, and <strong>whether</strong> a puff of air
                    follows the sound.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: The Five Mouth Positions */}
        <section
          id="ch2-mouth-positions"
          aria-labelledby="ch2-mouth-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">02.</p>
              <h2
                id="ch2-mouth-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                The Five Mouth Positions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Hindi consonants are organized logically from the back of your
                throat forward to your lips. Select any mouth region to inspect
                and hear its characters.
              </p>
            </div>

            <div className="flex flex-col gap-5 lg:col-span-8">
              {/* Interactive Mouth Region Tabs */}
              <div
                role="tablist"
                aria-label="Five mouth positions"
                className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
              >
                {MOUTH_POSITION_GROUPS.map((group) => {
                  const isSelected = group.id === selectedGroup.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setSelectedCharTranslit(group.characters[0].translit);
                        setAudioFeedback(null);
                      }}
                      className={`rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                        isSelected
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {group.englishName}
                    </button>
                  );
                })}
              </div>

              {/* Active Mouth Region Explorer Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-medium text-teal-800">
                      {selectedGroup.order} ·{' '}
                      <span className="font-devanagari">
                        {selectedGroup.hindiName}
                      </span>
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">
                      {selectedGroup.englishName}
                    </h3>
                  </div>
                  <p className="max-w-[44ch] text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {selectedGroup.placement}
                  </p>
                </div>

                {/* 4 Characters in this row */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {selectedGroup.characters.map((item) => {
                    const isCharSelected =
                      item.translit === selectedChar.translit;
                    return (
                      <button
                        key={item.translit}
                        type="button"
                        onClick={() => {
                          setSelectedCharTranslit(item.translit);
                          handleHearSound(
                            item.char,
                            `${item.char} (${item.translit}) — ${item.breath}: ${item.tip}`
                          );
                        }}
                        className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                          isCharSelected
                            ? 'border-teal-700 bg-teal-50/70'
                            : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <span className="font-devanagari text-3xl font-semibold text-slate-900">
                          {item.char}
                        </span>
                        <span className="mt-1 text-sm font-medium text-slate-800">
                          {item.translit}
                        </span>
                        <span className="mt-0.5 text-xs text-slate-500">
                          {item.breath}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Character Articulation Note */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="text-sm text-slate-700">
                    <span className="font-devanagari text-lg font-semibold text-slate-900">
                      {selectedChar.char}
                    </span>{' '}
                    <span className="font-medium text-slate-900">
                      ({selectedChar.translit})
                    </span>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="text-slate-600">{selectedChar.tip}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleHearSound(
                        selectedChar.char,
                        `${selectedChar.char} (${selectedChar.translit}) — ${selectedChar.tip}`
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    <span>Hear {selectedChar.translit}</span>
                  </button>
                </div>

                {audioFeedback && (
                  <p className="mt-3 text-xs text-teal-800">{audioFeedback}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: Breathing: Unaspirated vs. Aspirated */}
        <section
          id="ch2-aspiration"
          aria-labelledby="ch2-aspiration-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">03.</p>
              <h2
                id="ch2-aspiration-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Breathing: Unaspirated vs. Aspirated
              </h2>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-medium text-teal-800">
                  The Palm-Breath Test
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Hold your open palm a few inches in front of your mouth. Say{' '}
                  <strong>“spin”</strong>—you feel almost no air hit your hand.
                  Now say <strong>“pin”</strong>—you feel a crisp puff of air.
                  Hindi treats those two versions as completely separate
                  characters. Clicking any pair below lets you contrast them.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {ASPIRATION_PAIRS.map((pair) => (
                  <div
                    key={pair.area}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <p className="text-xs font-medium text-slate-500">
                      {pair.area}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleHearSound(
                            pair.unaspirated.char,
                            `${pair.unaspirated.char} (${pair.unaspirated.translit}): ${pair.unaspirated.wordHint}`
                          )
                        }
                        className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors duration-150 hover:border-teal-700/50 hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-devanagari text-2xl font-semibold text-slate-900">
                            {pair.unaspirated.char}
                          </span>
                          <Volume2
                            className="h-3.5 w-3.5 text-slate-400"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="mt-1 text-sm font-medium text-slate-900">
                          {pair.unaspirated.translit}
                        </span>
                        <span className="mt-0.5 text-xs text-slate-500">
                          {pair.unaspirated.wordHint}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleHearSound(
                            pair.aspirated.char,
                            `${pair.aspirated.char} (${pair.aspirated.translit}): ${pair.aspirated.wordHint}`
                          )
                        }
                        className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors duration-150 hover:border-teal-700/50 hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-devanagari text-2xl font-semibold text-slate-900">
                            {pair.aspirated.char}
                          </span>
                          <Volume2
                            className="h-3.5 w-3.5 text-teal-700"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="mt-1 text-sm font-medium text-slate-900">
                          {pair.aspirated.translit}
                        </span>
                        <span className="mt-0.5 text-xs text-slate-500">
                          {pair.aspirated.wordHint}
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: Dental vs. Retroflex Sounds */}
        <section
          id="ch2-dental-retroflex"
          aria-labelledby="ch2-dental-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">04.</p>
              <h2
                id="ch2-dental-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Dental vs. Retroflex Sounds
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-teal-800">
                    Dental · Tongue Against Top Teeth
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleHearSound(
                        'त, द',
                        'Dental त (ta) and द (da): touch the tip of your tongue gently to the back of your upper front teeth.'
                      )
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Hear</span>
                  </button>
                </div>
                <p className="mt-3 font-devanagari text-3xl font-semibold text-slate-900">
                  त · द
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  ta · da (soft &amp; flat)
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Rest the very tip of your tongue softly against the back of
                  your upper front teeth. It produces a clean, gentle <em>t</em>{' '}
                  and <em>d</em> with no curl.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-teal-800">
                    Retroflex · Tongue Curled Back
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleHearSound(
                        'ट, ड',
                        'Retroflex ट (ṭa) and ड (ḍa): curl the tongue tip slightly back to tap the firm ridge behind your top teeth.'
                      )
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Hear</span>
                  </button>
                </div>
                <p className="mt-3 font-devanagari text-3xl font-semibold text-slate-900">
                  ट · ड
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  ṭa · ḍa (crisp &amp; curled)
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Curl the tip of your tongue gently upward and slightly back so
                  the underside taps the firm ridge behind your teeth—giving a
                  deeper, sharper sound.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 05: Short vs. Long Vowels */}
        <section
          id="ch2-vowels"
          aria-labelledby="ch2-vowels-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">05.</p>
              <h2
                id="ch2-vowels-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                Short vs. Long Vowels
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                In Hindi, vowel length changes meaning. Treat short vowels as
                one quick beat and long vowels as two steady beats. Click any
                card to hear it.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
              {VOWEL_GUIDES.map((vowel) => (
                <button
                  key={vowel.char}
                  type="button"
                  onClick={() =>
                    handleHearSound(
                      vowel.char,
                      `${vowel.char} (${vowel.translit}) — ${vowel.length}: ${vowel.englishCue}`
                    )
                  }
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors duration-150 hover:border-teal-700/60 hover:bg-teal-50/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-devanagari text-3xl font-semibold text-slate-900">
                        {vowel.char}
                      </span>
                      <span className="text-sm font-medium text-teal-800">
                        {vowel.translit}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs text-slate-500">
                        {vowel.length}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                      {vowel.englishCue}
                    </p>
                    <p className="mt-1 font-devanagari text-xs text-slate-500">
                      {vowel.example}
                    </p>
                  </div>
                  <Volume2
                    className="mt-1 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 06: How to Practice Out Loud */}
        <section
          id="ch2-practice-routine"
          aria-labelledby="ch2-practice-heading"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tabular-nums text-slate-400">06.</p>
              <h2
                id="ch2-practice-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
              >
                How to Practice Out Loud
              </h2>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-8">
              <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Step 01
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      Place your tongue before you make sound
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Before reading a line of characters, touch the spot in
                      your mouth silently first—throat, roof, curled ridge,
                      teeth, or lips.
                    </p>
                  </div>
                </li>
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Step 02
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      Read in four-character breath pairs
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Practice each group as calm, rhythmic pairs:{' '}
                      <span className="font-devanagari font-medium text-slate-900">
                        क ख · ग घ
                      </span>{' '}
                      with your palm held gently in front of your mouth.
                    </p>
                  </div>
                </li>
                <li className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    Step 03
                  </span>
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      Say the sound every time you write it
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Connecting pen strokes to spoken sound locks the shape,
                      mouth placement, and beat length together at once.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <ChapterPagination
          activeChapter="pronunciation"
          onSelectChapter={onSelectChapter}
        />
      </div>
    </article>
  );
}
