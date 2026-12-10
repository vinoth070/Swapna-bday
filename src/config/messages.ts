import { TranslationKey } from '@/src/content/translations';

export interface OpeningLine {
  id: string;
  key: TranslationKey;
  accent?: boolean;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}

export const OPENING_LINES: OpeningLine[] = [
  {
    id: 'open-1',
    key: 'openLine1',
    start: -0.01,
    peakStart: 0.0,
    peakEnd: 0.024,
    end: 0.034,
  },
  {
    id: 'open-2',
    key: 'openLine2',
    start: 0.03,
    peakStart: 0.04,
    peakEnd: 0.06,
    end: 0.07,
  },
  {
    id: 'open-3',
    key: 'openLine3',
    start: 0.066,
    peakStart: 0.076,
    peakEnd: 0.095,
    end: 0.105,
  },
  {
    id: 'open-4',
    key: 'openLine4',
    accent: true,
    start: 0.101,
    peakStart: 0.112,
    peakEnd: 0.138,
    end: 0.155,
  },
];

export interface CandleConfig {
  id: string;
  angle: number;
  radius: number;
  start: number;
  end: number;
}

export const CAKE_CANDLES: CandleConfig[] = [
  { id: 'candle-1', angle: 0 * (Math.PI / 4), radius: 1.05, start: 0.0, end: 0.12 },
  { id: 'candle-2', angle: 1 * (Math.PI / 4), radius: 1.05, start: 0.12, end: 0.24 },
  { id: 'candle-3', angle: 2 * (Math.PI / 4), radius: 1.05, start: 0.24, end: 0.36 },
  { id: 'candle-4', angle: 3 * (Math.PI / 4), radius: 1.05, start: 0.36, end: 0.48 },
  { id: 'candle-5', angle: 4 * (Math.PI / 4), radius: 1.05, start: 0.48, end: 0.6 },
  { id: 'candle-6', angle: 5 * (Math.PI / 4), radius: 1.05, start: 0.6, end: 0.72 },
  { id: 'candle-7', angle: 6 * (Math.PI / 4), radius: 1.05, start: 0.72, end: 0.84 },
  { id: 'candle-8', angle: 7 * (Math.PI / 4), radius: 1.05, start: 0.84, end: 1.0 },
];
