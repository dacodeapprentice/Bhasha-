import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CHAPTERS, ChapterId } from '../data/navigation';

interface ChapterPaginationProps {
  activeChapter: ChapterId;
  onSelectChapter: (id: ChapterId) => void;
}

export function ChapterPagination({
  activeChapter,
  onSelectChapter,
}: ChapterPaginationProps) {
  const currentIndex = CHAPTERS.findIndex((c) => c.id === activeChapter);
  const prevChapter = currentIndex > 0 ? CHAPTERS[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < CHAPTERS.length - 1
      ? CHAPTERS[currentIndex + 1]
      : null;

  return (
    <nav
      aria-label="Chapter pagination"
      className="flex items-center justify-between gap-4 py-8"
    >
      <button
        type="button"
        disabled={!prevChapter}
        onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
        aria-label={
          prevChapter
            ? `Previous Chapter: ${prevChapter.title}`
            : 'Previous Chapter unavailable'
        }
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Previous Chapter</span>
      </button>

      <button
        type="button"
        disabled={!nextChapter}
        onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
        aria-label={
          nextChapter
            ? `Next Chapter: ${nextChapter.title}`
            : 'Next Chapter unavailable'
        }
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        <span>Next Chapter</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
