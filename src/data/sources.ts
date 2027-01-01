import { ChapterId } from './navigation';

export type SourceCategoryId =
  | 'scripts-diacritics'
  | 'phonetics-ipa'
  | 'languages-context'
  | 'maps-cartography'
  | 'typography-fonts';

export interface ResourceSourceItem {
  id: string;
  title: string;
  kind: string;
  publisher: string;
  url: string;
  description: string;
  usedIn?: {
    label: string;
    chapterId: ChapterId;
    sectionId?: string;
  };
}

export interface SourceCategory {
  id: SourceCategoryId;
  domId: string;
  number: string;
  title: string;
  summary: string;
  items: ResourceSourceItem[];
}

export const SOURCE_CATEGORIES: SourceCategory[] = [
  {
    id: 'scripts-diacritics',
    domId: 'sources-scripts-diacritics',
    number: '01.',
    title: 'Devanagari Script & Diacritic Standards',
    summary:
      'Official Unicode code charts, visual vowel-sign references, and scholarly romanization standards used to verify every symbol and code point in the Diacritic Code & Marks chart.',
    items: [
      {
        id: 'unicode-devanagari',
        title: 'Unicode Devanagari Code Chart (U+0900–U+097F)',
        kind: 'Official PDF',
        publisher: 'unicode.org',
        url: 'https://www.unicode.org/charts/PDF/U0900.pdf',
        description:
          'Authoritative character chart covering Devanagari vowels, consonants, matras (dependent vowel signs), anusvara, candrabindu, visarga, halant, and nukta used in Hindi.',
        usedIn: {
          label: 'Chapter 02 · Section 02',
          chapterId: 'linguistics',
          sectionId: 'ch2-diacritic-code',
        },
      },
      {
        id: 'unicode-combining',
        title: 'Unicode Combining Diacritical Marks (U+0300–U+036F)',
        kind: 'Official PDF',
        publisher: 'unicode.org',
        url: 'https://www.unicode.org/charts/PDF/U0300.pdf',
        description:
          'Official code chart for universal Latin combining marks—macrons, underdots, tildes, accents, and rings—used in transliteration schemes and the universal diacritics list.',
        usedIn: {
          label: 'Chapter 02 · Section 02',
          chapterId: 'linguistics',
          sectionId: 'ch2-diacritic-code',
        },
      },
      {
        id: 'wikimedia-matras',
        title: 'Devanagari Matras Diagram (SVG)',
        kind: 'Visual Chart',
        publisher: 'commons.wikimedia.org',
        url: 'https://commons.wikimedia.org/wiki/File:Devanagari_matras.svg',
        description:
          'Vector reference showing how Devanagari vowel signs attach around a consonant base; cross-checked to ensure all core and Sanskrit/loanword matras are included.',
        usedIn: {
          label: 'Chapter 02 · Section 02',
          chapterId: 'linguistics',
          sectionId: 'ch2-diacritic-code',
        },
      },
      {
        id: 'iast-reference',
        title: 'International Alphabet of Sanskrit Transliteration (IAST)',
        kind: 'Standard',
        publisher: 'en.wikipedia.org',
        url: 'https://en.wikipedia.org/wiki/International_Alphabet_of_Sanskrit_Transliteration',
        description:
          'Reference for the academic lossless romanization scheme that maps Devanagari letters into Latin characters with macrons and underdots (such as ā, ī, ṭ, ḍ, ṇ).',
        usedIn: {
          label: 'Chapter 02 · Section 02',
          chapterId: 'linguistics',
          sectionId: 'ch2-diacritic-code',
        },
      },
      {
        id: 'iso-15919',
        title: 'ISO 15919 — Transliteration of Indic Scripts',
        kind: 'Standard',
        publisher: 'en.wikipedia.org',
        url: 'https://en.wikipedia.org/wiki/ISO_15919',
        description:
          'Modern international standard extending IAST for Devanagari and related Indic scripts, including distinctions for modern Hindi retroflex flaps and nasal signs.',
        usedIn: {
          label: 'Chapter 02 · Section 02',
          chapterId: 'linguistics',
          sectionId: 'ch2-diacritic-code',
        },
      },
      {
        id: 'devanagari-overview',
        title: 'Devanagari Writing System Overview',
        kind: 'Reference',
        publisher: 'en.wikipedia.org',
        url: 'https://en.wikipedia.org/wiki/Devanagari',
        description:
          'Historical and structural overview of Devanagari as an abugida—covering the inherent vowel, shirorekha top bar, conjunct consonants, and script origins.',
        usedIn: {
          label: 'Chapter 02 · Section 04',
          chapterId: 'linguistics',
          sectionId: 'ch2-example-word',
        },
      },
    ],
  },
  {
    id: 'phonetics-ipa',
    domId: 'sources-phonetics-ipa',
    number: '02.',
    title: 'Phonetics & Pronunciation (IPA)',
    summary:
      'Primary charts and linguistic documentation referenced for the International Phonetic Alphabet (IPA) scheme, Hindi sound descriptions, worked word breakdown, and quick exercise.',
    items: [
      {
        id: 'ipa-official-chart',
        title: 'Official International Phonetic Alphabet (IPA) Chart',
        kind: 'Official PDF / Chart',
        publisher: 'internationalphoneticassociation.org',
        url: 'https://www.internationalphoneticassociation.org/content/ipa-chart',
        description:
          'Official chart published by the International Phonetic Association covering pulmonic consonants, vowels, diacritics (aspiration, dentalization, nasalization), and length marks.',
        usedIn: {
          label: 'Chapter 02 · Section 03',
          chapterId: 'linguistics',
          sectionId: 'ch2-phonetic-code',
        },
      },
      {
        id: 'ipa-association',
        title: 'International Phonetic Association (IPA) Portal',
        kind: 'Organization',
        publisher: 'internationalphoneticassociation.org',
        url: 'https://www.internationalphoneticassociation.org/',
        description:
          'Home of the association that maintains the IPA standard, its origins, revisions, and licensing for educational reference charts.',
        usedIn: {
          label: 'Chapter 02 · Section 03',
          chapterId: 'linguistics',
          sectionId: 'ch2-phonetic-code',
        },
      },
      {
        id: 'hindustani-phonology',
        title: 'Hindustani Phonology (Hindi-Urdu Sound Inventory)',
        kind: 'Reference',
        publisher: 'en.wikipedia.org',
        url: 'https://en.wikipedia.org/wiki/Hindustani_phonology',
        description:
          'Detailed guide to Hindi vowel pairs, aspirated vs. unaspirated stops, dental vs. retroflex contrasts, nasalization, and loanword consonants used in the phonetic examples.',
        usedIn: {
          label: 'Chapter 02 · Section 03',
          chapterId: 'linguistics',
          sectionId: 'ch2-phonetic-code',
        },
      },
      {
        id: 'ipa-interactive-chart',
        title: 'Interactive IPA Chart',
        kind: 'Study Tool',
        publisher: 'ipachart.com',
        url: 'https://www.ipachart.com/',
        description:
          'Companion web reference where learners can independently hear and compare standard IPA vowels and consonants outside of this study book.',
        usedIn: {
          label: 'Chapter 02 · Section 05',
          chapterId: 'linguistics',
          sectionId: 'ch2-exercise',
        },
      },
    ],
  },
  {
    id: 'languages-context',
    domId: 'sources-languages-context',
    number: '03.',
    title: 'India, Languages & Shared-Origin Context',
    summary:
      'Public records and reference material supporting the historical introduction and the linguistic, script, and cultural notes across Indian states, union territories, and neighboring countries.',
    items: [
      {
        id: 'census-india',
        title: 'Census of India — Official Language Data',
        kind: 'Dataset / Portal',
        publisher: 'censusindia.gov.in',
        url: 'https://www.censusindia.gov.in/',
        description:
          'Official source for India’s 2011 language returns (mother tongues, scheduled and non-scheduled languages, language families, and state-level speakers).',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
      {
        id: 'eighth-schedule',
        title: 'Eighth Schedule to the Constitution of India',
        kind: 'Reference',
        publisher: 'en.wikipedia.org',
        url: 'https://en.wikipedia.org/wiki/Eighth_Schedule_to_the_Constitution_of_India',
        description:
          'Overview of the 22 constitutionally recognized scheduled languages of India represented across the state and union territory entries on the map.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
    ],
  },
  {
    id: 'maps-cartography',
    domId: 'sources-maps-cartography',
    number: '04.',
    title: 'Map Geometry & Cartography',
    summary:
      'Open-source geographic datasets and projection libraries powering the interactive India & Shared-Origin Map.',
    items: [
      {
        id: 'natural-earth',
        title: 'Natural Earth — Public Domain Map Data',
        kind: 'Dataset',
        publisher: 'naturalearthdata.com',
        url: 'https://www.naturalearthdata.com/',
        description:
          'Public-domain vector coastlines and country boundaries underlying the neighboring and regional context layers shown around India.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
      {
        id: 'world-atlas',
        title: 'topojson / world-atlas',
        kind: 'Repository',
        publisher: 'github.com/topojson',
        url: 'https://github.com/topojson/world-atlas',
        description:
          'Pre-built TopoJSON country geometries derived from Natural Earth, used to render neighboring countries including Pakistan, Nepal, Bhutan, Bangladesh, Sri Lanka, Maldives, Afghanistan, and Myanmar.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
      {
        id: 'd3-geo',
        title: 'd3-geo — Geographic Projections & Paths',
        kind: 'Library',
        publisher: 'github.com/d3',
        url: 'https://github.com/d3/d3-geo',
        description:
          'Projection and SVG path generator used to align neighboring country boundaries cleanly with the India base map.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
      {
        id: 'svg-maps-india',
        title: '@svg-maps/india',
        kind: 'Package',
        publisher: 'npmjs.com',
        url: 'https://www.npmjs.com/package/@svg-maps/india',
        description:
          'Base SVG paths for Indian states and union territories; the combined Jammu & Kashmir path was split along the 2019 boundary to represent Jammu & Kashmir and Ladakh separately.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
    ],
  },
  {
    id: 'typography-fonts',
    domId: 'sources-typography-fonts',
    number: '05.',
    title: 'Typography & Regional Script Fonts',
    summary:
      'Open-licensed typefaces loaded so Devanagari, IPA symbols, Latin diacritics, and every neighboring regional script display clearly.',
    items: [
      {
        id: 'noto-devanagari',
        title: 'Noto Sans Devanagari',
        kind: 'Font',
        publisher: 'fonts.google.com',
        url: 'https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari',
        description:
          'Primary typeface for Hindi words, matras, and combined Devanagari diacritic examples throughout the book.',
      },
      {
        id: 'noto-sans',
        title: 'Noto Sans (Latin Extended & IPA)',
        kind: 'Font',
        publisher: 'fonts.google.com',
        url: 'https://fonts.google.com/noto/specimen/Noto+Sans',
        description:
          'Used for crisp International Phonetic Alphabet (IPA) glyphs and Latin combining diacritical marks.',
        usedIn: {
          label: 'Chapter 02 · Section 03',
          chapterId: 'linguistics',
          sectionId: 'ch2-phonetic-code',
        },
      },
      {
        id: 'noto-regional',
        title: 'Google Noto Regional Script Collection',
        kind: 'Font Collection',
        publisher: 'fonts.google.com/noto',
        url: 'https://fonts.google.com/noto',
        description:
          'Provides native script rendering on the map for Arabic, Bengali, Gujarati, Gurmukhi, Kannada, Malayalam, Meetei Mayek, Myanmar, Oriya, Sinhala, Tamil, Telugu, Thaana, and Tibetan.',
        usedIn: {
          label: 'Chapter 01 · Section 03',
          chapterId: 'welcome',
          sectionId: 'ch1-shared-origins-map',
        },
      },
      {
        id: 'fraunces-plus-jakarta',
        title: 'Fraunces & Plus Jakarta Sans',
        kind: 'Font Pair',
        publisher: 'fonts.google.com',
        url: 'https://fonts.google.com/specimen/Fraunces',
        description:
          'Display serif (Fraunces) for chapter titles and brand headings, paired with Plus Jakarta Sans for body reading prose.',
      },
    ],
  },
];
