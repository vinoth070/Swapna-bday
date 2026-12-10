import { audioConfig } from '@/src/config/audioConfig';

export type AudioPlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'blocked'
  | 'error';

type StatusListener = (status: AudioPlaybackStatus) => void;

/**
 * Single persistent background audio engine for the uploaded Pedave Palikina track.
 * - Creates at most ONE HTMLAudioElement instance for the entire session.
 * - Never restarts when switching scenes, changing languages, or scrolling backward/forward.
 * - Loops seamlessly via native `audio.loop = true` with smooth delta-time volume ramping.
 */
class BackgroundAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private status: AudioPlaybackStatus = 'idle';
  private targetVolume: number = audioConfig.backgroundMusic.volume;
  private fadeRaf: number | null = null;
  private listeners = new Set<StatusListener>();
  private hasStartedOnce = false;
  private disposed = false;

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(next: AudioPlaybackStatus): void {
    if (this.status === next) return;
    this.status = next;
    for (const cb of this.listeners) {
      cb(next);
    }
  }

  public getStatus(): AudioPlaybackStatus {
    return this.status;
  }

  public getVolume(): number {
    return this.targetVolume;
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || this.disposed) return null;
    if (this.audio) return this.audio;

    const audio = new Audio(audioConfig.backgroundMusic.src);
    audio.loop = audioConfig.backgroundMusic.loop;
    audio.preload = audioConfig.backgroundMusic.preload;
    audio.volume = 0;

    audio.addEventListener('playing', () => {
      if (!this.disposed) this.setStatus('playing');
    });

    audio.addEventListener('waiting', () => {
      if (!this.disposed && !audio.paused) this.setStatus('loading');
    });

    audio.addEventListener('pause', () => {
      if (!this.disposed && !audio.ended) {
        this.setStatus(this.hasStartedOnce ? 'paused' : 'idle');
      }
    });

    // Safety fallback only if browser ever disables native looping
    audio.addEventListener('ended', () => {
      if (!this.disposed && !audio.loop) {
        audio.currentTime = 0;
        void audio.play().catch(() => {
          this.setStatus('blocked');
        });
      }
    });

    audio.addEventListener('error', () => {
      if (!this.disposed) {
        this.cancelFade();
        this.setStatus('error');
      }
    });

    this.audio = audio;
    return audio;
  }

  private cancelFade(): void {
    if (this.fadeRaf !== null) {
      cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }
  }

  private rampVolume(to: number, durationMs: number, onComplete?: () => void): void {
    const audio = this.audio;
    if (!audio) return;
    this.cancelFade();

    const from = audio.volume;
    const clampedTo = Math.max(0, Math.min(1, to));
    if (durationMs <= 0 || Math.abs(from - clampedTo) < 0.002) {
      audio.volume = clampedTo;
      onComplete?.();
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      if (this.disposed || !this.audio) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = t * t * (3 - 2 * t);
      this.audio.volume = Math.max(0, Math.min(1, from + (clampedTo - from) * eased));
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(tick);
      } else {
        this.fadeRaf = null;
        onComplete?.();
      }
    };
    this.fadeRaf = requestAnimationFrame(tick);
  }

  /**
   * Starts or resumes playback without resetting timeline position.
   * Should be called synchronously from a user interaction on initial launch.
   */
  public start(): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return Promise.resolve(false);

    // Never restart if already actively playing
    if (!audio.paused && !audio.ended) {
      this.rampVolume(this.targetVolume, 600);
      this.setStatus('playing');
      return Promise.resolve(true);
    }

    if (!this.hasStartedOnce) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek error prior to metadata load
      }
      audio.volume = 0;
    }

    this.setStatus('loading');

    const playPromise = audio.play();
    if (!playPromise) {
      this.hasStartedOnce = true;
      this.rampVolume(this.targetVolume, 1100);
      this.setStatus('playing');
      return Promise.resolve(true);
    }

    return playPromise
      .then(() => {
        if (this.disposed) return false;
        this.hasStartedOnce = true;
        this.rampVolume(this.targetVolume, this.audio?.currentTime && this.audio.currentTime > 0.5 ? 550 : 1200);
        this.setStatus('playing');
        return true;
      })
      .catch((err: unknown) => {
        if (this.disposed) return false;
        const name = (err as { name?: string })?.name ?? '';
        if (name === 'NotAllowedError') {
          this.setStatus('blocked');
        } else {
          this.setStatus('error');
        }
        return false;
      });
  }

  public stop(): void {
    const audio = this.audio;
    if (!audio || audio.paused) {
      this.cancelFade();
      if (this.hasStartedOnce && this.status !== 'error') {
        this.setStatus('paused');
      }
      return;
    }

    // Fade out gently before pausing; preserves currentTime for seamless resume
    this.rampVolume(0, 420, () => {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
      if (!this.disposed) {
        this.setStatus('paused');
      }
    });
  }

  public setVolume(vol: number): void {
    this.targetVolume = Math.max(0, Math.min(1, vol));
    if (this.audio && !this.audio.paused) {
      this.rampVolume(this.targetVolume, 180);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.cancelFade();
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio = null;
    }
    this.listeners.clear();
  }
}

export const ambientAudio = new BackgroundAudioEngine();
