import {
  MAX_WORDS_PER_TEXT,
  MIN_WORDS_PER_TEXT,
  countWords,
  getWordStatus,
} from '../utils/wordCount.js';

export default function TextBoxCard({
  index,
  value,
  onChange,
  showValidation,
  serverError,
  disabled,
}) {
  const position = index + 1;
  const wordCount = countWords(value);
  const status = getWordStatus(wordCount);
  const progressPct = Math.min(100, Math.round((wordCount / MAX_WORDS_PER_TEXT) * 100));

  const showErrorState = (showValidation || wordCount > 0 || Boolean(serverError)) && !status.valid;
  const cardStateClass = status.valid
    ? 'text-card-valid'
    : showErrorState
      ? 'text-card-invalid'
      : '';

  return (
    <section
      id={`passage-card-${position}`}
      className={`card text-card ${cardStateClass}`}
      aria-labelledby={`passage-label-${position}`}
    >
      <div className="text-card-header">
        <label id={`passage-label-${position}`} htmlFor={`passage-input-${position}`} className="text-card-title">
          Passage {position}
        </label>

        <div className="text-card-badges">
          <span className={`badge badge-${status.state}`}>{status.label}</span>
          <span className="word-count-pill" data-testid={`word-count-${position}`}>
            {wordCount} / {MAX_WORDS_PER_TEXT} words
          </span>
        </div>
      </div>

      <textarea
        id={`passage-input-${position}`}
        data-testid={`passage-input-${position}`}
        className="textarea"
        rows={6}
        value={value}
        onChange={(e) => onChange(index, e.target.value)}
        disabled={disabled}
        placeholder={`Enter passage ${position} (${MIN_WORDS_PER_TEXT}–${MAX_WORDS_PER_TEXT} words, aim for ~200 words)...`}
      />

      <div className="progress-track" aria-hidden="true">
        <div
          className={`progress-fill progress-${status.state}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="text-card-footer">
        <span
          className={`helper-text ${
            status.valid ? 'text-success' : showErrorState ? 'text-danger' : 'muted-text'
          }`}
          data-testid={`passage-status-${position}`}
        >
          {serverError || status.message}
        </span>
        <span className="target-hint">Target: ~200 words</span>
      </div>
    </section>
  );
}
