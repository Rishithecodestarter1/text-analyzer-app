import Groq from 'groq-sdk';
import { GoogleGenAI } from '@google/genai';
import { getEnv } from '../config/env.js';
import { AIServiceError, ValidationError } from '../utils/errors.js';
import {
  MAX_ANALYSIS_WORDS,
  countWords,
  enforceWordLimit,
  validateFollowUpQuestion,
} from '../utils/wordCount.js';

const ANALYSIS_SYSTEM_INSTRUCTION =
  'You are an analytical assistant. Synthesize multiple texts into one concise combined analysis strictly under 95 words.';

const FOLLOWUP_SYSTEM_INSTRUCTION =
  'You are an analytical assistant helping a user explore 10 submitted text passages and their combined synthesis. Answer the follow-up question accurately, citing specific passage numbers (for example, Passage 3) where helpful. Keep answers clear, grounded in the provided texts, and concise (under 200 words unless asked for more detail).';

function isConfiguredKey(value) {
  return Boolean(
    value &&
      value.trim() &&
      !value.includes('your_groq_api_key') &&
      !value.includes('your_gemini_api_key')
  );
}

export function resolveAIConfig(env = getEnv()) {
  const hasGroq = isConfiguredKey(env.groqApiKey);
  const hasGemini = isConfiguredKey(env.geminiApiKey);

  if (env.aiProvider === 'gemini' && hasGemini) {
    return { provider: 'gemini', model: env.geminiModel, apiKey: env.geminiApiKey, timeoutMs: env.aiTimeoutMs };
  }
  if (env.aiProvider === 'groq' && hasGroq) {
    return { provider: 'groq', model: env.groqModel, apiKey: env.groqApiKey, timeoutMs: env.aiTimeoutMs };
  }
  if (hasGroq) {
    return { provider: 'groq', model: env.groqModel, apiKey: env.groqApiKey, timeoutMs: env.aiTimeoutMs };
  }
  if (hasGemini) {
    return { provider: 'gemini', model: env.geminiModel, apiKey: env.geminiApiKey, timeoutMs: env.aiTimeoutMs };
  }

  throw new AIServiceError(
    'No valid AI provider API key is configured. Set GROQ_API_KEY or GEMINI_API_KEY in backend/.env.',
    503,
    'AI_NOT_CONFIGURED'
  );
}

export function resolveGeminiConfig(env = getEnv()) {
  if (!isConfiguredKey(env.geminiApiKey)) {
    throw new AIServiceError(
      'Gemini API key is not configured. Set GEMINI_API_KEY in backend/.env to use Gemini Follow-Up Q&A.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  return {
    provider: 'gemini',
    model: env.geminiModel,
    apiKey: env.geminiApiKey,
    timeoutMs: env.aiTimeoutMs,
  };
}

/**
 * Gemini 3.5 Flash-Lite, 3.6 Flash, 3.1 Flash-Lite, and 3 Flash Preview support `minimal` thinking;
 * Gemini 3.8 Flash and Gemini 4 models require at least `low`.
 */
export function resolveGeminiThinkingLevel(model, preferred = 'minimal') {
  const minimalModels = new Set([
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
  ]);
  if (preferred === 'minimal' && !minimalModels.has(model)) {
    return 'low';
  }
  return preferred;
}

export function buildCombinedAnalysisPrompt(texts) {
  const formattedPassages = texts
    .map((text, index) => `--- Passage ${index + 1} ---\n${text}`)
    .join('\n\n');

  return [
    'Analyze all 10 passages together and produce ONE combined synthesis.',
    'You MUST cover all three elements:',
    '1. Common Themes',
    '2. Overall Tone',
    '3. Key Takeaways',
    '',
    'CRITICAL LENGTH CONSTRAINT:',
    '- Your entire response MUST be 75 to 90 words total and MUST NEVER exceed 100 words.',
    '- Write concisely using short labeled sections ("Common Themes:", "Overall Tone:", "Key Takeaways:") with no intro or outro filler.',
    '',
    formattedPassages,
  ].join('\n');
}

export function buildFollowUpSeedPrompt({
  texts,
  analysisText,
  priorFollowUps = [],
  question,
}) {
  const formattedPassages = texts
    .map((text, index) => `--- Passage ${index + 1} ---\n${text}`)
    .join('\n\n');

  const sections = [
    'Here are the 10 submitted passages and their combined synthesis for context.',
    '',
    formattedPassages,
    '',
    `--- Combined Synthesis ---\n${analysisText}`,
  ];

  if (Array.isArray(priorFollowUps) && priorFollowUps.length > 0) {
    const historyLines = priorFollowUps
      .map((item, idx) => `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${item.answer}`)
      .join('\n\n');
    sections.push('', `--- Previous Follow-Up Q&A ---\n${historyLines}`);
  }

  sections.push('', `--- Current Follow-Up Question ---\n${question}`);
  return sections.join('\n');
}

function buildCondensePrompt(overlengthText) {
  return [
    'Rewrite the following analysis so it is STRICTLY 85 words or fewer (never more than 95 words).',
    'Preserve the three elements: Common Themes, Overall Tone, and Key Takeaways.',
    'Output only the condensed analysis text with no preamble.',
    '',
    overlengthText,
  ].join('\n');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimitError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.status === 429 ||
    err?.statusCode === 429 ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted') ||
    msg.includes('too many requests')
  );
}

function isTimeoutError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.name === 'AbortError' ||
    err?.code === 'AI_TIMEOUT' ||
    msg.includes('timed out') ||
    msg.includes('timeout')
  );
}

function isExpiredInteractionError(err) {
  const status = err?.status || err?.statusCode;
  const msg = (err?.message || '').toLowerCase();
  const isClientError = status === 400 || status === 404 || status === 502;
  return (
    isClientError &&
    (msg.includes('previous_interaction_id') ||
      msg.includes('interaction') && (msg.includes('not found') || msg.includes('expired') || msg.includes('invalid')))
  );
}

function normalizeProviderResponse(raw) {
  if (typeof raw === 'string') {
    return { text: raw.trim(), interactionId: null };
  }
  if (raw && typeof raw === 'object') {
    return {
      text: (raw.text || '').trim(),
      interactionId: raw.interactionId || raw.id || null,
    };
  }
  return { text: '', interactionId: null };
}

async function runWithTimeout(timeoutMs, operation) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const timeoutPromise = new Promise((_, reject) => {
    controller.signal.addEventListener('abort', () => {
      reject(new AIServiceError(`AI request timed out after ${timeoutMs}ms.`, 504, 'AI_TIMEOUT'));
    });
  });

  try {
    return await Promise.race([operation(controller.signal), timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

async function defaultProviderCall({ provider, model, apiKey, prompt, timeoutMs }) {
  if (provider === 'groq') {
    const client = new Groq({ apiKey, timeout: timeoutMs });
    const response = await runWithTimeout(timeoutMs, (signal) =>
      client.chat.completions.create(
        {
          model,
          messages: [
            { role: 'system', content: ANALYSIS_SYSTEM_INSTRUCTION },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 240,
        },
        { signal }
      )
    );
    return {
      text: response?.choices?.[0]?.message?.content?.trim() || '',
      interactionId: null,
    };
  }

  if (provider === 'gemini') {
    return defaultGeminiInteractionCall({
      model,
      apiKey,
      input: prompt,
      systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
      thinkingLevel: 'minimal',
      timeoutMs,
    });
  }

  throw new AIServiceError(`Unsupported AI provider: ${provider}`, 500, 'AI_UNSUPPORTED_PROVIDER');
}

async function defaultGeminiInteractionCall({
  model,
  apiKey,
  input,
  systemInstruction = FOLLOWUP_SYSTEM_INSTRUCTION,
  previousInteractionId = null,
  thinkingLevel = 'low',
  timeoutMs,
}) {
  const ai = new GoogleGenAI({ apiKey });
  const payload = {
    model,
    input,
    system_instruction: systemInstruction,
    store: true,
    generation_config: {
      thinking_level: resolveGeminiThinkingLevel(model, thinkingLevel),
    },
  };

  if (previousInteractionId) {
    payload.previous_interaction_id = previousInteractionId;
  }

  const interaction = await runWithTimeout(timeoutMs, (signal) =>
    ai.interactions.create(payload, { timeout_ms: timeoutMs, signal })
  );

  return {
    text: (interaction?.output_text || '').trim(),
    interactionId: interaction?.id || null,
  };
}

export function createAIService({
  callProvider = defaultProviderCall,
  resolveConfig = resolveAIConfig,
  callGeminiInteraction = defaultGeminiInteractionCall,
  resolveGeminiOnlyConfig = resolveGeminiConfig,
  retryDelayMs = 1200,
} = {}) {
  async function callWithRetry(fn, params) {
    try {
      return await fn(params);
    } catch (err) {
      if (isTimeoutError(err)) {
        throw err instanceof AIServiceError
          ? err
          : new AIServiceError('AI provider request timed out. Please retry.', 504, 'AI_TIMEOUT');
      }

      if (isRateLimitError(err)) {
        await sleep(retryDelayMs);
        try {
          return await fn(params);
        } catch (retryErr) {
          if (isRateLimitError(retryErr)) {
            throw new AIServiceError(
              'AI provider rate limit exceeded. Please wait a moment and retry.',
              429,
              'AI_RATE_LIMIT'
            );
          }
          throw retryErr;
        }
      }

      if (err instanceof AIServiceError) {
        throw err;
      }

      const wrapped = new AIServiceError(
        `AI provider request failed: ${err?.message || 'Unknown error'}`,
        502,
        'AI_PROVIDER_ERROR'
      );
      wrapped.cause = err;
      throw wrapped;
    }
  }

  async function analyzeCombinedTexts(texts) {
    const config = resolveConfig();
    const prompt = buildCombinedAnalysisPrompt(texts);

    const initial = normalizeProviderResponse(
      await callWithRetry(callProvider, { ...config, prompt })
    );
    let rawAnalysis = initial.text;
    let interactionId = initial.interactionId;

    if (!rawAnalysis || countWords(rawAnalysis) === 0) {
      throw new AIServiceError(
        'AI provider returned an empty response. Please try again.',
        502,
        'AI_EMPTY_RESPONSE'
      );
    }

    // If the model exceeded 100 words, ask it once to condense while keeping themes/tone/takeaways
    if (countWords(rawAnalysis) > MAX_ANALYSIS_WORDS) {
      try {
        const condensed = normalizeProviderResponse(
          await callWithRetry(callProvider, {
            ...config,
            prompt: buildCondensePrompt(rawAnalysis),
          })
        );
        if (condensed.text && countWords(condensed.text) > 0) {
          rawAnalysis = condensed.text;
          if (condensed.interactionId) {
            interactionId = condensed.interactionId;
          }
        }
      } catch {
        // Fall through to deterministic programmatic enforcement below
      }
    }

    const finalAnalysis = enforceWordLimit(rawAnalysis, MAX_ANALYSIS_WORDS);
    const wordCount = countWords(finalAnalysis);

    if (wordCount === 0 || wordCount > MAX_ANALYSIS_WORDS) {
      throw new AIServiceError(
        'Failed to produce a valid analysis within the 100-word limit.',
        502,
        'AI_INVALID_OUTPUT'
      );
    }

    return {
      analysisText: finalAnalysis,
      wordCount,
      provider: config.provider,
      model: config.model,
      interactionId,
    };
  }

  async function askFollowUp({
    texts,
    analysisText,
    question,
    previousInteractionId = null,
    priorFollowUps = [],
  }) {
    const validation = validateFollowUpQuestion(question);
    if (!validation.valid) {
      throw new ValidationError(validation.message);
    }

    const config = resolveGeminiOnlyConfig();
    const normalizedQuestion = validation.normalizedQuestion;
    const invokeInteraction = (input, chainId = null) =>
      callWithRetry(callGeminiInteraction, {
        model: config.model,
        apiKey: config.apiKey,
        input,
        systemInstruction: FOLLOWUP_SYSTEM_INSTRUCTION,
        previousInteractionId: chainId,
        thinkingLevel: 'low',
        timeoutMs: config.timeoutMs,
      });

    let result;
    let reseeded = false;

    if (previousInteractionId) {
      try {
        result = normalizeProviderResponse(
          await invokeInteraction(normalizedQuestion, previousInteractionId)
        );
      } catch (err) {
        // Free-tier Interactions expire after 1 day; seamlessly re-seed from Postgres if needed
        if (!isExpiredInteractionError(err) && !isExpiredInteractionError(err?.cause)) {
          throw err;
        }
        reseeded = true;
        result = normalizeProviderResponse(
          await invokeInteraction(
            buildFollowUpSeedPrompt({
              texts,
              analysisText,
              priorFollowUps,
              question: normalizedQuestion,
            })
          )
        );
      }
    } else {
      result = normalizeProviderResponse(
        await invokeInteraction(
          buildFollowUpSeedPrompt({
            texts,
            analysisText,
            priorFollowUps,
            question: normalizedQuestion,
          })
        )
      );
    }

    if (!result.text || countWords(result.text) === 0) {
      throw new AIServiceError(
        'Gemini returned an empty follow-up response. Please try again.',
        502,
        'AI_EMPTY_RESPONSE'
      );
    }

    return {
      answer: result.text,
      model: config.model,
      interactionId: result.interactionId,
      reseeded,
    };
  }

  return { analyzeCombinedTexts, askFollowUp };
}

export const aiService = createAIService();
