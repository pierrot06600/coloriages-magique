import type {
  ChallengeStage,
  NumberRangeMode,
  Operator,
  TableSelection,
} from './mathEngine';

export interface PlacedSticker {
  instanceId: string;
  stickerId: string;
  x: number;
  y: number;
}

export interface PlayerProgress {
  unlockedStickers: string[];
  completedDrawings: string[];
  totalSolved: number;
  bestStreak: number;
  muted: boolean;
  rangeMode: NumberRangeMode;
  operator: Operator;
  table: TableSelection;
  stage: ChallengeStage;
  placedStickers: PlacedSticker[];
  raceOperator: Operator;
  raceTables: number[];
  raceBestTimes: Record<string, number>;
}

const STORAGE_KEY = 'pinceau-magique-save-v2';

export const DEFAULT_PROGRESS: PlayerProgress = {
  unlockedStickers: ['sticker-star-welcome'],
  completedDrawings: [],
  totalSolved: 0,
  bestStreak: 0,
  muted: false,
  rangeMode: 'under100',
  operator: '×',
  table: 1,
  stage: 1,
  placedStickers: [],
  raceOperator: '×',
  raceTables: [2],
  raceBestTimes: {},
};

export function loadProgress(): PlayerProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_PROGRESS;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? parsed.unlockedStickers
        : DEFAULT_PROGRESS.unlockedStickers,
      completedDrawings: Array.isArray(parsed.completedDrawings)
        ? parsed.completedDrawings
        : DEFAULT_PROGRESS.completedDrawings,
      placedStickers: Array.isArray(parsed.placedStickers)
        ? parsed.placedStickers
        : DEFAULT_PROGRESS.placedStickers,
      raceTables:
        Array.isArray(parsed.raceTables) && parsed.raceTables.length > 0
          ? parsed.raceTables
          : DEFAULT_PROGRESS.raceTables,
      raceBestTimes:
        parsed.raceBestTimes && typeof parsed.raceBestTimes === 'object'
          ? parsed.raceBestTimes
          : DEFAULT_PROGRESS.raceBestTimes,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private mode errors safely
  }
}
