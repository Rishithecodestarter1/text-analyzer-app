import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  validateTextsSubmission,
  enforceWordLimit,
  validateFollowUpQuestion,
} from '../src/utils/wordCount.js';

function makeWords(count, prefix = 'word') {
  return Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`).join(' ');
}

test('countWords handles empty, whitespace, multiline, and exact counts', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t  '), 0);
  assert.equal(countWords(null), 0);
  assert.equal(countWords('hello   world\nfrom\tpostgres'), 4);
  assert.equal(countWords(makeWords(149)), 149);
  assert.equal(countWords(makeWords(150)), 150);
  assert.equal(countWords(makeWords(200)), 200);
  assert.equal(countWords(makeWords(250)), 250);
  assert.equal(countWords(makeWords(251)), 251);
});

test('validateTextsSubmission enforces exactly 10 texts and 150-250 words per text', () => {
  assert.equal(validateTextsSubmission(null).valid, false);
  assert.equal(validateTextsSubmission(Array(9).fill(makeWords(200))).valid, false);
  assert.equal(validateTextsSubmission(Array(11).fill(makeWords(200))).valid, false);

  const withEmpty = Array(10).fill(makeWords(200));
  withEmpty[4] = '   ';
  const emptyRes = validateTextsSubmission(withEmpty);
  assert.equal(emptyRes.valid, false);
  assert.equal(emptyRes.errors[0].position, 5);

  const with149 = Array(10).fill(makeWords(200));
  with149[0] = makeWords(149);
  const res149 = validateTextsSubmission(with149);
  assert.equal(res149.valid, false);
  assert.equal(res149.errors[0].wordCount, 149);

  const with251 = Array(10).fill(makeWords(200));
  with251[9] = makeWords(251);
  const res251 = validateTextsSubmission(with251);
  assert.equal(res251.valid, false);
  assert.equal(res251.errors[0].position, 10);
  assert.equal(res251.errors[0].wordCount, 251);

  const boundaryValid = [
    makeWords(150),
    makeWords(250),
    ...Array(8).fill(makeWords(200)),
  ];
  const validRes = validateTextsSubmission(boundaryValid);
  assert.equal(validRes.valid, true);
  assert.equal(validRes.normalizedTexts.length, 10);
});

test('enforceWordLimit preserves <=100 words and caps >100 words cleanly', () => {
  const shortText = makeWords(85);
  assert.equal(enforceWordLimit(shortText, 100), shortText);

  const exact100 = makeWords(100);
  assert.equal(countWords(enforceWordLimit(exact100, 100)), 100);

  const overlong =
    Array.from({ length: 75 }, (_, i) => `alpha${i}`).join(' ') +
    '. ' +
    Array.from({ length: 50 }, (_, i) => `beta${i}`).join(' ') +
    '.';
  const capped = enforceWordLimit(overlong, 100);
  assert.ok(countWords(capped) <= 100, `Expected <= 100 words, got ${countWords(capped)}`);
  assert.ok(capped.endsWith('.'), 'Expected sentence-boundary preservation');
});

test('validateFollowUpQuestion enforces 3-500 character bounds', () => {
  assert.equal(validateFollowUpQuestion(null).valid, false);
  assert.equal(validateFollowUpQuestion('hi').valid, false);
  assert.equal(validateFollowUpQuestion('a'.repeat(501)).valid, false);

  const ok = validateFollowUpQuestion('  Which passages disagree?  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedQuestion, 'Which passages disagree?');
});
