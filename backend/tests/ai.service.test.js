import test from 'node:test';
import assert from 'node:assert/strict';
import { createAIService } from '../src/services/ai.service.js';
import { countWords } from '../src/utils/wordCount.js';

const mockConfig = () => ({
  provider: 'groq',
  model: 'openai/gpt-oss-120b',
  apiKey: 'test-key',
  timeoutMs: 5000,
});

function makeWords(count, word = 'insight') {
  return Array.from({ length: count }, (_, i) => `${word}${i + 1}`).join(' ');
}

const sampleTexts = Array.from({ length: 10 }, (_, i) => makeWords(180, `text${i + 1}`));

test('AI service returns valid <=100-word analysis on success', async () => {
  const service = createAIService({
    resolveConfig: mockConfig,
    callProvider: async () =>
      'Common Themes: Collaboration and steady iteration drive durable engineering outcomes. Overall Tone: Constructive and pragmatic. Key Takeaways: Modularity, validation, and testing reduce risk.',
  });

  const result = await service.analyzeCombinedTexts(sampleTexts);
  assert.equal(result.provider, 'groq');
  assert.equal(result.model, 'openai/gpt-oss-120b');
  assert.ok(result.wordCount > 0 && result.wordCount <= 100);
});

test('AI service requests condensation when initial response exceeds 100 words', async () => {
  let calls = 0;
  const service = createAIService({
    resolveConfig: mockConfig,
    callProvider: async () => {
      calls += 1;
      if (calls === 1) {
        return makeWords(140, 'verbose');
      }
      return makeWords(78, 'concise');
    },
  });

  const result = await service.analyzeCombinedTexts(sampleTexts);
  assert.equal(calls, 2);
  assert.equal(result.wordCount, 78);
});

test('AI service deterministically truncates if condensed response still exceeds 100 words', async () => {
  const service = createAIService({
    resolveConfig: mockConfig,
    callProvider: async () => makeWords(155, 'longword'),
  });

  const result = await service.analyzeCombinedTexts(sampleTexts);
  assert.ok(result.wordCount <= 100);
  assert.equal(countWords(result.analysisText), result.wordCount);
});

test('AI service throws 502 on empty response', async () => {
  const service = createAIService({
    resolveConfig: mockConfig,
    callProvider: async () => '   ',
  });

  await assert.rejects(
    () => service.analyzeCombinedTexts(sampleTexts),
    (err) => err.statusCode === 502 && err.code === 'AI_EMPTY_RESPONSE'
  );
});

test('AI service throws 504 on timeout', async () => {
  const service = createAIService({
    resolveConfig: mockConfig,
    callProvider: async () => {
      const err = new Error('Request timed out');
      err.name = 'AbortError';
      throw err;
    },
  });

  await assert.rejects(
    () => service.analyzeCombinedTexts(sampleTexts),
    (err) => err.statusCode === 504 && err.code === 'AI_TIMEOUT'
  );
});

test('AI service retries once on 429 rate limit and succeeds if second call succeeds', async () => {
  let calls = 0;
  const service = createAIService({
    resolveConfig: mockConfig,
    retryDelayMs: 5,
    callProvider: async () => {
      calls += 1;
      if (calls === 1) {
        const err = new Error('Rate limit exceeded');
        err.status = 429;
        throw err;
      }
      return 'Common Themes: Resilience. Overall Tone: Focused. Key Takeaways: Retries handle transient spikes.';
    },
  });

  const result = await service.analyzeCombinedTexts(sampleTexts);
  assert.equal(calls, 2);
  assert.ok(result.wordCount <= 100);
});

test('AI service throws 429 when rate limit persists after retry', async () => {
  const service = createAIService({
    resolveConfig: mockConfig,
    retryDelayMs: 5,
    callProvider: async () => {
      const err = new Error('Too many requests');
      err.status = 429;
      throw err;
    },
  });

  await assert.rejects(
    () => service.analyzeCombinedTexts(sampleTexts),
    (err) => err.statusCode === 429 && err.code === 'AI_RATE_LIMIT'
  );
});
