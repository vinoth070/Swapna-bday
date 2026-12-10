import { useEffect, useRef, useState } from 'react';
import { BookHeart, Music, SlidersHorizontal, VolumeX } from 'lucide-react';
import { ambientAudio } from '@/src/audio/AmbientAudioEngine';
import { GARDEN_GIFTS, MEMORY_COSMOS_GIFTS } from '@/src/config/gifts';
import { resolveMemoryText } from '@/src/config/memoryPhotos';
import { OPENING_LINES } from '@/src/config/messages';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { LanguageSelector } from '@/src/components/LanguageSelector';
import { pickLocalized, t } from '@/src/content/translations';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { clamp01, normalizeProgress, smoothProgress } from '@/src/utils/math';

function computeBandOpacity(
  p: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number,
): number {
  if (p <= start || p >= end) return 0;
  if (p < peakStart) return smoothProgress(normalizeProgress(p, start, peakStart));
  if (p <= peakEnd) return 1;
  return 1 - smoothProgress(normalizeProgress(p, peakEnd, end));
}

export function StoryOverlay() {
  const language = useExperienceStore((s) => s.language);
  const photos = useExperienceStore((s) => s.photos);
  const storyChapters = useExperienceStore((s) => s.storyChapters);
  const customSignature = useExperienceStore((s) => s.customSignature);
  const musicEnabled = useExperienceStore((s) => s.musicEnabled);
  const audioStatus = useExperienceStore((s) => s.audioStatus);
  const audioVolume = useExperienceStore((s) => s.audioVolume);
  const setMusicEnabled = useExperienceStore((s) => s.setMusicEnabled);
  const setAudioVolume = useExperienceStore((s) => s.setAudioVolume);
  const setCuratorOpen = useExperienceStore((s) => s.setCuratorOpen);
  const activeSceneKey = useExperienceStore((s) => s.activeSceneKey);
  const hasStartedScrolling = useExperienceStore((s) => s.hasStartedScrolling);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const [volumeOpen, setVolumeOpen] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const openingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gardenGiftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const candleWishRef = useRef<HTMLDivElement>(null);
  const candlePromptRef = useRef<HTMLDivElement>(null);
  const photoQuoteRefs = useRef<(HTMLDivElement | null)[]>([]);
  const celestialIntroRef = useRef<HTMLDivElement>(null);
  const memGiftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const storyChapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const finaleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateOverlays = () => {
      const p = experienceRuntime.smoothedProgress;
      const motionShift = reducedMotion ? 0 : 1;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp01(p)})`;
      }

      // 1. Opening Garden Lines
      for (let i = 0; i < OPENING_LINES.length; i++) {
        const el = openingRefs.current[i];
        if (!el) continue;
        const line = OPENING_LINES[i];
        const op = computeBandOpacity(p, line.start, line.peakStart, line.peakEnd, line.end);
        el.style.opacity = String(op);
        el.style.transform = `translate3d(0, ${(1 - op) * 16 * motionShift}px, 0)`;
        el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
      }

      // 2. Hero Garden Gift Messages
      for (let i = 0; i < GARDEN_GIFTS.length; i++) {
        const el = gardenGiftRefs.current[i];
        if (!el) continue;
        const g = GARDEN_GIFTS[i];
        const showStart = g.start + (g.reveal - g.start) * 0.45;
        const op = computeBandOpacity(p, showStart, g.reveal, g.end - 0.008, g.end + 0.006);
        el.style.opacity = String(op);
        el.style.transform = `translate3d(0, ${(1 - op) * 14 * motionShift}px, 0)`;
        el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
      }

      // 3. Candle Prompt & Wish Reveal
      if (candlePromptRef.current) {
        const promptOp = computeBandOpacity(
          p,
          SCENE_RANGES.candles.start,
          SCENE_RANGES.candles.start + 0.014,
          SCENE_RANGES.candles.end - 0.02,
          SCENE_RANGES.candles.end - 0.006,
        );
        candlePromptRef.current.style.opacity = String(promptOp);
        candlePromptRef.current.style.visibility = promptOp > 0.01 ? 'visible' : 'hidden';
      }
      if (candleWishRef.current) {
        const wishOp = computeBandOpacity(
          p,
          SCENE_RANGES.candles.end - 0.01,
          SCENE_RANGES.candles.end - 0.002,
          SCENE_RANGES.portal.start + 0.006,
          SCENE_RANGES.portal.start + 0.016,
        );
        candleWishRef.current.style.opacity = String(wishOp);
        candleWishRef.current.style.transform = `translate3d(0, ${(1 - wishOp) * 14 * motionShift}px, 0)`;
        candleWishRef.current.style.visibility = wishOp > 0.01 ? 'visible' : 'hidden';
      }

      // 4. Spiral Memory Photo Quotes
      const total = Math.max(photos.length, 1);
      const memStart = SCENE_RANGES.memories.start;
      const memSpan = SCENE_RANGES.memories.end - memStart;
      const slotSpan = memSpan / total;
      for (let i = 0; i < photos.length; i++) {
        const el = photoQuoteRefs.current[i];
        if (!el) continue;
        const s = memStart + i * slotSpan;
        const e = s + slotSpan;
        const op = computeBandOpacity(
          p,
          s + slotSpan * 0.08,
          s + slotSpan * 0.28,
          e - slotSpan * 0.28,
          e - slotSpan * 0.05,
        );
        el.style.opacity = String(op);
        el.style.transform = `translate3d(0, ${(1 - op) * 14 * motionShift}px, 0)`;
        el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
      }

      // 5. Celestial Memory Garden Intro Banner
      if (celestialIntroRef.current) {
        const introOp = computeBandOpacity(p, 0.716, 0.722, 0.733, 0.742);
        celestialIntroRef.current.style.opacity = String(introOp);
        celestialIntroRef.current.style.transform = `translate3d(0, ${(1 - introOp) * 14 * motionShift}px, 0)`;
        celestialIntroRef.current.style.visibility = introOp > 0.01 ? 'visible' : 'hidden';
      }

      // 6. Floating Memory Garden Gift Messages
      for (let i = 0; i < MEMORY_COSMOS_GIFTS.length; i++) {
        const el = memGiftRefs.current[i];
        if (!el) continue;
        const g = MEMORY_COSMOS_GIFTS[i];
        const op = computeBandOpacity(p, g.start + 0.003, g.reveal, g.end - 0.004, g.end + 0.003);
        el.style.opacity = String(op);
        el.style.transform = `translate3d(0, ${(1 - op) * 14 * motionShift}px, 0)`;
        el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
      }

      // 7. Emotional Storytelling Chapters (8 Chapters with Staggered Paragraph Reveal)
      for (let i = 0; i < storyChapters.length; i++) {
        const el = storyChapterRefs.current[i];
        if (!el) continue;
        const ch = storyChapters[i];
        const span = ch.end - ch.start;
        const op = computeBandOpacity(
          p,
          ch.start,
          ch.start + span * 0.16,
          ch.end - span * 0.16,
          ch.end,
        );
        el.style.opacity = String(op);
        el.style.transform = `translate3d(0, ${(1 - op) * 14 * motionShift}px, 0)`;
        el.style.visibility = op > 0.01 ? 'visible' : 'hidden';

        if (op > 0.01) {
          const chProgress = clamp01(normalizeProgress(p, ch.start, ch.start + span * 0.62));
          const paraNodes = el.querySelectorAll<HTMLElement>('[data-para-idx]');
          const totalParas = Math.max(paraNodes.length, 1);
          paraNodes.forEach((pEl, pIdx) => {
            const delay = (pIdx / totalParas) * 0.45;
            const pOp = smoothProgress(clamp01((chProgress - delay) / 0.45));
            pEl.style.opacity = String(pOp);
            pEl.style.transform = `translate3d(0, ${(1 - pOp) * 10 * motionShift}px, 0)`;
          });
        }
      }

      // 8. Grand Final Celebration Message
      if (finaleRef.current) {
        const finOp = smoothProgress(normalizeProgress(p, 0.978, 0.994));
        finaleRef.current.style.opacity = String(finOp);
        finaleRef.current.style.transform = `translate3d(0, ${(1 - finOp) * 18 * motionShift}px, 0)`;
        finaleRef.current.style.visibility = finOp > 0.01 ? 'visible' : 'hidden';
      }

      rafId = requestAnimationFrame(updateOverlays);
    };

    rafId = requestAnimationFrame(updateOverlays);
    return () => cancelAnimationFrame(rafId);
  }, [photos, storyChapters, reducedMotion]);

  const handleToggleAudio = () => {
    if (musicEnabled && audioStatus !== 'paused' && audioStatus !== 'blocked' && audioStatus !== 'idle') {
      ambientAudio.stop();
      setMusicEnabled(false);
    } else {
      void ambientAudio.start();
      setMusicEnabled(true);
    }
  };

  const isAudioPlaying = musicEnabled && (audioStatus === 'playing' || audioStatus === 'loading');
  const signatureText = customSignature || t('defaultSignature', language);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* Minimal Top Bar: Localized Brand + Scene Title + Language / Quotes / Floating Music Control (NO Photos option) */}
      <header className="flex items-center justify-between gap-2 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 sm:px-8 sm:pt-5 sm:pb-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <span className="font-display text-lg sm:text-2xl font-semibold tracking-[0.12em] text-[#f3dfb5] whitespace-nowrap shrink-0 cinematic-text-shadow">
            {t('brandName', language)}
          </span>
          <span className="hidden md:inline text-xs text-[#f7f2ea]/55" aria-hidden="true">
            ·
          </span>
          <span className="hidden md:inline text-xs tracking-wide text-[#f7f2ea]/80 truncate cinematic-text-shadow">
            {t(activeSceneKey, language)}
          </span>
        </div>

        <div className="pointer-events-auto relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguageSelector />

          <button
            type="button"
            onClick={() => setCuratorOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#120d22]/85 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#f7f2ea] transition-colors hover:border-[#e6c280]/55 hover:text-[#f3dfb5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e6c280] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t('quotesButton', language)}
          >
            <BookHeart className="h-3.5 w-3.5 text-[#e6c280]" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">{t('quotesButton', language)}</span>
          </button>

          {/* Floating Music Play/Pause & Equalizer Control */}
          <div className="relative flex items-center rounded-lg border border-white/15 bg-[#120d22]/85">
            <button
              type="button"
              onClick={handleToggleAudio}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#f7f2ea] transition-colors hover:text-[#f3dfb5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e6c280] whitespace-nowrap shrink-0 cursor-pointer"
              aria-pressed={isAudioPlaying}
              aria-label={isAudioPlaying ? t('musicOn', language) : t('musicOff', language)}
            >
              {isAudioPlaying ? (
                <>
                  <Music className="h-3.5 w-3.5 text-[#e6c280]" aria-hidden="true" />
                  {audioStatus === 'playing' && (
                    <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                      <span className="eq-bar w-[2px] h-full rounded-full bg-[#e6c280]" />
                      <span className="eq-bar eq-bar-2 w-[2px] h-full rounded-full bg-[#f3dfb5]" />
                      <span className="eq-bar eq-bar-3 w-[2px] h-full rounded-full bg-[#d98c9d]" />
                    </span>
                  )}
                </>
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#f7f2ea]/65" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {audioStatus === 'blocked'
                  ? t('audioTapPrompt', language)
                  : audioStatus === 'error'
                    ? t('audioUnavailable', language)
                    : isAudioPlaying
                      ? t('musicOn', language)
                      : t('musicOff', language)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVolumeOpen((v) => !v)}
              className="border-l border-white/10 px-2 py-2 text-[#f7f2ea]/70 transition-colors hover:text-[#f3dfb5] cursor-pointer"
              aria-label={t('volumeLabel', language)}
              aria-expanded={volumeOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {volumeOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 rounded-lg border border-white/15 bg-[#140e26]/95 p-3 shadow-2xl backdrop-blur-md z-50">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#f3dfb5]">
                  <span>{t('volumeLabel', language)}</span>
                  <span className="tabular-nums text-[#f7f2ea]/75">
                    {Math.round(audioVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioVolume}
                  onChange={(e) => {
                    const nextVol = parseFloat(e.target.value);
                    setAudioVolume(nextVol);
                    ambientAudio.setVolume(nextVol);
                  }}
                  aria-label={t('volumeLabel', language)}
                  className="h-1.5 w-full cursor-pointer accent-[#e6c280]"
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Center / Edge Scroll-Synchronized Narrative Stages */}
      <div className="relative flex-1 min-h-0">
        {/* Scene 01 Opening Lines */}
        {OPENING_LINES.map((line, i) => (
          <div
            key={line.id}
            ref={(el) => {
              openingRefs.current[i] = el;
            }}
            style={{ opacity: 0, visibility: 'hidden' }}
            className="absolute inset-x-0 bottom-[max(4.75rem,13dvh)] flex justify-center px-4 sm:px-6 text-center"
          >
            <p
              className={
                line.accent
                  ? 'font-display text-[clamp(1.65rem,5.5vw,3.75rem)] font-medium leading-snug tracking-wide text-[#f6e3ba] text-balance max-w-[min(92vw,760px)] wrap-anywhere cinematic-text-shadow'
                  : 'font-display text-[clamp(1.25rem,4.2vw,2.25rem)] italic font-normal leading-snug text-[#f7f2ea] text-balance max-w-[min(92vw,680px)] wrap-anywhere cinematic-text-shadow'
              }
            >
              {t(line.key, language)}
            </p>
          </div>
        ))}

        {/* Scene 03 Gift Garden Messages */}
        {GARDEN_GIFTS.map((gift, i) => {
          const isLeft = gift.position[0] < 0;
          return (
            <div
              key={gift.id}
              ref={(el) => {
                gardenGiftRefs.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className={`absolute bottom-[max(4.5rem,11dvh)] sm:bottom-auto sm:top-[22%] px-4 sm:px-6 ${
                isLeft
                  ? 'inset-x-0 text-center sm:inset-x-auto sm:right-10 sm:text-right'
                  : 'inset-x-0 text-center sm:inset-x-auto sm:left-10 sm:text-left'
              }`}
            >
              <div className="mx-auto max-w-[min(90vw,24rem)] space-y-1.5 sm:mx-0 wrap-anywhere">
                <h2 className="font-display text-[clamp(1.35rem,4.5vw,1.9rem)] font-medium text-[#f6e3ba] cinematic-text-shadow">
                  {pickLocalized(gift.message, language)}
                </h2>
                <p className="text-[clamp(0.82rem,3vw,0.92rem)] leading-relaxed text-[#f7f2ea]/90 cinematic-text-shadow">
                  {pickLocalized(gift.subtitle, language)}
                </p>
              </div>
            </div>
          );
        })}

        {/* Scene 05 Candle Prompt & Wish */}
        <div
          ref={candlePromptRef}
          style={{ opacity: 0, visibility: 'hidden' }}
          className="absolute inset-x-0 bottom-[max(4.25rem,10dvh)] flex justify-center px-4 sm:px-6 text-center"
        >
          <p className="text-[clamp(0.75rem,2.6vw,0.88rem)] tracking-[0.1em] text-[#f3dfb5]/90 max-w-[min(92vw,36rem)] text-balance wrap-anywhere cinematic-text-shadow">
            {t('candlePrompt', language)}
          </p>
        </div>

        <div
          ref={candleWishRef}
          style={{ opacity: 0, visibility: 'hidden' }}
          className="absolute inset-x-0 bottom-[max(4.75rem,12dvh)] flex justify-center px-4 sm:px-6 text-center"
        >
          <p className="font-display text-[clamp(1.45rem,4.8vw,2.75rem)] italic font-medium leading-snug text-[#f8e6be] max-w-[min(92vw,42rem)] text-balance wrap-anywhere cinematic-text-shadow">
            {t('candleWishReveal', language)}
          </p>
        </div>

        {/* Scene 07 Spiral Memory Photo Quotes */}
        {photos.map((photo, i) => {
          const isLeft = i % 2 === 0;
          return (
            <div
              key={photo.id}
              ref={(el) => {
                photoQuoteRefs.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className={`absolute bottom-[max(4rem,9.5dvh)] sm:bottom-auto sm:top-[30%] px-4 sm:px-6 ${
                isLeft
                  ? 'inset-x-0 text-center sm:inset-x-auto sm:right-10 sm:text-right'
                  : 'inset-x-0 text-center sm:inset-x-auto sm:left-10 sm:text-left'
              }`}
            >
              <div className="mx-auto max-w-[min(92vw,24rem)] space-y-1.5 sm:mx-0 wrap-anywhere rounded-xl bg-[#0b0816]/40 sm:bg-transparent px-3 py-2 sm:p-0">
                <p className="text-[11px] sm:text-xs tracking-[0.12em] uppercase text-[#e6c280]/92 cinematic-text-shadow">
                  {resolveMemoryText(photo.caption, language)}
                </p>
                <blockquote className="font-display text-[clamp(1.1rem,4vw,1.85rem)] italic leading-snug text-[#f7f2ea] cinematic-text-shadow">
                  &ldquo;{resolveMemoryText(photo.quote, language)}&rdquo;
                </blockquote>
              </div>
            </div>
          );
        })}

        {/* Scene 08 Celestial Memory Garden Intro */}
        <div
          ref={celestialIntroRef}
          style={{ opacity: 0, visibility: 'hidden' }}
          className="absolute inset-x-0 bottom-[max(4.75rem,12dvh)] flex justify-center px-4 sm:px-6 text-center"
        >
          <div className="max-w-[min(92vw,36rem)] space-y-2 wrap-anywhere">
            <h2 className="font-display text-[clamp(1.65rem,5.2vw,3rem)] font-medium text-[#f6e3ba] cinematic-text-shadow">
              {t('celestialIntroTitle', language)}
            </h2>
            <p className="text-[clamp(0.84rem,3vw,1rem)] text-[#f7f2ea]/88 cinematic-text-shadow">
              {t('celestialIntroSubtitle', language)}
            </p>
          </div>
        </div>

        {/* Scene 08 Memory Garden Gift Reveals */}
        {MEMORY_COSMOS_GIFTS.map((gift, i) => {
          const isLeft = gift.position[0] < 0;
          return (
            <div
              key={gift.id}
              ref={(el) => {
                memGiftRefs.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className={`absolute bottom-[max(4.5rem,11dvh)] sm:bottom-auto sm:top-[24%] px-4 sm:px-6 ${
                isLeft
                  ? 'inset-x-0 text-center sm:inset-x-auto sm:right-10 sm:text-right'
                  : 'inset-x-0 text-center sm:inset-x-auto sm:left-10 sm:text-left'
              }`}
            >
              <div className="mx-auto max-w-[min(90vw,24rem)] space-y-1.5 sm:mx-0 wrap-anywhere">
                <h2 className="font-display text-[clamp(1.35rem,4.5vw,1.9rem)] font-medium text-[#f6e3ba] cinematic-text-shadow">
                  {pickLocalized(gift.message, language)}
                </h2>
                <p className="text-[clamp(0.82rem,3vw,0.92rem)] leading-relaxed text-[#f7f2ea]/90 cinematic-text-shadow">
                  {pickLocalized(gift.subtitle, language)}
                </p>
              </div>
            </div>
          );
        })}

        {/* Scene 09 Emotional Storytelling Chapters (8 Chapters across Tamil / English / Telugu) */}
        {storyChapters.map((chapter, i) => (
          <div
            key={chapter.id}
            ref={(el) => {
              storyChapterRefs.current[i] = el;
            }}
            style={{ opacity: 0, visibility: 'hidden' }}
            className="absolute inset-0 flex items-center justify-center px-3.5 sm:px-10 text-center"
          >
            <div className="w-full max-w-[min(92vw,760px)] max-h-[70dvh] overflow-y-auto rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(11,8,22,0.78)_0%,rgba(11,8,22,0.44)_68%,transparent_100%)] px-4 py-5 sm:px-10 sm:py-8 space-y-3 sm:space-y-4 wrap-anywhere">
              <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#e6c280]/92 cinematic-text-shadow">
                <span className="tabular-nums">
                  {String(chapter.chapterNumber).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pickLocalized(chapter.title, language)}</span>
              </div>

              <div className="space-y-2.5 sm:space-y-3.5">
                {chapter.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    data-para-idx={pIdx}
                    className={`font-display leading-relaxed text-[#faf4ea] text-balance wrap-anywhere cinematic-text-shadow ${
                      chapter.mood === 'celebration'
                        ? 'text-[clamp(1.35rem,4.6vw,2.75rem)] font-medium text-[#fae7bd]'
                        : chapter.paragraphs.length > 2
                          ? 'text-[clamp(1rem,3.3vw,1.45rem)] font-normal'
                          : 'text-[clamp(1.12rem,3.8vw,1.8rem)] font-normal'
                    }`}
                  >
                    {pickLocalized(para, language)}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}

        {/* Scene 10 Grand Final Celebration */}
        <div
          ref={finaleRef}
          style={{ opacity: 0, visibility: 'hidden' }}
          className="absolute inset-x-0 bottom-[max(3.75rem,9dvh)] sm:bottom-[11%] flex flex-col items-center px-4 sm:px-6 text-center"
        >
          <div className="max-w-[min(92vw,42rem)] space-y-3 sm:space-y-4 wrap-anywhere">
            <h1 className="font-display text-[clamp(1.75rem,5.5vw,3.6rem)] font-semibold leading-tight tracking-[0.04em] text-[#fae7bd] text-balance cinematic-text-shadow">
              {t('birthdayTitle', language)}
            </h1>
            <p className="text-[clamp(0.86rem,3vw,1.1rem)] leading-relaxed text-[#f7f2ea]/92 text-balance cinematic-text-shadow">
              {t('birthdaySubtitle', language)}
            </p>
            <p className="font-display text-[clamp(1.15rem,3.6vw,1.5rem)] italic text-[#e6c280] pt-1 cinematic-text-shadow">
              {signatureText}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Hint at Opening + Ultra-Thin Progress Hairline */}
      <footer className="px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5 space-y-2">
        <div
          className={`flex justify-center transition-opacity duration-500 ${
            hasStartedScrolling ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#f3dfb5]/88 text-center cinematic-text-shadow">
            {t('scrollHint', language)}
          </span>
        </div>

        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#d98c9d] via-[#e6c280] to-[#fff0c4]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </footer>
    </div>
  );
}
