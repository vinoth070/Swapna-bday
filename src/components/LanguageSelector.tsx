import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_LABELS, Language, t } from '@/src/content/translations';
import { useExperienceStore } from '@/src/store/useExperienceStore';

const LANGUAGES: Language[] = ['en', 'te', 'ta'];

export function LanguageSelector() {
  const language = useExperienceStore((s) => s.language);
  const setLanguage = useExperienceStore((s) => s.setLanguage);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const current = LANGUAGE_LABELS[language];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('languageAria', language)}
        className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#120d22]/85 px-3 py-2 text-xs font-medium text-[#f7f2ea] transition-colors hover:border-[#e6c280]/55 hover:text-[#f3dfb5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e6c280] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="h-3.5 w-3.5 text-[#e6c280]" aria-hidden="true" />
        <span>{current.short}</span>
        <ChevronDown
          className={`h-3 w-3 text-[#f7f2ea]/70 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('languageAria', language)}
          className="absolute right-0 mt-2 w-36 overflow-hidden rounded-lg border border-white/15 bg-[#140e24] py-1 shadow-xl"
        >
          {LANGUAGES.map((lang) => {
            const info = LANGUAGE_LABELS[lang];
            const active = lang === language;
            return (
              <button
                key={lang}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLanguage(lang);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e6c280]/15 font-semibold text-[#f3dfb5]'
                    : 'text-[#f7f2ea]/85 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{info.native}</span>
                <span className="text-[11px] text-[#e6c280]/80">{info.short}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
