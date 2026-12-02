import { useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, NavSectionId, PRIMARY_ACTION_LABEL } from '../data/navigation';

interface HeaderNavProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  onPrimaryAction: () => void;
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onCloseDrawer: () => void;
}

export function HeaderNav({
  activeSection,
  onSelectSection,
  onPrimaryAction,
  isDrawerOpen,
  onOpenDrawer,
  onCloseDrawer,
}: HeaderNavProps) {
  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, onCloseDrawer]);

  const handleDrawerNavClick = (id: NavSectionId) => {
    onSelectSection(id);
    onCloseDrawer();
  };

  const handleDrawerPrimaryClick = () => {
    onPrimaryAction();
    onCloseDrawer();
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
          {/* Zone 1: Left Hamburger Menu Trigger + Single-Element Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="left-navigation-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 transition-colors duration-150 hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                onSelectSection('welcome');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
            >
              Bhasha
            </a>
          </div>

          {/* Zone 2: Top Bar Navigation Links (identical to left drawer) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
                    isActive
                      ? 'text-teal-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-teal-700 transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {PRIMARY_ACTION_LABEL}
            </button>
          </div>
        </div>
      </header>

      {/* Left Hamburger Drawer Overlay */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-200 motion-reduce:transition-none ${
          isDrawerOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isDrawerOpen}
      >
        {/* Backdrop */}
        <div
          onClick={onCloseDrawer}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
        />

        {/* Slide-over Panel from Left */}
        <aside
          id="left-navigation-drawer"
          aria-label="Site navigation menu"
          className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col justify-between border-r border-slate-200 bg-white p-5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap">
                Bhasha
              </span>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Drawer navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleDrawerNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-base font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      isActive
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-xs font-normal text-teal-700">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleDrawerPrimaryClick}
              className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {PRIMARY_ACTION_LABEL}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
