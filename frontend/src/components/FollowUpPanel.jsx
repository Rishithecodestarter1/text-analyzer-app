import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import {
  MAX_FOLLOWUP_QUESTION_LENGTH,
  validateFollowUpQuestion,
} from '../utils/wordCount.js';

const STARTER_PROMPTS = [
  'Which passages diverge most in tone?',
  'List 3 actionable takeaways with passage numbers.',
  'What shared assumptions appear across the texts?',
];

export default function FollowUpPanel({ submission, onSubmissionUpdate }) {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');

  if (!submission || submission.status !== 'completed' || !submission.analysis) {
    return null;
  }

  const followups = submission.followups || [];

  const submitQuestion = async (rawQuestion) => {
    const validation = validateFollowUpQuestion(rawQuestion);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setAsking(true);
    setError('');
    try {
      const data = await apiRequest(`/api/submissions/${submission.id}/followups`, {
        method: 'POST',
        body: { question: validation.normalizedQuestion },
      });
      if (data?.submission && onSubmissionUpdate) {
        onSubmissionUpdate(data.submission);
      }
      setQuestion('');
    } catch (err) {
      setError(err.message || 'Could not generate a Gemini follow-up answer. Please try again.');
    } finally {
      setAsking(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitQuestion(question);
  };

  return (
    <section
      className="card followup-panel"
      aria-labelledby="followup-heading"
      data-testid="followup-panel"
    >
      <div className="followup-header">
        <div>
          <span className="eyebrow">Gemini Interactions API</span>
          <h3 id="followup-heading">Ask Follow-Up Questions About These 10 Passages</h3>
        </div>
        <div className="analysis-meta-badges">
          {submission.geminiInteractionId && (
            <span className="badge badge-valid" data-testid="gemini-context-badge">
              Stateful Context Active
            </span>
          )}
          <span className="badge badge-neutral">
            {followups.length} {followups.length === 1 ? 'turn' : 'turns'}
          </span>
        </div>
      </div>

      <p className="muted-text small-text">
        Drill deeper into specific passages, compare viewpoints, or extract action items using
        multi-turn Gemini conversation state.
      </p>

      <div className="followup-chips" aria-label="Suggested follow-up prompts">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="btn btn-secondary btn-sm followup-chip"
            onClick={() => submitQuestion(prompt)}
            disabled={asking}
          >
            {prompt}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {followups.length === 0 ? (
        <div className="followup-empty" data-testid="followup-empty-state">
          No follow-up questions yet. Click a suggestion above or ask your own question below.
        </div>
      ) : (
        <div className="followup-thread" data-testid="followup-list">
          {followups.map((item) => (
            <article key={item.id} className="followup-turn" data-testid="followup-item">
              <div className="followup-question">
                <span className="followup-role">You</span>
                <p>{item.question}</p>
              </div>
              <div className="followup-answer">
                <div className="followup-answer-meta">
                  <span className="followup-role followup-role-ai">Gemini</span>
                  <span className="badge badge-neutral">{item.model}</span>
                  {item.createdAt && (
                    <span className="muted-text small-text">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="followup-answer-body">{item.answer}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="followup-form" noValidate>
        <div className="field">
          <div className="followup-label-row">
            <label htmlFor={`followup-input-${submission.id}`}>Your Follow-Up Question</label>
            <span className="muted-text small-text">
              {question.trim().length} / {MAX_FOLLOWUP_QUESTION_LENGTH} chars
            </span>
          </div>
          <textarea
            id={`followup-input-${submission.id}`}
            data-testid="followup-input"
            className="textarea followup-textarea"
            rows={2}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (error) setError('');
            }}
            disabled={asking}
            placeholder="e.g., How does Passage 4 contrast with Passage 9?"
          />
        </div>

        <div className="followup-form-actions">
          {asking ? (
            <span className="loading-inline small-text">
              <span className="spinner spinner-sm" aria-hidden="true" />
              Asking Gemini via Interactions API...
            </span>
          ) : (
            <span className="muted-text small-text">
              Follow-ups are saved with your submission in PostgreSQL.
            </span>
          )}
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={asking}
            data-testid="followup-submit-btn"
          >
            {asking ? 'Asking Gemini...' : 'Ask Gemini'}
          </button>
        </div>
      </form>
    </section>
  );
}
