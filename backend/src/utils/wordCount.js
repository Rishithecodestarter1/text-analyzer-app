export const REQUIRED_TEXT_COUNT = 10;
export const MIN_WORDS_PER_TEXT = 150;
export const MAX_WORDS_PER_TEXT = 250;
export const TARGET_WORDS_PER_TEXT = 200;
export const MAX_ANALYSIS_WORDS = 100;
export const MIN_FOLLOWUP_QUESTION_LENGTH = 3;
export const MAX_FOLLOWUP_QUESTION_LENGTH = 500;

/**
 * Canonical validation helper for Gemini follow-up questions.
 */
export function validateFollowUpQuestion(question) {
  if (typeof question !== 'string') {
    return {
      valid: false,
      message: 'Question must be a non-empty text string.',
      normalizedQuestion: '',
    };
  }

  const normalizedQuestion = question.trim();
  if (normalizedQuestion.length < MIN_FOLLOWUP_QUESTION_LENGTH) {
    return {
      valid: false,
      message: `Please enter at least ${MIN_FOLLOWUP_QUESTION_LENGTH} characters for your follow-up question.`,
      normalizedQuestion,
    };
  }

  if (normalizedQuestion.length > MAX_FOLLOWUP_QUESTION_LENGTH) {
    return {
      valid: false,
      message: `Follow-up questions cannot exceed ${MAX_FOLLOWUP_QUESTION_LENGTH} characters.`,
      normalizedQuestion,
    };
  }

  return {
    valid: true,
    message: null,
    normalizedQuestion,
  };
}

/**
 * Canonical word-counting function shared identically between frontend and backend.
 * Splits on any sequence of whitespace characters and ignores empty segments.
 */
export function countWords(text) {
  if (typeof text !== 'string') {
    return 0;
  }
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

/**
 * Validates that `texts` is an array of exactly 10 strings, each containing 150-250 words.
 * Returns `{ valid, errors, normalizedTexts }`.
 */
export function validateTextsSubmission(texts) {
  if (!Array.isArray(texts)) {
    return {
      valid: false,
      message: 'The "texts" field must be an array of exactly 10 text entries.',
      errors: [],
      normalizedTexts: [],
    };
  }

  if (texts.length !== REQUIRED_TEXT_COUNT) {
    return {
      valid: false,
      message: `Exactly ${REQUIRED_TEXT_COUNT} texts are required (received ${texts.length}).`,
      errors: [],
      normalizedTexts: [],
    };
  }

  const errors = [];
  const normalizedTexts = [];

  for (let i = 0; i < texts.length; i += 1) {
    const position = i + 1;
    const raw = texts[i];

    if (typeof raw !== 'string') {
      errors.push({
        position,
        wordCount: 0,
        message: `Text ${position} must be a string.`,
      });
      continue;
    }

    const content = raw.trim();
    const wordCount = countWords(content);

    if (wordCount === 0) {
      errors.push({
        position,
        wordCount,
        message: `Text ${position} cannot be empty (must be ${MIN_WORDS_PER_TEXT}–${MAX_WORDS_PER_TEXT} words).`,
      });
    } else if (wordCount < MIN_WORDS_PER_TEXT) {
      errors.push({
        position,
        wordCount,
        message: `Text ${position} has ${wordCount} words, which is below the minimum of ${MIN_WORDS_PER_TEXT} words.`,
      });
    } else if (wordCount > MAX_WORDS_PER_TEXT) {
      errors.push({
        position,
        wordCount,
        message: `Text ${position} has ${wordCount} words, exceeding the maximum of ${MAX_WORDS_PER_TEXT} words.`,
      });
    }

    normalizedTexts.push({ position, content, wordCount });
  }

  return {
    valid: errors.length === 0,
    message:
      errors.length === 0
        ? null
        : `Validation failed for ${errors.length} text ${errors.length === 1 ? 'box' : 'boxes'}. Each of the 10 texts must contain ${MIN_WORDS_PER_TEXT}–${MAX_WORDS_PER_TEXT} words.`,
    errors,
    normalizedTexts,
  };
}

/**
 * Programmatically enforces a strict maximum word limit while preserving formatting
 * and attempting to break cleanly on a sentence boundary when possible.
 */
export function enforceWordLimit(text, maxWords = MAX_ANALYSIS_WORDS) {
  if (typeof text !== 'string') {
    return '';
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return '';
  }

  if (countWords(trimmed) <= maxWords) {
    return trimmed;
  }

  // Match alternating whitespace and non-whitespace tokens to preserve line breaks
  const tokens = trimmed.match(/\S+|\s+/g) || [];
  let wordSeen = 0;
  let cutIndex = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!/^\s+$/.test(token)) {
      wordSeen += 1;
      if (wordSeen === maxWords) {
        cutIndex = i + 1;
        break;
      }
    }
  }

  let sliced = tokens.slice(0, cutIndex).join('').trim();

  // Prefer ending on a sentence boundary if it keeps at least 60% of the budget
  const lastSentenceEnd = Math.max(
    sliced.lastIndexOf('.'),
    sliced.lastIndexOf('!'),
    sliced.lastIndexOf('?')
  );

  if (lastSentenceEnd > 0) {
    const candidate = sliced.slice(0, lastSentenceEnd + 1).trim();
    if (countWords(candidate) >= Math.floor(maxWords * 0.6)) {
      sliced = candidate;
    }
  }

  // Defensive final guarantee
  if (countWords(sliced) > maxWords) {
    sliced = sliced.split(/\s+/).slice(0, maxWords).join(' ');
  }

  return sliced;
}
