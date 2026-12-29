import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAIService,
  resolveGeminiThinkingLevel,
} from '../src/services/ai.service.js';
import { countWords } from '../src/utils/wordCount.js';

const mockConfig = () => ({
  provider: 'groq',
  model: 'openai/gpt-oss-120b',
  apiKey: 'test-key',
  timeoutMs: 5000,
});

const mockGeminiConfig = () => ({
  provider: 'gemini',
  model: 'gemini-3.5-flash-lite',
  apiKey: 'gemini-test-key',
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

test('resolveGeminiThinkingLevel maps minimal to low for Gemini 3.8 and Gemini 4 models', () => {
  assert.equal(resolveGeminiThinkingLevel('gemini-3.5-flash-lite', 'minimal'), 'minimal');
  assert.equal(resolveGeminiThinkingLevel('gemini-3.6-flash', 'minimal'), 'minimal');
  assert.equal(resolveGeminiThinkingLevel('gemini-3.8-flash', 'minimal'), 'low');
  assert.equal(resolveGeminiThinkingLevel('gemini-4-hydrogen', 'minimal'), 'low');
  assert.equal(resolveGeminiThinkingLevel('gemini-4-neon', 'minimal'), 'low');
  assert.equal(resolveGeminiThinkingLevel('gemini-3.5-flash-lite', 'low'), 'low');
});

test('AI service preserves interactionId from Gemini analysis output', async () => {
  const service = createAIService({
    resolveConfig: mockGeminiConfig,
    callProvider: async () => ({
      text: 'Common Themes: Shared delivery goals. Overall Tone: Pragmatic. Key Takeaways: Ship verified code.',
      interactionId: 'int_init_1',
    }),
  });

  const result = await service.analyzeCombinedTexts(sampleTexts);
  assert.equal(result.provider, 'gemini');
  assert.equal(result.interactionId, 'int_init_1');
});

test('askFollowUp seeds new Gemini interaction when no previousInteractionId exists', async () => {
  let capturedParams = null;
  const service = createAIService({
    resolveGeminiOnlyConfig: mockGeminiConfig,
    callGeminiInteraction: async (params) => {
      capturedParams = params;
      return {
        text: 'Passage 2 and Passage 8 highlight iterative delivery.',
        interactionId: 'int_turn_1',
      };
    },
  });

  const res = await service.askFollowUp({
    texts: sampleTexts,
    analysisText: 'Common Themes: Iteration. Overall Tone: Clear. Key Takeaways: Verify.',
    question: 'Which passages focus on iteration?',
    previousInteractionId: null,
  });

  assert.equal(res.interactionId, 'int_turn_1');
  assert.equal(res.model, 'gemini-3.5-flash-lite');
  assert.equal(res.reseeded, false);
  assert.equal(capturedParams.previousInteractionId, null);
  assert.ok(capturedParams.input.includes('--- Passage 1 ---'));
  assert.ok(capturedParams.input.includes('Which passages focus on iteration?'));
});

test('askFollowUp chains previousInteractionId and re-seeds cleanly if expired', async () => {
  const calls = [];
  const service = createAIService({
    resolveGeminiOnlyConfig: mockGeminiConfig,
    callGeminiInteraction: async (params) => {
      calls.push(params);
      if (calls.length === 1) {
        return { text: 'Turn 1 answer.', interactionId: 'int_chain_1' };
      }
      if (calls.length === 2) {
        const err = new Error('previous_interaction_id not found or expired');
        err.status = 404;
        throw err;
      }
      return { text: 'Recovered answer from Postgres seed.', interactionId: 'int_chain_2' };
    },
  });

  const turn1 = await service.askFollowUp({
    texts: sampleTexts,
    analysisText: 'Summary text',
    question: 'First follow-up?',
    previousInteractionId: 'int_existing_0',
  });
  assert.equal(turn1.reseeded, false);
  assert.equal(calls[0].previousInteractionId, 'int_existing_0');
  assert.equal(calls[0].input, 'First follow-up?');

  const turn2 = await service.askFollowUp({
    texts: sampleTexts,
    analysisText: 'Summary text',
    question: 'Second follow-up after expiry?',
    previousInteractionId: 'int_expired_0',
    priorFollowUps: [{ question: 'First follow-up?', answer: 'Turn 1 answer.' }],
  });
  assert.equal(turn2.reseeded, true);
  assert.equal(turn2.interactionId, 'int_chain_2');
  assert.equal(calls[1].previousInteractionId, 'int_expired_0');
  assert.equal(calls[2].previousInteractionId, null);
  assert.ok(calls[2].input.includes('First follow-up?'));
});

test('askFollowUp validates question length and throws 503 when Gemini key missing', async () => {
  const service = createAIService({
    resolveGeminiOnlyConfig: () => {
      const err = new Error('Missing Gemini key');
      err.statusCode = 503;
      err.code = 'AI_NOT_CONFIGURED';
      throw err;
    },
  });

  await assert.rejects(
    () =>
      service.askFollowUp({
        texts: sampleTexts,
        analysisText: 'Summary',
        question: 'hi',
      }),
    (err) => err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
  );

  await assert.rejects(
    () =>
      service.askFollowUp({
        texts: sampleTexts,
        analysisText: 'Summary',
        question: 'Which passages differ in tone?',
      }),
    (err) => err.statusCode === 503
  );
});
