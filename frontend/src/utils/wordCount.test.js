import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  getWordStatus,
  validateFollowUpQuestion,
} from './wordCount.js';
import { SAMPLE_TEN_TEXTS } from './sampleTexts.js';

test('frontend countWords and getWordStatus match assignment thresholds', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('  one   two\nthree '), 3);

  assert.equal(getWordStatus(0).valid, false);
  assert.equal(getWordStatus(149).valid, false);
  assert.equal(getWordStatus(150).valid, true);
  assert.equal(getWordStatus(200).valid, true);
  assert.equal(getWordStatus(200).label, 'Valid • On Target');
  assert.equal(getWordStatus(250).valid, true);
  assert.equal(getWordStatus(251).valid, false);
});

test('SAMPLE_TEN_TEXTS has exactly 10 passages, each 150-250 words', () => {
  assert.equal(SAMPLE_TEN_TEXTS.length, 10);
  SAMPLE_TEN_TEXTS.forEach((text, idx) => {
    const wc = countWords(text);
    assert.ok(
      wc >= 150 && wc <= 250,
      `Sample passage ${idx + 1} has ${wc} words (expected 150-250)`
    );
  });
});

test('frontend validateFollowUpQuestion matches backend character constraints', () => {
  assert.equal(validateFollowUpQuestion('').valid, false);
  assert.equal(validateFollowUpQuestion('no').valid, false);
  assert.equal(validateFollowUpQuestion('x'.repeat(501)).valid, false);

  const ok = validateFollowUpQuestion(' Compare Passage 1 and Passage 5 ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedQuestion, 'Compare Passage 1 and Passage 5');
});
