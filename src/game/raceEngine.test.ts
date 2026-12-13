import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatElapsedMs,
  generateRaceQueue,
  getRaceRecordKey,
  normalizeSelectedTables,
} from './raceEngine';
import type { Operator } from './mathEngine';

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

test('normalizeSelectedTables deduplicates, sorts, and falls back to [1]', () => {
  assert.deepEqual(normalizeSelectedTables([7, 2, 7, 10, 0, 12]), [2, 7, 10]);
  assert.deepEqual(normalizeSelectedTables([]), [1]);
  assert.equal(getRaceRecordKey('×', [5, 2]), '×:2,5');
});

test('generateRaceQueue builds 10 questions per selected table with answers strictly in 1..100', () => {
  const ops: Operator[] = ['+', '-', '×'];
  const rng = mulberry32(99);

  for (const op of ops) {
    const single = generateRaceQueue(op, [4], rng);
    assert.equal(single.length, 10);

    const multi = generateRaceQueue(op, [2, 5, 9], rng);
    assert.equal(multi.length, 30);

    const allTen = generateRaceQueue(op, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
    assert.equal(allTen.length, 100);

    for (const q of allTen) {
      assert.ok(q.answer >= 1 && q.answer <= 100, `Out of 1..100 range: ${q.promptText} -> ${q.answer}`);
    }
  }
});

test('formatElapsedMs renders mm:ss.d accurately', () => {
  assert.equal(formatElapsedMs(0), '00:00.0');
  assert.equal(formatElapsedMs(4350), '00:04.3');
  assert.equal(formatElapsedMs(75920), '01:15.9');
});
