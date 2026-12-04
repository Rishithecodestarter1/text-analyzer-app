import Groq from 'groq-sdk';
import { GoogleGenAI } from '@google/genai';
import { getEnv } from '../config/env.js';
import { AIServiceError } from '../utils/errors.js';
import {
  MAX_ANALYSIS_WORDS,
  countWords,
  enforceWordLimit,
} from '../utils/wordCount.js';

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

async function defaultProviderCall({ provider, model, apiKey, prompt, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const timeoutPromise = new Promise((_, reject) => {
    controller.signal.addEventListener('abort', () => {
      reject(new AIServiceError(`AI request timed out after ${timeoutMs}ms.`, 504, 'AI_TIMEOUT'));
    });
  });

  try {
    if (provider === 'groq') {
      const client = new Groq({ apiKey, timeout: timeoutMs });
      const completionPromise = client.chat.completions.create(
        {
          model,
          messages: [
            {
              role: 'system',
              content:
                'You are an analytical assistant. Synthesize multiple texts into one concise combined analysis strictly under 95 words.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 240,
        },
        { signal: controller.signal }
      );

      const response = await Promise.race([completionPromise, timeoutPromise]);
      return response?.choices?.[0]?.message?.content?.trim() || '';
    }

    if (provider === 'gemini') {
      const ai = new GoogleGenAI({ apiKey });
      const responsePromise = ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are an analytical assistant. Synthesize multiple texts into one concise combined analysis strictly under 95 words.',
          temperature: 0.3,
          maxOutputTokens: 240,
        },
      });

      const response = await Promise.race([responsePromise, timeoutPromise]);
      return (response?.text || '').trim();
    }

    throw new AIServiceError(`Unsupported AI provider: ${provider}`, 500, 'AI_UNSUPPORTED_PROVIDER');
  } finally {
    clearTimeout(timer);
  }
}

export function createAIService({
  callProvider = defaultProviderCall,
  resolveConfig = resolveAIConfig,
  retryDelayMs = 1200,
} = {}) {
  async function callWithRetry(params) {
    try {
      return await callProvider(params);
    } catch (err) {
      if (isTimeoutError(err)) {
        throw err instanceof AIServiceError
          ? err
          : new AIServiceError('AI provider request timed out. Please retry.', 504, 'AI_TIMEOUT');
      }

      if (isRateLimitError(err)) {
        await sleep(retryDelayMs);
        try {
          return await callProvider(params);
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

      throw new AIServiceError(
        `AI provider request failed: ${err?.message || 'Unknown error'}`,
        502,
        'AI_PROVIDER_ERROR'
      );
    }
  }

  async function analyzeCombinedTexts(texts) {
    const config = resolveConfig();
    const prompt = buildCombinedAnalysisPrompt(texts);

    let rawAnalysis = await callWithRetry({ ...config, prompt });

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
        const condensed = await callWithRetry({
          ...config,
          prompt: buildCondensePrompt(rawAnalysis),
        });
        if (condensed && countWords(condensed) > 0) {
          rawAnalysis = condensed;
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
    };
  }

  return { analyzeCombinedTexts };
}

export const aiService = createAIService();
