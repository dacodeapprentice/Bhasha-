import { type Dispatch, type SetStateAction } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { StudyResourceId } from '../data/navigation';
import {
  SharedOriginsScheme,
  SharedOriginsViewState,
} from './SharedOriginsScheme';

export interface StudyResourceStateMap {
  'india-shared-origins-map': SharedOriginsViewState;
}

interface StudyResourceSectionProps {
  id: string;
  number: string;
  title: string;
  summary: string;
  resourceId: StudyResourceId;
  resourceState: StudyResourceStateMap;
  onResourceStateChange: Dispatch<SetStateAction<StudyResourceStateMap>>;
  linkLabel?: string;
  onLinkClick?: () => void;
}

export function StudyResourceSection({
  id,
  number,
  title,
  summary,
  resourceId,
  resourceState,
  onResourceStateChange,
  linkLabel,
  onLinkClick,
}: StudyResourceSectionProps) {
  const headingId = `${id}-heading`;

  const setSharedOriginsState: Dispatch<SetStateAction<SharedOriginsViewState>> = (
    updater
  ) => {
    onResourceStateChange((prev) => ({
      ...prev,
      'india-shared-origins-map':
        typeof updater === 'function'
          ? updater(prev['india-shared-origins-map'])
          : updater,
    }));
  };

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-20 py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs tabular-nums text-slate-400">
            {number}
          </p>
          <h2
            id={headingId}
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
          >
            {title}
          </h2>
          {linkLabel && onLinkClick && (
            <button
              type="button"
              onClick={onLinkClick}
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 print:hidden"
            >
              <span>{linkLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="max-w-[65ch] text-base leading-relaxed text-slate-700 sm:text-[1.0625rem] lg:col-span-8">
          <p>{summary}</p>
        </div>
      </div>

      {resourceId === 'india-shared-origins-map' && (
        <SharedOriginsScheme
          state={resourceState['india-shared-origins-map']}
          onStateChange={setSharedOriginsState}
        />
      )}
    </section>
  );
}
