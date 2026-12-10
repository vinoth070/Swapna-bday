import { useEffect, useRef } from 'react';
import { createMasterTimeline } from '@/src/animation/masterTimeline';
import { ambientAudio } from '@/src/audio/AmbientAudioEngine';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { PhotoCuratorModal } from '@/src/components/PhotoCuratorModal';
import { StoryOverlay } from '@/src/components/StoryOverlay';
import { EXPERIENCE_CONFIG } from '@/src/config/experienceConfig';
import { ExperienceCanvas } from '@/src/experience/ExperienceCanvas';
import { usePerformanceTierInitializer } from '@/src/hooks/usePerformanceTier';
import { useExperienceStore } from '@/src/store/useExperienceStore';

export default function App() {
  usePerformanceTierInitializer();

  const audioVolume = useExperienceStore((s) => s.audioVolume);
  const setAudioStatus = useExperienceStore((s) => s.setAudioStatus);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pinViewportRef = useRef<HTMLDivElement>(null);

  // Bind single persistent background audio status listener
  useEffect(() => {
    const unsubscribe = ambientAudio.subscribe(setAudioStatus);
    return () => {
      unsubscribe();
      ambientAudio.dispose();
    };
  }, [setAudioStatus]);

  useEffect(() => {
    ambientAudio.setVolume(audioVolume);
  }, [audioVolume]);

  // Initialize one authoritative GSAP ScrollTrigger master timeline
  useEffect(() => {
    const container = scrollContainerRef.current;
    const pinTarget = pinViewportRef.current;
    if (!container || !pinTarget) return;

    const handle = createMasterTimeline(
      container,
      pinTarget,
      EXPERIENCE_CONFIG.scrollDistancePx,
    );
    return () => {
      handle.destroy();
    };
  }, []);

  return (
    <main className="relative bg-[#0b0816] text-[#f7f2ea]">
      <LoadingScreen />

      <div ref={scrollContainerRef} className="relative w-full">
        <div
          ref={pinViewportRef}
          className="relative h-dvh-screen w-screen overflow-x-clip overflow-y-hidden"
        >
          <ExperienceCanvas />
          <StoryOverlay />
        </div>
      </div>

      <PhotoCuratorModal />
    </main>
  );
}
