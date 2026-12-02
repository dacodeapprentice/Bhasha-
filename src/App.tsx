import { useState } from 'react';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { NAV_ITEMS, NavSectionId } from './data/navigation';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('welcome');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const handleSelectSection = (id: NavSectionId) => {
    setActiveSection(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const speakWelcomeGreeting = () => {
    const hint = 'Pronounced “na-mas-te” (stress lightly on the second syllable).';

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice(hint);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance('नमस्ते');
      utterance.lang = 'hi-IN';
      utterance.rate = 0.85;
      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }
      setSpeechNotice(hint);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeechNotice(hint);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <HeaderNav
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onPrimaryAction={speakWelcomeGreeting}
        isDrawerOpen={isDrawerOpen}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      <main className="flex flex-1 items-center">
        <HeroSection
          onPrimaryAction={speakWelcomeGreeting}
          speechNotice={speechNotice}
          onSpeakGreeting={speakWelcomeGreeting}
        />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-5 py-6 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-display text-sm font-semibold text-slate-900">
              Bhasha
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-devanagari">नमस्ते</span>
            <span aria-hidden="true">·</span>
            <span>Hindi Study Companion</span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className="text-xs font-medium text-slate-600 whitespace-nowrap transition-colors duration-150 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
