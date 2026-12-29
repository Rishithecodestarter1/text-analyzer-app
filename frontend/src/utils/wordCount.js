export const REQUIRED_TEXT_COUNT = 10;
export const MIN_WORDS_PER_TEXT = 150;
export const MAX_WORDS_PER_TEXT = 250;
export const TARGET_WORDS_PER_TEXT = 200;
export const MAX_ANALYSIS_WORDS = 100;
export const MIN_FOLLOWUP_QUESTION_LENGTH = 3;
export const MAX_FOLLOWUP_QUESTION_LENGTH = 500;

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
 * Canonical word counter matching backend/src/utils/wordCount.js exactly.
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

export function getWordStatus(wordCount) {
  if (wordCount === 0) {
    return {
      state: 'empty',
      valid: false,
      label: 'Empty',
      message: `Enter ${MIN_WORDS_PER_TEXT}–${MAX_WORDS_PER_TEXT} words (target ~${TARGET_WORDS_PER_TEXT}).`,
    };
  }
  if (wordCount < MIN_WORDS_PER_TEXT) {
    const remaining = MIN_WORDS_PER_TEXT - wordCount;
    return {
      state: 'under',
      valid: false,
      label: `${remaining} short`,
      message: `Add at least ${remaining} more ${remaining === 1 ? 'word' : 'words'} (minimum ${MIN_WORDS_PER_TEXT}).`,
    };
  }
  if (wordCount > MAX_WORDS_PER_TEXT) {
    const excess = wordCount - MAX_WORDS_PER_TEXT;
    return {
      state: 'over',
      valid: false,
      label: `${excess} over`,
      message: `Remove ${excess} ${excess === 1 ? 'word' : 'words'} (maximum ${MAX_WORDS_PER_TEXT}).`,
    };
  }

  const nearTarget = Math.abs(wordCount - TARGET_WORDS_PER_TEXT) <= 20;
  return {
    state: 'valid',
    valid: true,
    label: nearTarget ? 'Valid • On Target' : 'Valid',
    message: `Within ${MIN_WORDS_PER_TEXT}–${MAX_WORDS_PER_TEXT} word requirement.`,
  };
}
