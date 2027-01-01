import {
  type Dispatch,
  Fragment,
  type SetStateAction,
  useMemo,
  useState,
} from 'react';
import { Printer, Search, X } from 'lucide-react';

export type DiacriticScope = 'all' | 'world' | 'hindi';

export interface DiacriticRow {
  id: string;
  code: string;
  mark: string;
  commonName: string;
  unicodeName: string;
  scope: 'world' | 'hindi';
  section: string;
  groupLabel: string;
  howToRead: string;
  sampleLetters: string;
  example: string;
}

export interface DiacriticsViewState {
  scope: DiacriticScope;
  selectedId: string;
  query: string;
}

export const DEFAULT_DIACRITICS_STATE: DiacriticsViewState = {
  scope: 'all',
  selectedId: 'u093e',
  query: '',
};

// Organized pedagogically: core Hindi matra pairs -> nasal/consonant modifiers -> loanword & Sanskrit -> IAST marks -> universal above -> universal below
const DIACRITIC_ROWS: DiacriticRow[] = [
  // 1. Hindi Core Vowel Matras (paired short & long order)
  {
    id: 'u093e',
    code: 'U+093E',
    mark: '◌ा',
    commonName: 'Aa vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign Aa',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Long open “aa” sound (like a in father), placed right after the consonant.',
    sampleLetters: 'का · ना · मा',
    example: 'नाम (nām) · काम (kām)',
  },
  {
    id: 'u093f',
    code: 'U+093F',
    mark: '◌ि',
    commonName: 'Short I vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign I',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Short crisp “i” sound (like i in sit), written BEFORE the consonant but pronounced after it.',
    sampleLetters: 'कि · दि · हि',
    example: 'दिन (din) · दिल (dil)',
  },
  {
    id: 'u0940',
    code: 'U+0940',
    mark: '◌ी',
    commonName: 'Long I vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign Ii',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Long “ee” sound (like ee in see), written right after the consonant.',
    sampleLetters: 'की · नी · मी',
    example: 'पानी (pānī) · चीनी (cīnī)',
  },
  {
    id: 'u0941',
    code: 'U+0941',
    mark: '◌ु',
    commonName: 'Short U vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign U',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Short rounded “u” sound (like u in put), hooked underneath the consonant.',
    sampleLetters: 'कु · सु · पु',
    example: 'कुछ (kuch) · सुबह (subah)',
  },
  {
    id: 'u0942',
    code: 'U+0942',
    mark: '◌ू',
    commonName: 'Long U vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign Uu',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Long rounded “oo” sound (like oo in food), looped underneath the consonant.',
    sampleLetters: 'कू · पू · सू',
    example: 'फूल (phūl) · दूध (dūdh)',
  },
  {
    id: 'u0947',
    code: 'U+0947',
    mark: '◌े',
    commonName: 'E vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign E',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Long clear “ay / e” sound (like e in café or a in late), angled above the top bar.',
    sampleLetters: 'के · मे · ते',
    example: 'देश (deś) · मेरा (merā)',
  },
  {
    id: 'u0948',
    code: 'U+0948',
    mark: '◌ै',
    commonName: 'Ai vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign Ai',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Open “ai / ae” sound (like a in bad or ai in aisle), with two slanted strokes above.',
    sampleLetters: 'कै · है · मै',
    example: 'है (hai) · पैसा (paisā)',
  },
  {
    id: 'u094b',
    code: 'U+094B',
    mark: '◌ो',
    commonName: 'O vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign O',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Pure long “o” sound (like o in go), with one slanted stroke on a vertical side bar.',
    sampleLetters: 'को · बो · मो',
    example: 'बोलना (bolnā) · लोग (log)',
  },
  {
    id: 'u094c',
    code: 'U+094C',
    mark: '◌ौ',
    commonName: 'Au vowel sign (matra)',
    unicodeName: 'Devanagari Vowel Sign Au',
    scope: 'hindi',
    section: '1. Hindi Vowel Matras (Core Pairs)',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Rounded “aw / au” diphthong (like aw in law), with two slanted strokes on a side bar.',
    sampleLetters: 'कौ · नौ · मौ',
    example: 'कौन (kaun) · मौसम (mausam)',
  },

  // 2. Hindi Nasal, Breath & Consonant Marks
  {
    id: 'u0901',
    code: 'U+0901',
    mark: 'ँ',
    commonName: 'Chandrabindu (moon-dot)',
    unicodeName: 'Devanagari Sign Candrabindu',
    scope: 'hindi',
    section: '2. Hindi Nasal, Breath & Consonant Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Soft open nasal vowel — air leaves smoothly through nose and mouth together.',
    sampleLetters: 'हँ · आँ',
    example: 'हाँ (hā̃) · चाँद (cā̃d)',
  },
  {
    id: 'u0902',
    code: 'U+0902',
    mark: 'ं',
    commonName: 'Anusvara (dot above)',
    unicodeName: 'Devanagari Sign Anusvara',
    scope: 'hindi',
    section: '2. Hindi Nasal, Breath & Consonant Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Crisp nasal consonant beat (n, m, or ng) matching the letter right after it.',
    sampleLetters: 'हिं · शां',
    example: 'हिंदी (hindī) · शांति (śānti)',
  },
  {
    id: 'u0903',
    code: 'U+0903',
    mark: 'ः',
    commonName: 'Visarga (two dots)',
    unicodeName: 'Devanagari Sign Visarga',
    scope: 'hindi',
    section: '2. Hindi Nasal, Breath & Consonant Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Release a short, light exhale (“h”) right after the vowel.',
    sampleLetters: 'मः · दुः',
    example: 'नमः (namaḥ) · दुःख (duḥkh)',
  },
  {
    id: 'u093c',
    code: 'U+093C',
    mark: '़',
    commonName: 'Nukta (dot below)',
    unicodeName: 'Devanagari Sign Nukta',
    scope: 'hindi',
    section: '2. Hindi Nasal, Breath & Consonant Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Modifies a consonant for smooth borrowed sounds (z, f, q, ḳh, ġ) or flapped ṛ.',
    sampleLetters: 'ज़ · फ़ · क़',
    example: 'ज़िंदगी (zindagī) · सफ़र (safar)',
  },
  {
    id: 'u094d',
    code: 'U+094D',
    mark: '्',
    commonName: 'Virama / Halant',
    unicodeName: 'Devanagari Sign Virama',
    scope: 'hindi',
    section: '2. Hindi Nasal, Breath & Consonant Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Silences the built-in “a” sound (turns “ka” into plain “k”) or joins consonants.',
    sampleLetters: 'क् · द्',
    example: 'क् (k) · विद्या (vidyā)',
  },

  // 3. Hindi Loanword & Sanskrit Vocalic Marks
  {
    id: 'u0945',
    code: 'U+0945',
    mark: '◌ॅ',
    commonName: 'Candra E (short “ae”)',
    unicodeName: 'Devanagari Vowel Sign Candra E',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Loanwords)',
    howToRead: 'Flat open “a” sound (like a in cat); a curved crescent above for English/Marathi loanwords.',
    sampleLetters: 'कॅ · बॅ · मॅ',
    example: 'कॅमेरा (kæmerā) · बॅग (bæg)',
  },
  {
    id: 'u0949',
    code: 'U+0949',
    mark: '◌ॉ',
    commonName: 'Candra O (open “aw”)',
    unicodeName: 'Devanagari Vowel Sign Candra O',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Loanwords)',
    howToRead: 'Short rounded “o / aw” sound (like o in hot); crescent over a side bar, common in English borrowings.',
    sampleLetters: 'कॉ · डॉ · ऑ',
    example: 'डॉक्टर (ḍŏkṭar) · कॉफ़ी (kŏfī)',
  },
  {
    id: 'u0943',
    code: 'U+0943',
    mark: 'ृ',
    commonName: 'Vocalic R hook',
    unicodeName: 'Devanagari Vowel Sign Vocalic R',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Hindi)',
    howToRead: 'Adds a short “ri” vowel sound right beneath the consonant.',
    sampleLetters: 'कृ · गृ',
    example: 'कृष्ण (kr̥ṣṇa) · गृह (gr̥h)',
  },
  {
    id: 'u0944',
    code: 'U+0944',
    mark: '◌ॄ',
    commonName: 'Long Vocalic R hook',
    unicodeName: 'Devanagari Vowel Sign Vocalic Rr',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Sanskrit)',
    howToRead: 'Held-out “ree” vocalic R sound; double hook below, mostly seen in classical Sanskrit.',
    sampleLetters: 'कॄ · तॄ',
    example: 'पितॄन् (pitṝn) · मातॄणाम् (mātṝṇām)',
  },
  {
    id: 'u0962',
    code: 'U+0962',
    mark: '◌ॢ',
    commonName: 'Vocalic L hook',
    unicodeName: 'Devanagari Vowel Sign Vocalic L',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Sanskrit)',
    howToRead: 'Short syllabic “l” sound (like “lri” or “li”); rare mark used almost solely in Sanskrit.',
    sampleLetters: 'कॢ',
    example: 'कॢप्त (kḷpta)',
  },
  {
    id: 'u0963',
    code: 'U+0963',
    mark: '◌ॣ',
    commonName: 'Long Vocalic L hook',
    unicodeName: 'Devanagari Vowel Sign Vocalic Ll',
    scope: 'hindi',
    section: '3. Hindi Loanword & Sanskrit Marks',
    groupLabel: 'Devanagari (Sanskrit)',
    howToRead: 'Long counterpart of Vocalic L; archaic mark preserved mainly in Sanskrit grammar tables.',
    sampleLetters: 'कॣ',
    example: 'Long form of ◌ॢ (archaic)',
  },

  // 4. Universal / IAST Marks Used for Hindi
  {
    id: 'u0304',
    code: 'U+0304',
    mark: '◌̄',
    commonName: 'Macron',
    unicodeName: 'Combining Macron',
    scope: 'hindi',
    section: '4. Universal / IAST Marks Used for Hindi',
    groupLabel: 'Universal / Hindi (IAST)',
    howToRead: 'Hold the vowel roughly twice as long (kam “less” vs. kām “work”).',
    sampleLetters: 'ā · ī · ū',
    example: 'pānī (पानी) · nām (नाम)',
  },
  {
    id: 'u0307',
    code: 'U+0307',
    mark: '◌̇',
    commonName: 'Dot above',
    unicodeName: 'Combining Dot Above',
    scope: 'hindi',
    section: '4. Universal / IAST Marks Used for Hindi',
    groupLabel: 'Universal / Hindi (IAST)',
    howToRead: 'Read as a crisp nasal beat (ṁ) in Hindi, or a distinct shifted consonant (ż).',
    sampleLetters: 'ṁ · ż',
    example: 'hiṁdī (हिंदी) · żaba',
  },
  {
    id: 'u0310',
    code: 'U+0310',
    mark: '◌̐',
    commonName: 'Candrabindu (combining)',
    unicodeName: 'Combining Candrabindu',
    scope: 'hindi',
    section: '4. Universal / IAST Marks Used for Hindi',
    groupLabel: 'Hindi (IAST)',
    howToRead: 'Soft open nasalization — let air flow gently through both nose and mouth.',
    sampleLetters: 'm̐ · ā̐',
    example: 'hām̐ (हाँ) · cām̐d (चाँद)',
  },
  {
    id: 'u0323',
    code: 'U+0323',
    mark: '◌̣',
    commonName: 'Dot below',
    unicodeName: 'Combining Dot Below',
    scope: 'hindi',
    section: '4. Universal / IAST Marks Used for Hindi',
    groupLabel: 'Universal / Hindi (IAST)',
    howToRead: 'Curl tip of the tongue back toward the roof (ṭ, ḍ, ṇ, ṣ); on ḥ, soft breathy “h.”',
    sampleLetters: 'ṭ · ḍ · ṇ · ṣ · ḥ',
    example: 'ṭīm (टीम) · namaḥ (नमः)',
  },
  {
    id: 'u0325',
    code: 'U+0325',
    mark: '◌̥',
    commonName: 'Ring below',
    unicodeName: 'Combining Ring Below',
    scope: 'hindi',
    section: '4. Universal / IAST Marks Used for Hindi',
    groupLabel: 'Universal / Hindi (IAST)',
    howToRead: 'Marks a syllabic consonant — in Hindi words, read r̥ simply like “ri.”',
    sampleLetters: 'r̥ · l̥',
    example: 'kr̥ṣṇa (कृष्ण) · r̥ṣi (ऋषि)',
  },

  // 5. Other Universal Marks (Above)
  {
    id: 'u0300',
    code: 'U+0300',
    mark: '◌̀',
    commonName: 'Grave accent',
    unicodeName: 'Combining Grave Accent',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Open or lower vowel sound; often separates two identical short words.',
    sampleLetters: 'à · è · ù',
    example: 'caffè · là',
  },
  {
    id: 'u0301',
    code: 'U+0301',
    mark: '◌́',
    commonName: 'Acute accent',
    unicodeName: 'Combining Acute Accent',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal / Hindi (IAST)',
    howToRead: 'Raise or stress the vowel; on ś it turns plain s into a soft “sh” sound.',
    sampleLetters: 'á · é · ś',
    example: 'café · śānti (शांति)',
  },
  {
    id: 'u0302',
    code: 'U+0302',
    mark: '◌̂',
    commonName: 'Circumflex',
    unicodeName: 'Combining Circumflex Accent',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Changes vowel quality (often marks where an older “s” dropped out).',
    sampleLetters: 'â · ê · ô',
    example: 'forêt · pâte',
  },
  {
    id: 'u0303',
    code: 'U+0303',
    mark: '◌̃',
    commonName: 'Tilde',
    unicodeName: 'Combining Tilde',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal / Hindi',
    howToRead: 'Send air through the nose (nasal vowel) or add a soft “ny” glide (ñ).',
    sampleLetters: 'ñ · ã · ā̃',
    example: 'español · hā̃ (हाँ)',
  },
  {
    id: 'u0306',
    code: 'U+0306',
    mark: '◌̆',
    commonName: 'Breve',
    unicodeName: 'Combining Breve',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Keep the vowel short and quick (opposite of the macron).',
    sampleLetters: 'ă · ĕ · ŭ',
    example: 'casă · măr',
  },
  {
    id: 'u0308',
    code: 'U+0308',
    mark: '◌̈',
    commonName: 'Diaeresis / Umlaut',
    unicodeName: 'Combining Diaeresis',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Round the vowel (über) or pronounce two neighboring vowels separately (naïve).',
    sampleLetters: 'ä · ö · ü · ï',
    example: 'naïve · über',
  },
  {
    id: 'u030a',
    code: 'U+030A',
    mark: '◌̊',
    commonName: 'Ring above',
    unicodeName: 'Combining Ring Above',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Shift “a” toward a deeper, rounded “aw / oh” sound.',
    sampleLetters: 'å',
    example: 'smörgåsbord',
  },
  {
    id: 'u030c',
    code: 'U+030C',
    mark: '◌̌',
    commonName: 'Caron (Háček)',
    unicodeName: 'Combining Caron',
    scope: 'world',
    section: '5. Other Universal Marks (Above)',
    groupLabel: 'Universal',
    howToRead: 'Soften c, s, z into “ch,” “sh,” and “zh” (as in measure).',
    sampleLetters: 'č · š · ž',
    example: 'česky · škola',
  },

  // 6. Other Universal Marks (Below)
  {
    id: 'u0327',
    code: 'U+0327',
    mark: '◌̧',
    commonName: 'Cedilla',
    unicodeName: 'Combining Cedilla',
    scope: 'world',
    section: '6. Other Universal Marks (Below)',
    groupLabel: 'Universal',
    howToRead: 'Softens c to an “s” sound or s to a “sh” sound.',
    sampleLetters: 'ç · ş',
    example: 'garçon · façade',
  },
  {
    id: 'u0331',
    code: 'U+0331',
    mark: '◌̱',
    commonName: 'Macron below',
    unicodeName: 'Combining Macron Below',
    scope: 'world',
    section: '6. Other Universal Marks (Below)',
    groupLabel: 'Universal / Transliteration',
    howToRead: 'Marks a throat/back-of-mouth consonant (like ḵh) in Urdu/Arabic/Hindi guides.',
    sampleLetters: 'ḵ · ḻ · ḫ',
    example: 'ख़ास (ḵhāss)',
  },
];

// Concise pronunciation cue displayed below each icon in the compact Cayley quick-lookup grid
const DIACRITIC_QUICK_CUES: Record<string, string> = {
  u093e: '“aa” · नाम',
  u093f: '“i” · दिन',
  u0940: '“ee” · पानी',
  u0941: '“u” · कुछ',
  u0942: '“oo” · फूल',
  u0947: '“ay” · देश',
  u0948: '“ai” · है',
  u094b: '“o” · लोग',
  u094c: '“au” · कौन',
  u0901: 'nasal · हाँ',
  u0902: 'n/m · हिंदी',
  u0903: '“h” · नमः',
  u093c: 'z/f · सफ़र',
  u094d: 'no “a” · क्',
  u0945: '“a” · बॅग',
  u0949: '“aw” · कॉफ़ी',
  u0943: '“ri” · कृष्ण',
  u0944: '“ree” · पितॄन्',
  u0962: '“li” · कॢप्त',
  u0963: 'long ◌ॢ',
  u0304: 'long · pānī',
  u0307: 'nasal · ṁ',
  u0310: 'nasal · ā̐',
  u0323: 'curl · ṭ ḍ ṇ',
  u0325: '“ri” · r̥',
  u0300: 'low · caffè',
  u0301: '“sh” / café',
  u0302: 'forêt · pâte',
  u0303: 'nasal · ñ',
  u0306: 'short · casă',
  u0308: 'naïve · über',
  u030a: '“aw” · å',
  u030c: 'ch/sh · č š',
  u0327: '“s” · ç',
  u0331: 'throat · ḵh',
};

export interface DiacriticsSchemeProps {
  state?: DiacriticsViewState;
  onStateChange?: Dispatch<SetStateAction<DiacriticsViewState>>;
}

export function DiacriticsScheme({
  state,
  onStateChange,
}: DiacriticsSchemeProps = {}) {
  const [internalState, setInternalState] = useState<DiacriticsViewState>(
    DEFAULT_DIACRITICS_STATE
  );
  const viewState = state ?? internalState;
  const setViewState = onStateChange ?? setInternalState;

  const { scope, selectedId, query } = viewState;

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIACRITIC_ROWS.filter((row) => {
      if (scope !== 'all' && row.scope !== scope) return false;
      if (!q) return true;
      return (
        row.code.toLowerCase().includes(q) ||
        row.commonName.toLowerCase().includes(q) ||
        row.unicodeName.toLowerCase().includes(q) ||
        row.howToRead.toLowerCase().includes(q) ||
        row.sampleLetters.toLowerCase().includes(q) ||
        row.example.toLowerCase().includes(q) ||
        row.groupLabel.toLowerCase().includes(q) ||
        row.section.toLowerCase().includes(q)
      );
    });
  }, [query, scope]);

  const setScope = (nextScope: DiacriticScope) =>
    setViewState((prev) => ({ ...prev, scope: nextScope }));
  const setSelectedId = (id: string) =>
    setViewState((prev) => ({ ...prev, selectedId: prev.selectedId === id ? '' : id }));
  const setQuery = (q: string) =>
    setViewState((prev) => ({ ...prev, query: q }));

  const jumpToRow = (id: string) => {
    setViewState((prev) => ({ ...prev, selectedId: id }));
    const rowEl = document.getElementById(`diacritic-row-${id}`);
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const quickSections = useMemo(() => {
    const groups: Array<{ title: string; items: DiacriticRow[] }> = [];
    for (const row of filteredRows) {
      const last = groups[groups.length - 1];
      if (!last || last.title !== row.section) {
        groups.push({ title: row.section, items: [row] });
      } else {
        last.items.push(row);
      }
    }
    return groups;
  }, [filteredRows]);

  const hindiCount = DIACRITIC_ROWS.filter((r) => r.scope === 'hindi').length;
  const worldCount = DIACRITIC_ROWS.filter((r) => r.scope === 'world').length;

  return (
    <figure
      aria-labelledby="diacritics-scheme-title"
      className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 print:border-slate-300"
    >
      {/* Scheme Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-teal-800">
              Unicode Reference Table · Printable Study Scheme
            </p>
            <h3
              id="diacritics-scheme-title"
              className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              Common Diacritic Codes &amp; How to Read Them
            </h3>
            <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              Organized by learning group—starting with Hindi vowel pairs and
              modifiers, followed by IAST and universal marks. Click any row to
              highlight it while studying.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:self-auto print:hidden"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Scheme</span>
          </button>
        </div>

        {/* Filter Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: `All (${DIACRITIC_ROWS.length})` },
                { id: 'hindi', label: `Hindi & Devanagari (${hindiCount})` },
                { id: 'world', label: `Other Universal (${worldCount})` },
              ] as const
            ).map((tab) => {
              const isSelected = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-[260px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code (U+0323), name, sound..."
              aria-label="Search diacritic codes, names, or pronunciation cues"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact Cayley-Style Quick-Lookup Grid */}
      {quickSections.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
              Quick-Lookup Grid (Icon &amp; Pronunciation)
            </p>
            <p className="text-[11px] text-slate-500 print:hidden">
              Click any cell to jump to its full entry below
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border-t border-l border-slate-300 bg-white print:rounded-none">
            {quickSections.map((group) => (
              <div key={`quick-${group.title}`}>
                <div className="border-r border-b border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-slate-600">
                  {group.title}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
                  {group.items.map((row) => {
                    const isSelected = selectedId === row.id;
                    return (
                      <button
                        key={`cell-${row.id}`}
                        type="button"
                        onClick={() => jumpToRow(row.id)}
                        aria-label={`${row.commonName} (${row.code}): ${DIACRITIC_QUICK_CUES[row.id] ?? ''}`}
                        aria-pressed={isSelected}
                        className={`flex min-h-[68px] flex-col items-center justify-center gap-1 border-r border-b border-slate-200 px-1.5 py-2 text-center transition-colors duration-100 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 ${
                          isSelected
                            ? 'bg-teal-50/90 print:bg-white'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-devanagari text-xl leading-none font-medium text-teal-900">
                          {row.mark}
                        </span>
                        <span className="font-devanagari text-[10px] leading-tight text-slate-600">
                          {DIACRITIC_QUICK_CUES[row.id] ?? row.commonName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spreadsheet / Excel-Style Bordered Detailed Table */}
      <div className="mt-6">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
          Detailed Reference List
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white print:rounded-none">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-700">
                <th className="w-[84px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Code
                </th>
                <th className="w-[62px] border-r border-slate-200 px-2 py-2.5 text-center whitespace-nowrap">
                  Mark
                </th>
                <th className="w-[155px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Common Name
                </th>
                <th className="w-[180px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Unicode Name
                </th>
                <th className="border-r border-slate-200 px-3 py-2.5">
                  How to Read It
                </th>
                <th className="w-[155px] border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                  Letters / Example
                </th>
                <th className="w-[120px] px-3 py-2.5 whitespace-nowrap">
                  Group
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length > 0 ? (
                filteredRows.map((row, idx) => {
                  const isSelected = selectedId === row.id;
                  const isHindi = row.scope === 'hindi';
                  const prevSection = idx > 0 ? filteredRows[idx - 1].section : null;
                  const showSectionHeader = row.section !== prevSection;

                  return (
                    <Fragment key={row.id}>
                      {showSectionHeader && (
                        <tr className="border-y border-slate-200 bg-slate-100/80">
                          <td
                            colSpan={7}
                            className="px-3 py-1.5 text-[11px] font-semibold tracking-wide text-slate-700"
                          >
                            {row.section}
                          </td>
                        </tr>
                      )}
                      <tr
                        id={`diacritic-row-${row.id}`}
                        onClick={() => setSelectedId(row.id)}
                        className={`scroll-mt-24 cursor-pointer transition-colors duration-100 ${
                          isSelected
                            ? 'bg-teal-50/90 print:bg-white'
                            : idx % 2 === 1
                              ? 'bg-slate-50/55 hover:bg-slate-100/70'
                              : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <td className="border-r border-slate-200 px-3 py-2.5 font-mono text-[11.5px] font-medium tabular-nums text-slate-900 whitespace-nowrap">
                          {row.code}
                        </td>
                        <td className="border-r border-slate-200 px-2 py-2 text-center font-devanagari text-lg font-medium text-teal-900 whitespace-nowrap">
                          {row.mark}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-semibold text-slate-900">
                          {row.commonName}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-slate-600">
                          {row.unicodeName}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 leading-relaxed text-slate-700">
                          {row.howToRead}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-devanagari text-slate-700">
                          <div className="font-medium text-slate-900">
                            {row.sampleLetters}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {row.example}
                          </div>
                        </td>
                        <td
                          className={`px-3 py-2.5 text-[11px] font-medium whitespace-nowrap ${
                            isHindi ? 'text-teal-800' : 'text-slate-600'
                          }`}
                        >
                          {row.groupLabel}
                        </td>
                      </tr>
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-xs text-slate-500"
                  >
                    No diacritic codes match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </figure>
  );
}
