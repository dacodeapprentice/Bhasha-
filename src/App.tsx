import { useState } from 'react';
import { ChartsMapsSchemesView } from './components/ChartsMapsSchemesView';
import { DEFAULT_DIACRITICS_STATE } from './components/DiacriticsScheme';
import { HeaderNav } from './components/HeaderNav';
import { LinksDocumentsResourcesView } from './components/LinksDocumentsResourcesView';
import { LinguisticsChapter } from './components/LinguisticsChapter';
import { DEFAULT_PHONETIC_STATE } from './components/PhoneticCodeScheme';
import { DEFAULT_SHARED_ORIGINS_STATE } from './components/SharedOriginsScheme';
import { type StudyResourceStateMap } from './components/StudyResource';
import { WelcomeChapter } from './components/WelcomeChapter';
import { AppView, CHAPTERS, ChapterId } from './data/navigation';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('chapter');
  const [activeChapter, setActiveChapter] = useState<ChapterId>('welcome');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [resourceState, setResourceState] = useState<StudyResourceStateMap>({
    'india-shared-origins-map': DEFAULT_SHARED_ORIGINS_STATE,
    'diacritics-scheme': DEFAULT_DIACRITICS_STATE,
    'phonetic-code-scheme': DEFAULT_PHONETIC_STATE,
  });

  const handleSelectChapter = (id: ChapterId, sectionId?: string) => {
    setActiveView('chapter');
    setActiveChapter(id);

    if (sectionId) {
      window.setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectResources = (domId?: string) => {
    setActiveView('resources');

    if (domId) {
      window.setTimeout(() => {
        const element = document.getElementById(domId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectLinks = (domId?: string) => {
    setActiveView('links');

    if (domId) {
      window.setTimeout(() => {
        const element = document.getElementById(domId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <HeaderNav
        activeView={activeView}
        activeChapter={activeChapter}
        onSelectChapter={handleSelectChapter}
        onSelectResources={handleSelectResources}
        onSelectLinks={handleSelectLinks}
        isDrawerOpen={isDrawerOpen}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      <main className="flex-1">
        {activeView === 'resources' ? (
          <ChartsMapsSchemesView
            onSelectChapter={handleSelectChapter}
            resourceState={resourceState}
            onResourceStateChange={setResourceState}
          />
        ) : activeView === 'links' ? (
          <LinksDocumentsResourcesView onSelectChapter={handleSelectChapter} />
        ) : activeChapter === 'linguistics' ? (
          <LinguisticsChapter
            onSelectChapter={handleSelectChapter}
            onSelectResources={handleSelectResources}
            resourceState={resourceState}
            onResourceStateChange={setResourceState}
          />
        ) : (
          <WelcomeChapter
            onSelectChapter={handleSelectChapter}
            onSelectResources={handleSelectResources}
            resourceState={resourceState}
            onResourceStateChange={setResourceState}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 print:hidden">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-5 py-6 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-display text-sm font-semibold text-slate-900">
              Bhasha
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-devanagari">हिंदी अध्ययन पुस्तक</span>
            <span aria-hidden="true">·</span>
            <span>Hindi Study Book</span>
          </div>

          <nav aria-label="Footer chapter navigation" className="flex flex-wrap items-center gap-5">
            {CHAPTERS.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleSelectChapter(chapter.id)}
                className={`text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  activeView === 'chapter' && activeChapter === chapter.id
                    ? 'text-teal-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {chapter.navLabel}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSelectResources()}
              className={`text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                activeView === 'resources'
                  ? 'text-teal-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Charts, Maps &amp; Schemes
            </button>
            <button
              type="button"
              onClick={() => handleSelectLinks()}
              className={`text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                activeView === 'links'
                  ? 'text-teal-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Links, Documents &amp; Resources
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
