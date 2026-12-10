import { create } from 'zustand';
import { defaultMemoryPhotos, MemoryPhoto } from '@/src/config/memoryPhotos';
import { PerformanceTier } from '@/src/config/experienceConfig';
import { Language, translations } from '@/src/content/translations';
import { STORY_CHAPTERS, StoryChapter } from '@/src/content/teluguMessages';
import { AudioPlaybackStatus } from '@/src/audio/AmbientAudioEngine';
import { audioConfig } from '@/src/config/audioConfig';

const STORAGE_PHOTOS_KEY = 'amma_world_custom_photos_v2';
const STORAGE_SIGNATURE_KEY = 'amma_world_sender_signature_v2';
const STORAGE_LANG_KEY = 'amma_world_language_v1';
const STORAGE_CHAPTERS_KEY = 'amma_world_story_chapters_v1';

function loadSavedLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'ta' || saved === 'en' || saved === 'te') {
      document.documentElement.lang = saved;
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function loadSavedPhotos(): MemoryPhoto[] {
  if (typeof window === 'undefined') return defaultMemoryPhotos;
  try {
    const raw = window.localStorage.getItem(STORAGE_PHOTOS_KEY);
    if (!raw) return defaultMemoryPhotos;
    const parsed = JSON.parse(raw) as MemoryPhoto[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback cleanly
  }
  return defaultMemoryPhotos;
}

function loadSavedChapters(): StoryChapter[] {
  if (typeof window === 'undefined') return STORY_CHAPTERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_CHAPTERS_KEY);
    if (!raw) return STORY_CHAPTERS;
    const parsed = JSON.parse(raw) as StoryChapter[];
    if (Array.isArray(parsed) && parsed.length === STORY_CHAPTERS.length) return parsed;
  } catch {
    // Fallback cleanly
  }
  return STORY_CHAPTERS;
}

function loadSavedSignature(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_SIGNATURE_KEY);
    if (raw && raw.trim().length > 0) return raw;
  } catch {
    // Fallback
  }
  return null;
}

/**
 * High-frequency mutable runtime state read directly inside Three.js useFrame
 * and DOM ref updaters — zero React re-renders per frame.
 */
export const experienceRuntime = {
  progress: 0,
  smoothedProgress: 0,
  velocity: 0,
  elapsedTime: 0,
  activeSpiralIndex: 0,
};

interface ExperienceStoreState {
  language: Language;
  photos: MemoryPhoto[];
  storyChapters: StoryChapter[];
  customSignature: string | null;
  musicEnabled: boolean;
  audioStatus: AudioPlaybackStatus;
  audioVolume: number;
  hasEnteredExperience: boolean;
  curatorOpen: boolean;
  performanceTier: PerformanceTier;
  isSoftwareGl: boolean;
  isMobile: boolean;
  isTablet: boolean;
  reducedMotion: boolean;
  sceneReady: boolean;
  activeSceneKey: keyof typeof translations;
  hasStartedScrolling: boolean;

  setLanguage: (lang: Language) => void;
  setMusicEnabled: (enabled: boolean) => void;
  toggleMusic: () => void;
  setAudioStatus: (status: AudioPlaybackStatus) => void;
  setAudioVolume: (volume: number) => void;
  setHasEnteredExperience: (entered: boolean) => void;
  setCuratorOpen: (open: boolean) => void;
  setDeviceProfile: (profile: {
    performanceTier: PerformanceTier;
    isSoftwareGl: boolean;
    isMobile: boolean;
    isTablet: boolean;
    reducedMotion: boolean;
  }) => void;
  degradePerformanceTier: () => void;
  setSceneReady: (ready: boolean) => void;
  setActiveSceneKey: (key: keyof typeof translations) => void;
  setHasStartedScrolling: (started: boolean) => void;
  addOrUpdatePhoto: (photo: MemoryPhoto) => void;
  removePhoto: (id: string) => void;
  resetPhotos: () => void;
  updateChapterTeluguParagraph: (chapterId: string, paragraphIdx: number, text: string) => void;
  resetStoryChapters: () => void;
  setCustomSignature: (signature: string) => void;
}

export const useExperienceStore = create<ExperienceStoreState>((set) => ({
  language: loadSavedLanguage(),
  photos: loadSavedPhotos(),
  storyChapters: loadSavedChapters(),
  customSignature: loadSavedSignature(),
  musicEnabled: false,
  audioStatus: 'idle',
  audioVolume: audioConfig.backgroundMusic.volume,
  hasEnteredExperience: false,
  curatorOpen: false,
  performanceTier: 'HIGH',
  isSoftwareGl: false,
  isMobile: false,
  isTablet: false,
  reducedMotion: false,
  sceneReady: false,
  activeSceneKey: 'sceneGarden',
  hasStartedScrolling: false,

  // Language switch updates ONLY text state and document lang — never resets scroll, audio, or 3D state
  setLanguage: (language) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // Ignore
    }
    set({ language });
  },

  setMusicEnabled: (enabled) => set({ musicEnabled: enabled }),
  toggleMusic: () => set((s) => ({ musicEnabled: !s.musicEnabled })),
  setAudioStatus: (audioStatus) =>
    set((s) => (s.audioStatus === audioStatus ? s : { audioStatus })),
  setAudioVolume: (audioVolume) =>
    set({ audioVolume: Math.max(0, Math.min(1, audioVolume)) }),
  setHasEnteredExperience: (hasEnteredExperience) => set({ hasEnteredExperience }),
  setCuratorOpen: (open) => set({ curatorOpen: open }),

  setDeviceProfile: (profile) => set(profile),

  degradePerformanceTier: () =>
    set((s) => {
      if (s.performanceTier === 'HIGH') return { performanceTier: 'MEDIUM' };
      if (s.performanceTier === 'MEDIUM') return { performanceTier: 'LOW' };
      return s;
    }),

  setSceneReady: (sceneReady) => set((s) => (s.sceneReady === sceneReady ? s : { sceneReady })),

  setActiveSceneKey: (activeSceneKey) =>
    set((s) => (s.activeSceneKey === activeSceneKey ? s : { activeSceneKey })),

  setHasStartedScrolling: (started) =>
    set((s) => (s.hasStartedScrolling === started ? s : { hasStartedScrolling: started })),

  addOrUpdatePhoto: (photo) =>
    set((s) => {
      const idx = s.photos.findIndex((p) => p.id === photo.id);
      const next =
        idx >= 0 ? s.photos.map((p, i) => (i === idx ? photo : p)) : [...s.photos, photo];
      try {
        window.localStorage.setItem(STORAGE_PHOTOS_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors cleanly
      }
      return { photos: next };
    }),

  removePhoto: (id) =>
    set((s) => {
      const next = s.photos.filter((p) => p.id !== id);
      const safeNext = next.length > 0 ? next : defaultMemoryPhotos;
      try {
        window.localStorage.setItem(STORAGE_PHOTOS_KEY, JSON.stringify(safeNext));
      } catch {
        // Ignore
      }
      return { photos: safeNext };
    }),

  resetPhotos: () =>
    set(() => {
      try {
        window.localStorage.removeItem(STORAGE_PHOTOS_KEY);
      } catch {
        // Ignore
      }
      return { photos: defaultMemoryPhotos };
    }),

  updateChapterTeluguParagraph: (chapterId, paragraphIdx, text) =>
    set((s) => {
      const next = s.storyChapters.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const nextParas = ch.paragraphs.map((p, idx) =>
          idx === paragraphIdx ? { ...p, te: text } : p,
        );
        return { ...ch, paragraphs: nextParas };
      });
      try {
        window.localStorage.setItem(STORAGE_CHAPTERS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return { storyChapters: next };
    }),

  resetStoryChapters: () =>
    set(() => {
      try {
        window.localStorage.removeItem(STORAGE_CHAPTERS_KEY);
      } catch {
        // Ignore
      }
      return { storyChapters: STORY_CHAPTERS };
    }),

  setCustomSignature: (signature) =>
    set(() => {
      const clean = signature.trim();
      if (!clean) {
        try {
          window.localStorage.removeItem(STORAGE_SIGNATURE_KEY);
        } catch {
          // Ignore
        }
        return { customSignature: null };
      }
      try {
        window.localStorage.setItem(STORAGE_SIGNATURE_KEY, clean);
      } catch {
        // Ignore
      }
      return { customSignature: clean };
    }),
}));
