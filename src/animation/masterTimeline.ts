import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE_CONFIG } from '@/src/config/experienceConfig';
import { getActiveScene } from '@/src/config/sceneRanges';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';

gsap.registerPlugin(ScrollTrigger);

export interface MasterTimelineHandle {
  timeline: gsap.core.Timeline;
  trigger: ScrollTrigger;
  destroy: () => void;
}

export function createMasterTimeline(
  scrollContainer: HTMLElement,
  pinTarget: HTMLElement,
  scrollDistancePx = EXPERIENCE_CONFIG.scrollDistancePx,
): MasterTimelineHandle {
  const store = useExperienceStore.getState();
  const proxy = { progress: experienceRuntime.progress };

  const timeline = gsap.timeline({
    paused: true,
  });

  timeline
    .addLabel('opening', 0)
    .to(proxy, { progress: 0.04, duration: 1.2, ease: 'none' })
    .addLabel('garden', 1.2)
    .to(proxy, { progress: 0.11, duration: 2.0, ease: 'none' })
    .addLabel('pathway', 3.2)
    .to(proxy, { progress: 0.18, duration: 1.8, ease: 'none' })
    .addLabel('giftGarden', 5.0)
    .to(proxy, { progress: 0.34, duration: 4.2, ease: 'none' })
    .addLabel('cakeApproach', 9.2)
    .to(proxy, { progress: 0.44, duration: 2.6, ease: 'none' })
    .addLabel('candles', 11.8)
    .to(proxy, { progress: 0.52, duration: 2.4, ease: 'none' })
    .addLabel('portal', 14.2)
    .to(proxy, { progress: 0.59, duration: 2.0, ease: 'none' })
    .addLabel('photoUniverse', 16.2)
    .to(proxy, { progress: 0.72, duration: 4.0, ease: 'none' })
    .addLabel('memoryGarden', 20.2)
    .to(proxy, { progress: 0.80, duration: 2.6, ease: 'none' })
    .addLabel('emotionalStory', 22.8)
    .to(proxy, { progress: 0.94, duration: 4.6, ease: 'none' })
    .addLabel('celebration', 27.4)
    .to(proxy, { progress: 1.0, duration: 2.2, ease: 'none' });

  const trigger = ScrollTrigger.create({
    trigger: scrollContainer,
    pin: pinTarget,
    start: 'top top',
    end: `+=${scrollDistancePx}`,
    scrub: 1.0,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    animation: timeline,
    onUpdate: (self) => {
      const p = self.progress;
      experienceRuntime.progress = p;
      experienceRuntime.velocity = self.getVelocity();

      const active = getActiveScene(p);
      store.setActiveSceneKey(active.labelKey);
      if (p > 0.008) {
        store.setHasStartedScrolling(true);
      }
    },
  });

  const handleResize = () => {
    ScrollTrigger.refresh();
  };
  window.addEventListener('resize', handleResize);

  return {
    timeline,
    trigger,
    destroy: () => {
      window.removeEventListener('resize', handleResize);
      trigger.kill();
      timeline.kill();
    },
  };
}
