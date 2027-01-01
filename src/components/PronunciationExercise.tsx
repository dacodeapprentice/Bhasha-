import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';

interface ExerciseOption {
  id: 'A' | 'B' | 'C';
  text: string;
}

interface ExerciseItem {
  id: string;
  number: string;
  devanagari: string;
  iast: string;
  ipa: string;
  meaning: string;
  diacriticSummary: string;
  phoneticSummary: string;
  correctOptionId: 'A' | 'B' | 'C';
  options: ExerciseOption[];
  correctExplanation: string;
  wrongHint: string;
}

const EXERCISE_ITEMS: ExerciseItem[] = [
  {
    id: 'ex-pani',
    number: '01.',
    devanagari: 'पानी',
    iast: 'pānī',
    ipa: '/pɑːniː/',
    meaning: 'water',
    diacriticSummary: '◌ा (U+093E) · ◌ी (U+0940) · ◌̄ macron on ā & ī (U+0304)',
    phoneticSummary: '/p/ · /ɑː/ (U+0251 U+02D0) · /n/ · /iː/ (U+0069 U+02D0)',
    correctOptionId: 'A',
    options: [
      {
        id: 'A',
        text: 'Two long, held vowels: a crisp un-puffed “p,” a long open “aa,” a clear “n,” and a long “ee” — roughly “PAA-nee.”',
      },
      {
        id: 'B',
        text: 'Two very short vowels: a breathy “ph,” a quick “uh,” a curled-back “n,” and a clipped “i” — roughly “PHUH-ni.”',
      },
      {
        id: 'C',
        text: 'A single nasalized vowel pushed through the nose, ending in a short breathy “h” exhale — roughly “PAAN-ih.”',
      },
    ],
    correctExplanation:
      'Both the Devanagari matras (◌ा, ◌ी) and the macrons (ā, ī) match the length mark /ː/, telling you to hold both vowels long.',
    wrongHint:
      'Look closely at the length marks (ā, ī, and ː) — are these vowels short or long, and is there any puff or nasal mark?',
  },
  {
    id: 'ex-phal',
    number: '02.',
    devanagari: 'फल',
    iast: 'phal',
    ipa: '/pʰəl/',
    meaning: 'fruit',
    diacriticSummary: 'No vowel matras or macrons (built-in short “a” vowel)',
    phoneticSummary: '/p/ · /ʰ/ (U+02B0 aspiration) · /ə/ (U+0259 schwa) · /l/',
    correctOptionId: 'B',
    options: [
      {
        id: 'A',
        text: 'Starts with an “f” sound like English photo, followed by a long open “aa” and a curled “l” — roughly “FAAL.”',
      },
      {
        id: 'B',
        text: 'Starts with a crisp “p” plus an immediate puff of air (not “f”), a short neutral “uh” sound, and a light “l” — roughly “PHUHL.”',
      },
      {
        id: 'C',
        text: 'Starts with a voiced “b” hum, a rounded long “oo” vowel, and a nasal ending — roughly “BOOL.”',
      },
    ],
    correctExplanation:
      'The raised /ʰ/ shows aspiration—a puff of air right after /p/—not the English “f” sound, while /ə/ keeps the vowel short and neutral.',
    wrongHint:
      'Remember what the raised /ʰ/ (U+02B0) and schwa /ə/ (U+0259) mean — it is not “f” and the vowel is not long.',
  },
  {
    id: 'ex-chand',
    number: '03.',
    devanagari: 'चाँद',
    iast: 'cā̃d',
    ipa: '/tʃɑː̃d̪/',
    meaning: 'moon',
    diacriticSummary: '◌ा (U+093E) · ँ (U+0901) · ◌̄ (U+0304) · ◌̃ (U+0303)',
    phoneticSummary: '/tʃ/ · /ɑː/ · ◌̃ (U+0303 nasal) · /d̪/ (U+0064 U+032A dental)',
    correctOptionId: 'C',
    options: [
      {
        id: 'A',
        text: 'Opens with a hard “k,” a short flat “a,” and a curled-back “d” tapped against the roof of the mouth — roughly “KUHD.”',
      },
      {
        id: 'B',
        text: 'Opens with a soft “s,” holds a long rounded “oo” vowel, and ends in a light “h” breath — roughly “SOOH.”',
      },
      {
        id: 'C',
        text: 'Opens with “ch” as in chair, holds a long nasalized “aa” with air flowing through the nose, and ends in a soft “d” against the upper teeth.',
      },
    ],
    correctExplanation:
      '/tʃ/ reads as “ch,” the chandrabindu ँ and tilde ◌̃ nasalize the long /ɑː/ vowel, and the dental mark on /d̪/ places your tongue flat against your upper teeth.',
    wrongHint:
      'Check the opening /tʃ/ (“ch”), the nasal moon-dot ँ / ◌̃, and notice there is no dot below d (so it is dental /d̪/, not curled).',
  },
];

export function PronunciationExercise() {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, 'A' | 'B' | 'C'>
  >({});

  const solvedCount = EXERCISE_ITEMS.filter(
    (item) => selectedAnswers[item.id] === item.correctOptionId
  ).length;
  const hasAnyAnswer = Object.keys(selectedAnswers).length > 0;
  const allSolved = solvedCount === EXERCISE_ITEMS.length;

  const handleChoose = (itemId: string, optionId: 'A' | 'B' | 'C') => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [itemId]: optionId,
    }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
  };

  return (
    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      {/* Exercise Top Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-800">
            Practice Check · {solvedCount} of {EXERCISE_ITEMS.length} correct
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Read the Codes &amp; Pick the Matching Pronunciation
          </h3>
        </div>

        {hasAnyAnswer && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Exercise</span>
          </button>
        )}
      </div>

      {/* Three Word Questions */}
      <ol className="mt-6 divide-y divide-slate-200">
        {EXERCISE_ITEMS.map((item, idx) => {
          const chosen = selectedAnswers[item.id];
          const isCorrect = chosen === item.correctOptionId;
          const isWrong = chosen !== undefined && !isCorrect;

          return (
            <li
              key={item.id}
              className={idx === 0 ? 'pb-8' : idx === EXERCISE_ITEMS.length - 1 ? 'pt-8' : 'py-8'}
            >
              {/* Word Header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {item.number}
                  </span>
                  <span className="font-devanagari text-3xl font-semibold text-slate-900">
                    {item.devanagari}
                  </span>
                  <span className="font-display text-xl font-medium text-slate-800">
                    {item.iast}
                  </span>
                  <span className="font-ipa text-lg font-medium text-teal-800">
                    {item.ipa}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  Meaning: <strong className="font-medium text-slate-700">&ldquo;{item.meaning}&rdquo;</strong>
                </span>
              </div>

              {/* Equivalent Codes Table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-300 bg-slate-50/40">
                <div className="grid grid-cols-1 divide-y divide-slate-200 text-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="px-3.5 py-2.5">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                      Diacritic Codes
                    </span>
                    <span className="mt-1 block font-devanagari font-mono text-[11.5px] text-slate-800">
                      {item.diacriticSummary}
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                      Phonetic Codes (IPA)
                    </span>
                    <span className="mt-1 block font-ipa text-[11.5px] text-slate-800">
                      {item.phoneticSummary}
                    </span>
                  </div>
                </div>
              </div>

              {/* Question Prompt */}
              <p className="mt-4 text-sm font-medium text-slate-900">
                Based on this word and its equivalent codes, which description
                best fits how it is pronounced?
              </p>

              {/* Three Choices */}
              <div
                role="radiogroup"
                aria-label={`Pronunciation options for ${item.devanagari} (${item.iast})`}
                className="mt-3 space-y-2.5"
              >
                {item.options.map((option) => {
                  const isPicked = chosen === option.id;
                  const optionCorrect = isPicked && option.id === item.correctOptionId;
                  const optionWrong = isPicked && option.id !== item.correctOptionId;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      onClick={() => handleChoose(item.id, option.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                        optionCorrect
                          ? 'border-teal-700 bg-teal-50/80 text-slate-900'
                          : optionWrong
                            ? 'border-amber-600/70 bg-amber-50/80 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold ${
                          optionCorrect
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : optionWrong
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-slate-300 bg-slate-50 text-slate-600'
                        }`}
                      >
                        {optionCorrect ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : optionWrong ? (
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          option.id
                        )}
                      </span>
                      <span>{option.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback */}
              {isCorrect && (
                <p
                  role="status"
                  className="mt-3 rounded-lg border border-teal-700/20 bg-teal-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-teal-900"
                >
                  <strong className="font-semibold">Correct!</strong>{' '}
                  {item.correctExplanation}
                </p>
              )}

              {isWrong && (
                <p
                  role="status"
                  className="mt-3 rounded-lg border border-amber-600/25 bg-amber-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
                >
                  <strong className="font-semibold">Not quite — try again.</strong>{' '}
                  {item.wrongHint}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {/* Completion Message */}
      {allSolved && (
        <div className="mt-6 border-t border-slate-200 pt-5 text-sm leading-relaxed text-slate-700">
          <strong className="font-semibold text-teal-800">
            All three complete.
          </strong>{' '}
          You can now read both the diacritic marks and the phonetic codes side
          by side—and remember, you can always come back to Sections 02 and 03
          or open <strong>Charts, Maps &amp; Schemes</strong> whenever you meet
          a new Hindi word.
        </div>
      )}
    </div>
  );
}
