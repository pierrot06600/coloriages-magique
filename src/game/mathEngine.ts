export type Operator = '+' | '-' | '×';

export type NumberRangeMode = 'under100' | 'over100';

export type ChallengeStage = 1 | 2 | 3 | 4;

export type StagePreference = 'auto' | ChallengeStage;

export type TableSelection = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 'mix';

export interface MathChallenge {
  id: string;
  operator: Operator;
  rangeMode: NumberRangeMode;
  stage: ChallengeStage;
  /** Tokens to display visually on the calculation button, e.g. ['1', '×', '8', '='] */
  tokens: string[];
  /** Human-readable equation string without answer */
  equationText: string;
  /** Short French instruction matching the stage */
  promptLabel: string;
  /** Correct numeric answer (displayed on the matching drawing zone) */
  answer: number;
}

/**
 * Formats a solved equation by replacing '?' when present (stages 3 & 4),
 * or appending the answer after '=' (stages 1 & 2).
 */
export function formatSolvedEquation(challenge: MathChallenge): string {
  if (challenge.tokens.includes('?')) {
    return challenge.tokens
      .map((tok) => (tok === '?' ? String(challenge.answer) : tok))
      .join(' ');
  }
  return `${challenge.equationText} ${challenge.answer}`;
}

export const TABLE_OPTIONS: Array<{ id: TableSelection; label: string }> = [
  { id: 1, label: '1' },
  { id: 2, label: '2' },
  { id: 3, label: '3' },
  { id: 4, label: '4' },
  { id: 5, label: '5' },
  { id: 6, label: '6' },
  { id: 7, label: '7' },
  { id: 8, label: '8' },
  { id: 9, label: '9' },
  { id: 10, label: '10' },
  { id: 'mix', label: 'Mix' },
];

export const STAGE_LABELS: Record<ChallengeStage, { short: string; title: string; pattern: string }> = {
  1: { short: 'Étape 1', title: 'Calcul simple', pattern: 'a ○ b =' },
  2: { short: 'Étape 2', title: 'Calcul triple', pattern: 'a ○ b ○ c =' },
  3: { short: 'Étape 3', title: 'Nombre manquant', pattern: 'a ○ ? = c' },
  4: { short: 'Étape 4', title: 'Défi triple à trou', pattern: 'a ○ b ○ ? = d' },
};

function randInt(min: number, max: number, rng: () => number = Math.random): number {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (hi <= lo) return lo;
  return Math.floor(rng() * (hi - lo + 1)) + lo;
}

function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Computes the next difficulty step when finishing a drawing for the current table:
 * progresses Niv. 1 -> Niv. 2 -> Niv. 3 -> Niv. 4, then signals returning to selection.
 */
export function getNextEscalation(
  currentTable: TableSelection,
  currentStage: ChallengeStage
): {
  nextTable: TableSelection;
  nextStage: ChallengeStage;
  isTableCompleted: boolean;
  description: string;
} {
  if (currentStage < 4) {
    const nextStage = (currentStage + 1) as ChallengeStage;
    return {
      nextTable: currentTable,
      nextStage,
      isTableCompleted: false,
      description: `Niveau ${nextStage}/4 · ${STAGE_LABELS[nextStage].title} (${STAGE_LABELS[nextStage].pattern})`,
    };
  }

  return {
    nextTable: currentTable,
    nextStage: 1,
    isTableCompleted: true,
    description: 'Bravo ! Les 4 niveaux sont terminés !',
  };
}

function getBaseTableValue(table: TableSelection, rng: () => number): number {
  if (table !== 'mix') {
    return table;
  }
  return randInt(1, 10, rng);
}

function buildSingleChallenge(
  operator: Operator,
  table: TableSelection,
  rangeMode: NumberRangeMode,
  stage: ChallengeStage,
  slotNumber: number, // 1..10 distinct seed helper
  idSuffix: string,
  rng: () => number
): MathChallenge {
  const base = getBaseTableValue(table, rng);
  let tokens: string[] = [];
  let answer = 0;
  let promptLabel = '';

  if (operator === '+') {
    const extraOver = rangeMode === 'over100' ? 100 + randInt(2, 35, rng) : 0;
    if (stage === 1) {
      const a = base + extraOver;
      const b = slotNumber;
      answer = a + b;
      tokens = [String(a), '+', String(b), '='];
      promptLabel = 'Trouve le résultat sur le dessin';
    } else if (stage === 2) {
      const a = base + extraOver;
      const b = randInt(1, Math.max(3, Math.min(8, base + 3)), rng);
      const c = slotNumber;
      answer = a + b + c;
      tokens = [String(a), '+', String(b), '+', String(c), '='];
      promptLabel = 'Additionne les 3 nombres';
    } else if (stage === 3) {
      const a = base + extraOver;
      const missing = slotNumber;
      const sum = a + missing;
      answer = missing;
      tokens = [String(a), '+', '?', '=', String(sum)];
      promptLabel = 'Trouve le nombre manquant';
    } else {
      const a = base + extraOver;
      const b = randInt(2, Math.max(4, Math.min(9, base + 4)), rng);
      const missing = slotNumber;
      const sum = a + b + missing;
      answer = missing;
      tokens = [String(a), '+', String(b), '+', '?', '=', String(sum)];
      promptLabel = 'Trouve le 3e nombre manquant';
    }
  } else if (operator === '-') {
    const overOffset = rangeMode === 'over100' ? 105 : 0;
    if (stage === 1) {
      const b = base;
      const diff = slotNumber + overOffset;
      const a = b + diff;
      answer = diff;
      tokens = [String(a), '−', String(b), '='];
      promptLabel = 'Trouve la différence sur le dessin';
    } else if (stage === 2) {
      const b = base;
      const c = randInt(1, 5, rng);
      const diff = slotNumber + overOffset;
      const a = b + c + diff;
      answer = diff;
      tokens = [String(a), '−', String(b), '−', String(c), '='];
      promptLabel = 'Soustrais étape par étape';
    } else if (stage === 3) {
      const missing = slotNumber;
      const c = base + overOffset;
      const a = c + missing;
      answer = missing;
      tokens = [String(a), '−', '?', '=', String(c)];
      promptLabel = 'Trouve le nombre retiré';
    } else {
      const b = base;
      const missing = slotNumber;
      const d = randInt(2, 8, rng) + overOffset;
      const a = b + missing + d;
      answer = missing;
      tokens = [String(a), '−', String(b), '−', '?', '=', String(d)];
      promptLabel = 'Trouve le dernier nombre retiré';
    }
  } else {
    // Multiplication (×)
    if (stage === 1) {
      if (rangeMode === 'over100') {
        const factorA = base < 10 ? base + 10 : base + randInt(2, 8, rng);
        const factorB = slotNumber + 4; // guarantees product >= 100
        answer = factorA * factorB;
        tokens = [String(factorA), '×', String(factorB), '='];
      } else {
        // Complete table 1..10: e.g. 1 × 1 = .. 1 × 10 =
        const factorA = base;
        const factorB = slotNumber;
        answer = factorA * factorB;
        tokens = [String(factorA), '×', String(factorB), '='];
      }
      promptLabel = 'Trouve le résultat sur le dessin';
    } else if (stage === 2) {
      if (rangeMode === 'over100') {
        const a = Math.max(2, Math.min(6, base));
        const b = randInt(4, 6, rng);
        const c = slotNumber + 4;
        answer = a * b * c;
        tokens = [String(a), '×', String(b), '×', String(c), '='];
      } else {
        const a = Math.max(1, Math.min(3, base));
        const b = 2;
        const c = slotNumber;
        answer = a * b * c;
        tokens = [String(a), '×', String(b), '×', String(c), '='];
      }
      promptLabel = 'Multiplie les 3 nombres';
    } else if (stage === 3) {
      const a = rangeMode === 'over100' ? Math.max(10, base + 8) : base;
      const missing = rangeMode === 'over100' ? slotNumber + 5 : slotNumber;
      const product = a * missing;
      answer = missing;
      tokens = [String(a), '×', '?', '=', String(product)];
      promptLabel = 'Trouve le nombre manquant';
    } else {
      const a = Math.max(1, Math.min(4, base));
      const b = rangeMode === 'over100' ? 10 : 2;
      const missing = rangeMode === 'over100' ? slotNumber + 2 : slotNumber;
      const product = a * b * missing;
      answer = missing;
      tokens = [String(a), '×', String(b), '×', '?', '=', String(product)];
      promptLabel = 'Trouve le 3e facteur manquant';
    }
  }

  return {
    id: `${operator}-${table}-${rangeMode}-${stage}-${idSuffix}`,
    operator,
    rangeMode,
    stage,
    tokens,
    equationText: tokens.join(' '),
    promptLabel,
    answer,
  };
}

/**
 * Generates 10 calculations (slots 1..10) per drawing, guaranteeing every zone
 * carries a UNIQUE answer so clicking a number on the drawing is unambiguous.
 */
export function generateDrawingChallenges(
  zoneIds: string[],
  operator: Operator,
  table: TableSelection,
  rangeMode: NumberRangeMode,
  stage: ChallengeStage,
  seedSuffix = '0',
  rng: () => number = Math.random
): Record<string, MathChallenge> {
  const slots = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
  const usedAnswers = new Set<number>();
  const result: Record<string, MathChallenge> = {};

  zoneIds.forEach((zoneId, idx) => {
    let slotCandidate = slots[idx % slots.length];
    let challenge = buildSingleChallenge(
      operator,
      table,
      rangeMode,
      stage,
      slotCandidate,
      `${seedSuffix}-${zoneId}`,
      rng
    );

    let guard = 0;
    while (usedAnswers.has(challenge.answer) && guard < 30) {
      guard++;
      slotCandidate = slotCandidate + 1;
      challenge = buildSingleChallenge(
        operator,
        table,
        rangeMode,
        stage,
        slotCandidate,
        `${seedSuffix}-${zoneId}-${guard}`,
        rng
      );
    }

    usedAnswers.add(challenge.answer);
    result[zoneId] = challenge;
  });

  return result;
}
