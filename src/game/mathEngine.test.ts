import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSolvedEquation,
  generateDrawingChallenges,
  getNextEscalation,
  type ChallengeStage,
  type NumberRangeMode,
  type Operator,
  type TableSelection,
} from './mathEngine';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function evaluateChallengeTokens(tokens: string[], candidate: number): [number, number] {
  const resolved = tokens.map((tok) => (tok === '?' ? String(candidate) : tok));
  const eqIdx = resolved.indexOf('=');
  if (eqIdx === resolved.length - 1) {
    const lhs = resolved.slice(0, eqIdx);
    let acc = Number(lhs[0]);
    for (let i = 1; i < lhs.length; i += 2) {
      const op = lhs[i];
      const val = Number(lhs[i + 1]);
      if (op === '+') acc += val;
      else if (op === '−') acc -= val;
      else if (op === '×') acc *= val;
    }
    return [acc, acc];
  }
  const lhs = resolved.slice(0, eqIdx);
  const rhs = Number(resolved[eqIdx + 1]);
  let acc = Number(lhs[0]);
  for (let i = 1; i < lhs.length; i += 2) {
    const op = lhs[i];
    const val = Number(lhs[i + 1]);
    if (op === '+') acc += val;
    else if (op === '−') acc -= val;
    else if (op === '×') acc *= val;
  }
  return [acc, rhs];
}

test('getNextEscalation advances levels 1 -> 2 -> 3 -> 4 on the same table then signals completion', () => {
  const s1 = getNextEscalation(3, 1);
  assert.equal(s1.nextTable, 3);
  assert.equal(s1.nextStage, 2);
  assert.equal(s1.isTableCompleted, false);

  const s2 = getNextEscalation(3, 2);
  assert.equal(s2.nextTable, 3);
  assert.equal(s2.nextStage, 3);
  assert.equal(s2.isTableCompleted, false);

  const s3 = getNextEscalation(3, 3);
  assert.equal(s3.nextTable, 3);
  assert.equal(s3.nextStage, 4);
  assert.equal(s3.isTableCompleted, false);

  const s4 = getNextEscalation(3, 4);
  assert.equal(s4.nextStage, 1);
  assert.equal(s4.isTableCompleted, true);

  const mix4 = getNextEscalation('mix', 4);
  assert.equal(mix4.isTableCompleted, true);
});

test('generateDrawingChallenges produces 10 unique answers and valid equations across all modes', () => {
  const operators: Operator[] = ['+', '-', '×'];
  const tables: TableSelection[] = [1, 5, 10, 'mix'];
  const ranges: NumberRangeMode[] = ['under100', 'over100'];
  const stages: ChallengeStage[] = [1, 2, 3, 4];
  const zoneIds = ['z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'z7', 'z8', 'z9', 'z10'];
  const rng = mulberry32(123);

  for (const op of operators) {
    for (const table of tables) {
      for (const range of ranges) {
        for (const stage of stages) {
          const map = generateDrawingChallenges(zoneIds, op, table, range, stage, 't', rng);
          const answers = zoneIds.map((id) => map[id].answer);
          assert.equal(new Set(answers).size, 10, `Expected 10 unique answers for ${op}/${table}/${range}/${stage}`);

          for (const id of zoneIds) {
            const ch = map[id];
            assert.ok(ch.answer > 0, `Non-positive answer in ${ch.id}`);
            const [lhs, rhs] = evaluateChallengeTokens(ch.tokens, ch.answer);
            assert.equal(lhs, rhs, `Equation mismatch: ${ch.equationText} with answer ${ch.answer}`);
          }
        }
      }
    }
  }
});

test('Stage 1 covers all 10 calculations 1..10 for a chosen table', () => {
  const zoneIds = ['z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'z7', 'z8', 'z9', 'z10'];
  const rng = mulberry32(42);
  const mulMap = generateDrawingChallenges(zoneIds, '×', 3, 'under100', 1, 'm3', rng);
  const mulAnswers = zoneIds.map((id) => mulMap[id].answer).sort((a, b) => a - b);
  assert.deepEqual(mulAnswers, [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]);

  const mul10Map = generateDrawingChallenges(zoneIds, '×', 10, 'under100', 1, 'm10', rng);
  const mul10Answers = zoneIds.map((id) => mul10Map[id].answer).sort((a, b) => a - b);
  assert.deepEqual(mul10Answers, [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
});

test('formatSolvedEquation replaces ? for stages 3 and 4 and appends answer for stages 1 and 2', () => {
  assert.equal(
    formatSolvedEquation({
      id: 's1',
      operator: '+',
      rangeMode: 'under100',
      stage: 1,
      tokens: ['3', '+', '5', '='],
      equationText: '3 + 5 =',
      promptLabel: '',
      answer: 8,
    }),
    '3 + 5 = 8'
  );

  assert.equal(
    formatSolvedEquation({
      id: 's2',
      operator: '-',
      rangeMode: 'under100',
      stage: 2,
      tokens: ['12', '−', '4', '−', '2', '='],
      equationText: '12 − 4 − 2 =',
      promptLabel: '',
      answer: 6,
    }),
    '12 − 4 − 2 = 6'
  );

  assert.equal(
    formatSolvedEquation({
      id: 's3',
      operator: '×',
      rangeMode: 'under100',
      stage: 3,
      tokens: ['4', '×', '?', '=', '28'],
      equationText: '4 × ? = 28',
      promptLabel: '',
      answer: 7,
    }),
    '4 × 7 = 28'
  );

  assert.equal(
    formatSolvedEquation({
      id: 's4',
      operator: '-',
      rangeMode: 'under100',
      stage: 4,
      tokens: ['14', '−', '10', '−', '?', '=', '2'],
      equationText: '14 − 10 − ? = 2',
      promptLabel: '',
      answer: 2,
    }),
    '14 − 10 − 2 = 2'
  );
});
