import { useEffect, useState } from 'react';
import { Music, Sparkles } from 'lucide-react';
import { ambientAudio } from '@/src/audio/AmbientAudioEngine';
import { t } from '@/src/content/translations';
import { useExperienceStore } from '@/src/store/useExperienceStore';

export function LoadingScreen() {
  const sceneReady = useExperienceStore((s) => s.sceneReady);
  const language = useExperienceStore((s) => s.language);
  const hasEnteredExperience = useExperienceStore((s) => s.hasEnteredExperience);
  const setHasEnteredExperience = useExperienceStore((s) => s.setHasEnteredExperience);
  const setMusicEnabled = useExperienceStore((s) => s.setMusicEnabled);
  const [fallbackReady, setFallbackReady] = useState(false);

  // Safety timeout guarantees entrance UI is always interactive even on slow devices
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFallbackReady(true);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, []);

  if (hasEnteredExperience) return null;

  const isReady = sceneReady || fallbackReady;

  const handleEnterWithMusic = () => {
    void ambientAudio.start();
    setMusicEnabled(true);
    setHasEnteredExperience(true);
  };

  const handleEnterMuted = () => {
    ambientAudio.stop();
    setMusicEnabled(false);
    setHasEnteredExperience(true);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0b0816]/94 backdrop-blur-md px-5 py-8 text-center transition-opacity duration-500"
      aria-live="polite"
    >
      <div className="w-full max-w-md space-y-5 wrap-anywhere">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#e6c280]/35 bg-[#e6c280]/10 text-[#f3dfb5]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="space-y-2.5">
          <h1 className="font-display text-[clamp(1.75rem,5vw,2.65rem)] font-medium leading-tight tracking-wide text-[#f3dfb5] text-balance">
            {t('loadingTitle', language)}
          </h1>
          <p className="text-[clamp(0.85rem,2.6vw,0.95rem)] leading-relaxed text-[#f7f2ea]/78 text-balance">
            {isReady ? t('audioReadyLabel', language) : t('loadingSubtitle', language)}
          </p>
        </div>

        {!isReady ? (
          <div className="mx-auto mt-3 h-[2px] w-36 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full animate-pulse bg-gradient-to-r from-[#d98c9d] via-[#e6c280] to-[#fff0c4]" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleEnterWithMusic}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#e6c280]/60 bg-gradient-to-r from-[#e6c280] to-[#f3dfb5] px-6 py-3 text-sm font-semibold text-[#150e24] shadow-[0_0_28px_rgba(230,194,128,0.28)] transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3dfb5] cursor-pointer"
            >
              <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('enterExperience', language)}</span>
            </button>

            <button
              type="button"
              onClick={handleEnterMuted}
              className="px-3 py-1.5 text-xs text-[#f7f2ea]/60 underline-offset-4 transition-colors hover:text-[#f3dfb5] hover:underline cursor-pointer"
            >
              {t('continueMuted', language)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
