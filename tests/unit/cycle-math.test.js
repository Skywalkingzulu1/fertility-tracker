import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleLengths, averageCycleLength, lastCycleLength,
  estimateOvulation, fertileWindow, cycleDayAndPhase, isIrregular,
} from '../../src/lib/cycle-math.ts';

const starts = ['2024-01-01', '2024-01-29', '2024-02-26', '2024-03-25'];

test('cycleLengths returns intervals between consecutive starts', (t) => {
  assert.deepEqual(cycleLengths(starts), [28, 28, 28]);
});

test('cycleLengths empty with fewer than 2 starts', (t) => {
  assert.deepEqual(cycleLengths(['2024-01-01']), []);
  assert.deepEqual(cycleLengths([]), []);
});

test('averageCycleLength computes mean interval', (t) => {
  assert.equal(averageCycleLength(starts), 28);
  assert.equal(averageCycleLength(['2024-01-01']), null);
});

test('lastCycleLength returns most recent interval', (t) => {
  assert.equal(lastCycleLength(starts), 28);
});

test('estimateOvulation uses cycle length minus luteal phase', (t) => {
  assert.equal(estimateOvulation('2024-01-01', 28, 14), '2024-01-15');
  assert.equal(estimateOvulation('2024-01-01', 30, 14), '2024-01-17');
  assert.equal(estimateOvulation('not-a-date'), null);
});

test('fertileWindow spans 5 days before ovulation through ovulation day', (t) => {
  const fw = fertileWindow('2024-01-01', 28, 14);
  assert.deepEqual(fw, { start: '2024-01-10', end: '2024-01-15', peak: '2024-01-15' });
  assert.equal(fertileWindow('not-a-date'), null);
});

test('cycleDayAndPhase computes cycle day and phase', (t) => {
  const d = cycleDayAndPhase('2024-01-05', '2024-01-01', 28);
  assert.equal(d.cycleDay, 5);
  assert.equal(d.phase, 'menstruation');
  const f = cycleDayAndPhase('2024-01-14', '2024-01-01', 28);
  assert.equal(f.fertile, true);
  assert.equal(cycleDayAndPhase('bad', '2024-01-01').cycleDay, null);
});

test('isIrregular detects high variance', (t) => {
  assert.equal(isIrregular(['2024-01-01', '2024-01-29', '2024-02-26']), false);
  assert.equal(isIrregular(['2024-01-01', '2024-01-15', '2024-02-24']), true);
  assert.equal(isIrregular(['2024-01-01']), false);
});
