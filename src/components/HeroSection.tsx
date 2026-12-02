import { useState } from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import { PRIMARY_ACTION_LABEL } from '../data/navigation';

interface HeroSectionProps {
  onPrimaryAction: () => void;
  speechNotice: string | null;
  onSpeakGreeting: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hindi_study_desk_hero_1796249250082.jpg';

export function HeroSection({
  onPrimaryAction,
  speechNotice,
  onSpeakGreeting,
}: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14 lg:py-16"
    >
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Welcome */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-6">
          <div className="flex flex-col items-start gap-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <span className="font-devanagari font-medium text-teal-800">
                नमस्ते
              </span>
              <span aria-hidden="true">·</span>
              <span>Personal Hindi Study</span>
              <span aria-hidden="true">·</span>
              <span>Open to All Learners</span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-slate-900 text-balance"
            >
              Welcome to studying Hindi, step by step.
            </h1>

            <p className="max-w-[54ch] text-base leading-relaxed text-slate-600 sm:text-lg">
              This is a calm, focused space built to guide my own Hindi study from
              the ground up—and open to anyone else who wants to learn alongside.
              We are starting with this welcome page and adding new lessons bit
              by bit.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={onPrimaryAction}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-base"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{PRIMARY_ACTION_LABEL}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:text-sm">
            <span>Welcome</span>
            <span aria-hidden="true">·</span>
            <span>More lessons coming bit by bit</span>
          </div>
        </div>

        {/* Right Column: Editorial Study Desk Visual + Welcome Greeting Card */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="relative h-60 w-full overflow-hidden border-b border-slate-200 bg-slate-100 sm:h-72 lg:h-[300px]">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Sunlit wooden study desk with an open Devanagari handwriting notebook, fountain pen, and a warm cup of chai"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50 px-6 text-center">
                  <BookOpen className="h-8 w-8 text-teal-700" aria-hidden="true" />
                  <p className="font-devanagari text-2xl font-medium text-slate-800">
                    नमस्ते
                  </p>
                  <p className="text-xs text-slate-500">
                    Welcome to Studying Hindi
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Welcome Greeting
                  </p>
                  <p className="mt-1 font-devanagari text-4xl font-semibold tracking-tight text-slate-900">
                    नमस्ते
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSpeakGreeting}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Hear Greeting</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                <span className="font-medium text-slate-900">Namaste</span>
                <span aria-hidden="true">·</span>
                <span>Hello / Respectful greeting at any hour</span>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 text-center">
                <div>
                  <p className="font-devanagari text-xl font-medium text-slate-900">
                    न
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">na</p>
                </div>
                <div>
                  <p className="font-devanagari text-xl font-medium text-slate-900">
                    म
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">ma</p>
                </div>
                <div>
                  <p className="font-devanagari text-xl font-medium text-slate-900">
                    स्ते
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">ste</p>
                </div>
              </div>

              {speechNotice && (
                <p className="text-xs text-teal-800">{speechNotice}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
