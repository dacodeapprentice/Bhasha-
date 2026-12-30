export type PartId = 'introduction';

export interface BookPart {
  id: PartId;
  number: string;
  title: string;
  subtitle: string;
  chapterIds: ChapterId[];
}

export type ChapterId = 'welcome';

export interface ChapterMeta {
  id: ChapterId;
  partId: PartId;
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

export const BOOK_PARTS: BookPart[] = [
  {
    id: 'introduction',
    number: 'Part I',
    title: 'Introduction to Hindi',
    subtitle:
      'An orientation to this personal Hindi study book, why it exists, and how to move through it at a steady pace.',
    chapterIds: ['welcome'],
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
        'An interactive, printable map of all Indian states, union territories, and neighboring countries coded by language and religion.',
    },
  ],
};
