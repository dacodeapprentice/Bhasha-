export type PartId = 'introduction' | 'devanagari';

export interface BookPart {
  id: PartId;
  number: string;
  title: string;
  subtitle: string;
  chapterIds: ChapterId[];
}

export type ChapterId = 'welcome' | 'linguistics';

export interface ChapterMeta {
  id: ChapterId;
  partId: PartId;
  number: string;
  navLabel: string;
  title: string;
  subtitle: string;
  status: 'available' | 'upcoming';
}

export type StudyResourceId =
  | 'india-shared-origins-map'
  | 'diacritics-scheme'
  | 'phonetic-code-scheme';

export interface ChapterSectionResource {
  id: StudyResourceId;
  kind: string;
}

export interface ChapterSectionLink {
  id: string;
  number: string;
  title: string;
  summary: string;
  resource?: ChapterSectionResource;
}

export const BOOK_PARTS: BookPart[] = [
  {
    id: 'introduction',
    number: 'Part I',
    title: 'Introduction to Hindi',
    subtitle:
      'An orientation to this personal Hindi study book, why it exists, and how to move through it at a steady pace.',
    chapterIds: ['welcome', 'linguistics'],
  },
  {
    id: 'devanagari',
    number: 'Part II',
    title: 'Devanagari, origins and evolution',
    subtitle:
      'Tracing where the Devanagari script came from and how its letters and forms evolved into modern Hindi.',
    chapterIds: [],
  },
];

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'welcome',
    partId: 'introduction',
    number: 'Chapter 01',
    navLabel: '1. Welcome',
    title: 'The beginning of a journey',
    subtitle:
      'A personal study book for people looking to learn to speak and write Hindi',
    status: 'available',
  },
  {
    id: 'linguistics',
    partId: 'introduction',
    number: 'Chapter 02',
    navLabel: '2. Some linguistics 101',
    title: 'Some linguistics 101',
    subtitle:
      'A simple, practical guide to sounds, writing systems, and sentence structure before learning Devanagari',
    status: 'available',
  },
];

export const CHAPTER_SECTIONS: Record<ChapterId, ChapterSectionLink[]> = {
  welcome: [
    {
      id: 'ch1-welcome',
      number: '01.',
      title: 'Welcome',
      summary:
        'An introduction to Bhasha, what you will learn, and preparing your notebook and printable schemes.',
    },
    {
      id: 'ch1-before-we-begin',
      number: '02.',
      title: 'Before We Begin',
      summary:
        'A brief historical context of how India came to be, before diving into the Hindi language.',
    },
    {
      id: 'ch1-shared-origins-map',
      number: '03.',
      title: 'India & Shared-Origin Map',
      summary:
        'An interactive, printable study scheme of all 28 Indian states, 8 union territories, and 8 neighboring countries sharing historic roots—coded by spoken language, writing script/base, and religion.',
      resource: {
        id: 'india-shared-origins-map',
        kind: 'Map & Scheme',
      },
    },
  ],
  linguistics: [
    {
      id: 'ch2-why-linguistics',
      number: '01.',
      title: 'Why Linguistics Helps',
      summary:
        'A brief look at how a few basic language ideas make Hindi sounds and grammar feel logical instead of random.',
    },
    {
      id: 'ch2-diacritic-code',
      number: '02.',
      title: 'Diacritic Code & Marks',
      summary:
        'What diacritic marks are, why they were invented, their purpose in pronunciation, and a visual scheme of the most common marks worldwide and in Hindi (IAST).',
      resource: {
        id: 'diacritics-scheme',
        kind: 'Chart & Scheme',
      },
    },
    {
      id: 'ch2-phonetic-code',
      number: '03.',
      title: 'Phonetic Code (IPA)',
      summary:
        'What the International Phonetic Alphabet (IPA) is, its origins and purpose, why it helps you pronounce Hindi accurately, and a lookup chart of the most used symbols.',
      resource: {
        id: 'phonetic-code-scheme',
        kind: 'Chart & Scheme',
      },
    },
    {
      id: 'ch2-example-word',
      number: '04.',
      title: 'Putting It Together: One Example Word',
      summary:
        'A step-by-step reading of the Hindi word ठंडी (ṭhaṇḍī / /ʈʰəɳɖiː/, “cold”) decoded through both the diacritic chart and the phonetic chart.',
    },
    {
      id: 'ch2-exercise',
      number: '05.',
      title: 'Quick Exercise: Read the Codes',
      summary:
        'Practice matching three Hindi words and their diacritic and phonetic codes to the description that best explains how each word is pronounced.',
    },
  ],
};

export type AppView = 'chapter' | 'resources' | 'links';

export interface ReferenceItem {
  id: StudyResourceId;
  domId: string;
  number: string;
  kind: string;
  title: string;
  chapterId: ChapterId;
  chapterSectionId: string;
  sourceLabel: string;
  summary: string;
}

// Derived automatically from CHAPTERS & CHAPTER_SECTIONS so there is a single source of truth
export const REFERENCE_ITEMS: ReferenceItem[] = CHAPTERS.flatMap((chapter) =>
  (CHAPTER_SECTIONS[chapter.id] ?? [])
    .filter((section): section is ChapterSectionLink & { resource: ChapterSectionResource } =>
      Boolean(section.resource)
    )
    .map((section) => ({
      id: section.resource.id,
      domId: `ref-${section.resource.id}`,
      number: '',
      kind: section.resource.kind,
      title: section.title,
      chapterId: chapter.id,
      chapterSectionId: section.id,
      sourceLabel: `${chapter.number} · Section ${section.number.replace(/\.$/, '')}`,
      summary: section.summary,
    }))
).map((item, idx) => ({
  ...item,
  number: `${String(idx + 1).padStart(2, '0')}.`,
}));

