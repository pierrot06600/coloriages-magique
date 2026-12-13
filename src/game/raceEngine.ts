import type { Operator } from './mathEngine';

export interface RaceQuestion {
  id: string;
  table: number;
  operand: number;
  operator: Operator;
  promptText: string;
  answer: number;
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Normalizes selected tables to sorted unique integers between 1 and 10.
 * Guarantees at least table 1 if empty.
 */
export function normalizeSelectedTables(tables: number[]): number[] {
  const unique = Array.from(
    new Set(tables.filter((t) => Number.isInteger(t) && t >= 1 && t <= 10))
  ).sort((a, b) => a - b);
  return unique.length > 0 ? unique : [1];
}

export function getRaceRecordKey(operator: Operator, tables: number[]): string {
  const normalized = normalizeSelectedTables(tables);
  return `${operator}:${normalized.join(',')}`;
}

/**
 * Generates all 10 calculations (1..10) for each selected table, shuffled,
 * with every answer guaranteed to fall within the 1..100 grid.
 */
export function generateRaceQueue(
  operator: Operator,
  tables: number[],
  rng: () => number = Math.random
): RaceQuestion[] {
  const normalized = normalizeSelectedTables(tables);
  const questions: RaceQuestion[] = [];

  for (const t of normalized) {
    for (let slot = 1; slot <= 10; slot++) {
      let promptText = '';
      let answer = 0;

      if (operator === '+') {
        answer = t + slot;
        promptText = `${t} + ${slot} = ?`;
      } else if (operator === '-') {
        const minuend = t + slot;
        answer = slot;
        promptText = `${minuend} − ${t} = ?`;
      } else {
        answer = t * slot;
        promptText = `${t} × ${slot} = ?`;
      }

      questions.push({
        id: `${operator}-${t}-${slot}`,
        table: t,
        operand: slot,
        operator,
        promptText,
        answer,
      });
    }
  }

  return shuffleArray(questions, rng);
}

/**
 * Formats elapsed milliseconds as mm:ss.d (e.g. 00:14.3).
 */
export function formatElapsedMs(ms: number): string {
  const safeMs = Math.max(0, Math.round(ms));
  const totalTenths = Math.floor(safeMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}
