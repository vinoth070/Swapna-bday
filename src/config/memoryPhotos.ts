import { birthdayContent } from '@/src/content/birthdayContent';
import { Language, LocalizedText } from '@/src/content/translations';

export interface MemoryPhoto {
  id: string;
  src: string;
  caption: LocalizedText | string;
  quote: LocalizedText | string;
  aspectRatio?: number;
  side?: 'left' | 'right';
}

export function resolveMemoryText(
  value: LocalizedText | string,
  language: Language,
): string {
  if (typeof value === 'string') return value;
  return value[language] ?? value.en;
}

export const defaultMemoryPhotos: MemoryPhoto[] = birthdayContent.photos.map((p) => ({
  id: p.id,
  src: p.src,
  caption: p.caption,
  quote: p.quote,
  aspectRatio: p.aspectRatio,
  side: p.side,
}));
