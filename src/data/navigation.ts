export type ChapterId =
  | 'welcome'
  | 'pronunciation'
  | 'vowels'
  | 'consonants'
  | 'phrases';

export interface ChapterMeta {
  id: ChapterId;
  number: string;
  navLabel: string;
  title: string;
  subtitle: string;
  status: 'available' | 'upcoming';
}

export interface ChapterSectionLink {
  id: string;
  number: string;
  title: string;
  summary: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'welcome',
    number: 'Chapter 01',
    navLabel: '1. Welcome',
    title: 'Welcome to Studying Hindi',
    subtitle:
      'An orientation to this personal Hindi study book, why it exists, and how to move through it at a steady pace.',
    status: 'available',
  },
  {
    id: 'pronunciation',
    number: 'Chapter 02',
    navLabel: '2. Pronunciation',
    title: 'How to Pronounce the Characters',
    subtitle:
      'A practical guide to training your ear, tongue placement, breath control, and vowel length before memorizing words.',
    status: 'available',
  },
  {
    id: 'vowels',
    number: 'Chapter 03',
    navLabel: '3. Vowels',
    title: 'Vowels & Matras',
    subtitle:
      'Learning independent vowels, attached vowel marks, and nasalized sounds for reading syllables.',
    status: 'upcoming',
  },
  {
    id: 'consonants',
    number: 'Chapter 04',
    navLabel: '4. Consonants',
    title: 'Consonants & Conjuncts',
    subtitle:
      'Writing and recognizing the full consonant chart, half-letters, and combined consonant clusters.',
    status: 'upcoming',
  },
  {
    id: 'phrases',
    number: 'Chapter 05',
    navLabel: '5. Phrases',
    title: 'First Words & Phrases',
    subtitle:
      'Applying script and sound knowledge to everyday greetings, numbers, and simple Hindi sentences.',
    status: 'upcoming',
  },
];

export const CHAPTER_SECTIONS: Record<ChapterId, ChapterSectionLink[]> = {
  welcome: [
    {
      id: 'ch1-purpose',
      number: '01.',
      title: 'Welcome & Purpose',
      summary: 'Why this study book was created and who it is for.',
    },
    {
      id: 'ch1-how-it-works',
      number: '02.',
      title: 'How This Book Works',
      summary: 'Reading each chapter as a self-paced, scrollable study notebook.',
    },
    {
      id: 'ch1-what-you-need',
      number: '03.',
      title: 'What You Will Need',
      summary: 'Simple habits and tools for studying Hindi daily.',
    },
    {
      id: 'ch1-first-look',
      number: '04.',
      title: 'Your First Look at Hindi',
      summary: 'Two foundational ideas about the Devanagari script and its sounds.',
    },
  ],
  pronunciation: [
    {
      id: 'ch2-phonetic-rule',
      number: '01.',
      title: 'One Sound per Character',
      summary: 'Why Devanagari is consistent and how the inherent vowel works.',
    },
    {
      id: 'ch2-mouth-positions',
      number: '02.',
      title: 'The Five Mouth Positions',
      summary: 'How consonants travel cleanly from throat to lips.',
    },
    {
      id: 'ch2-aspiration',
      number: '03.',
      title: 'Breathing: Unaspirated vs. Aspirated',
      summary: 'Using the palm-breath test to hear and produce crisp puffs of air.',
    },
    {
      id: 'ch2-dental-retroflex',
      number: '04.',
      title: 'Dental vs. Retroflex Sounds',
      summary: 'Distinguishing soft teeth sounds from curled-tongue sounds.',
    },
    {
      id: 'ch2-vowels',
      number: '05.',
      title: 'Short vs. Long Vowels',
      summary: 'Controlling beat length so words never blur together.',
    },
    {
      id: 'ch2-practice-routine',
      number: '06.',
      title: 'How to Practice Out Loud',
      summary: 'A short daily routine connecting mouth feel, sound, and handwriting.',
    },
  ],
  vowels: [
    {
      id: 'ch3-independent-vowels',
      number: '01.',
      title: 'Independent Vowels (स्वर)',
      summary: 'Reading standalone vowel characters at the start of words.',
    },
    {
      id: 'ch3-matras',
      number: '02.',
      title: 'Attached Vowel Marks (मात्राएँ)',
      summary: 'How vowels attach above, below, before, or after consonants.',
    },
    {
      id: 'ch3-nasalization',
      number: '03.',
      title: 'Nasal Marks (Bindu & Chandrabindu)',
      summary: 'Hearing and marking gentle nasal vowel sounds.',
    },
    {
      id: 'ch3-syllable-drills',
      number: '04.',
      title: 'Reading Syllable Combinations',
      summary: 'Blending consonants with every vowel mark smoothly.',
    },
  ],
  consonants: [
    {
      id: 'ch4-full-chart',
      number: '01.',
      title: 'The Full Consonant Grid',
      summary: 'All five mouth-position rows plus semi-vowels and sibilants.',
    },
    {
      id: 'ch4-stroke-order',
      number: '02.',
      title: 'Handwriting & Stroke Order',
      summary: 'Forming clear Devanagari letters before drawing the top bar.',
    },
    {
      id: 'ch4-conjuncts',
      number: '03.',
      title: 'Half-Letters & Conjuncts',
      summary: 'Reading two consonants joined together without a vowel between them.',
    },
    {
      id: 'ch4-nukta',
      number: '04.',
      title: 'Dotted Letters (Nukta)',
      summary: 'Recognizing subtle sound shifts marked by a dot beneath a letter.',
    },
  ],
  phrases: [
    {
      id: 'ch5-greetings',
      number: '01.',
      title: 'Polite Greetings & Introductions',
      summary: 'Natural everyday openings and polite responses.',
    },
    {
      id: 'ch5-numbers',
      number: '02.',
      title: 'Counting & Everyday Numbers',
      summary: 'Building familiarity with core Hindi numbers.',
    },
    {
      id: 'ch5-questions',
      number: '03.',
      title: 'Asking Simple Questions',
      summary: 'Essential question words and calm listening cues.',
    },
    {
      id: 'ch5-sentence-order',
      number: '04.',
      title: 'Basic Sentence Order',
      summary: 'How Hindi places subjects, objects, and verbs in daily speech.',
    },
  ],
};

export interface ConsonantChar {
  char: string;
  translit: string;
  breath: 'No puff' | 'Puff of air';
  tip: string;
}

export interface MouthPositionGroup {
  id: string;
  order: string;
  englishName: string;
  hindiName: string;
  placement: string;
  characters: ConsonantChar[];
}

export const MOUTH_POSITION_GROUPS: MouthPositionGroup[] = [
  {
    id: 'velar',
    order: 'Position 1',
    englishName: 'Throat (Velar)',
    hindiName: 'कंठ्य',
    placement: 'Back of the tongue lifts gently against the soft palate at the back of the mouth.',
    characters: [
      { char: 'क', translit: 'ka', breath: 'No puff', tip: 'Like the k in “skip” without a burst of air.' },
      { char: 'ख', translit: 'kha', breath: 'Puff of air', tip: 'Like the k in “kite” with a clean puff of breath.' },
      { char: 'ग', translit: 'ga', breath: 'No puff', tip: 'Like the g in “go”, voiced smoothly.' },
      { char: 'घ', translit: 'gha', breath: 'Puff of air', tip: 'Voiced g followed immediately by a warm breath.' },
    ],
  },
  {
    id: 'palatal',
    order: 'Position 2',
    englishName: 'Roof of Mouth (Palatal)',
    hindiName: 'तालव्य',
    placement: 'Middle of the tongue presses smoothly against the hard roof of the mouth.',
    characters: [
      { char: 'च', translit: 'cha', breath: 'No puff', tip: 'Crisp ch as in “match”, minimal breath.' },
      { char: 'छ', translit: 'chha', breath: 'Puff of air', tip: 'Strong ch with an audible rush of air.' },
      { char: 'ज', translit: 'ja', breath: 'No puff', tip: 'Clean j as in “jam”.' },
      { char: 'झ', translit: 'jha', breath: 'Puff of air', tip: 'Voiced j released with a full breath.' },
    ],
  },
  {
    id: 'retroflex',
    order: 'Position 3',
    englishName: 'Curled Tongue (Retroflex)',
    hindiName: 'मूर्धन्य',
    placement: 'Tip of the tongue curls slightly back to tap the firm ridge behind the upper teeth.',
    characters: [
      { char: 'ट', translit: 'ṭa', breath: 'No puff', tip: 'Crisp curled t, tighter than English t.' },
      { char: 'ठ', translit: 'ṭha', breath: 'Puff of air', tip: 'Curled t released with a sharp burst of air.' },
      { char: 'ड', translit: 'ḍa', breath: 'No puff', tip: 'Curled d tapped cleanly on the roof ridge.' },
      { char: 'ढ', translit: 'ḍha', breath: 'Puff of air', tip: 'Voiced curled d with a steady breath release.' },
    ],
  },
  {
    id: 'dental',
    order: 'Position 4',
    englishName: 'Behind Top Teeth (Dental)',
    hindiName: 'दंत्य',
    placement: 'Tip of the tongue touches the back of the upper front teeth softly—never curled.',
    characters: [
      { char: 'त', translit: 'ta', breath: 'No puff', tip: 'Soft t against the teeth, like Spanish or French t.' },
      { char: 'थ', translit: 'tha', breath: 'Puff of air', tip: 'Teeth-t plus a clear puff of air (not English “th”).' },
      { char: 'द', translit: 'da', breath: 'No puff', tip: 'Soft d with tongue touching the upper teeth.' },
      { char: 'ध', translit: 'dha', breath: 'Puff of air', tip: 'Voiced teeth-d followed by a warm breath.' },
    ],
  },
  {
    id: 'labial',
    order: 'Position 5',
    englishName: 'Lips (Labial)',
    hindiName: 'ओष्ठ्य',
    placement: 'Both lips close lightly and release forward.',
    characters: [
      { char: 'प', translit: 'pa', breath: 'No puff', tip: 'Like the p in “spin”, steady with no air burst.' },
      { char: 'फ', translit: 'pha', breath: 'Puff of air', tip: 'Both lips pop open with a puff of air (not f).' },
      { char: 'ब', translit: 'ba', breath: 'No puff', tip: 'Clean b as in “bat”.' },
      { char: 'भ', translit: 'bha', breath: 'Puff of air', tip: 'Voiced b released with a full breath.' },
    ],
  },
];

export interface AspirationPair {
  unaspirated: { char: string; translit: string; wordHint: string };
  aspirated: { char: string; translit: string; wordHint: string };
  area: string;
}

export const ASPIRATION_PAIRS: AspirationPair[] = [
  {
    area: 'Throat',
    unaspirated: { char: 'क', translit: 'ka', wordHint: 'Calm, flat palm' },
    aspirated: { char: 'ख', translit: 'kha', wordHint: 'Clear puff on palm' },
  },
  {
    area: 'Teeth',
    unaspirated: { char: 'त', translit: 'ta', wordHint: 'Soft stop, no breath' },
    aspirated: { char: 'थ', translit: 'tha', wordHint: 'Soft stop + breath burst' },
  },
  {
    area: 'Lips',
    unaspirated: { char: 'प', translit: 'pa', wordHint: 'Like p in “spin”' },
    aspirated: { char: 'फ', translit: 'pha', wordHint: 'Like p in “pin” + extra air' },
  },
  {
    area: 'Lips (Voiced)',
    unaspirated: { char: 'ब', translit: 'ba', wordHint: 'Clean voiced b' },
    aspirated: { char: 'भ', translit: 'bha', wordHint: 'Voiced b + warm breath' },
  },
];

export interface VowelGuideItem {
  char: string;
  translit: string;
  length: 'Short (1 beat)' | 'Long (2 beats)';
  englishCue: string;
  example: string;
}

export const VOWEL_GUIDES: VowelGuideItem[] = [
  {
    char: 'अ',
    translit: 'a',
    length: 'Short (1 beat)',
    englishCue: 'Short “uh” as in about',
    example: 'अब (ab) — now',
  },
  {
    char: 'आ',
    translit: 'ā',
    length: 'Long (2 beats)',
    englishCue: 'Open “aa” as in father',
    example: 'आम (aam) — mango',
  },
  {
    char: 'इ',
    translit: 'i',
    length: 'Short (1 beat)',
    englishCue: 'Quick “ih” as in sit',
    example: 'इस (is) — this',
  },
  {
    char: 'ई',
    translit: 'ī',
    length: 'Long (2 beats)',
    englishCue: 'Held “ee” as in see',
    example: 'ईद (eed) — Eid',
  },
  {
    char: 'उ',
    translit: 'u',
    length: 'Short (1 beat)',
    englishCue: 'Quick “oo” as in put',
    example: 'उस (us) — that',
  },
  {
    char: 'ऊ',
    translit: 'ū',
    length: 'Long (2 beats)',
    englishCue: 'Held “oo” as in moon',
    example: 'ऊपर (oopar) — above',
  },
];
