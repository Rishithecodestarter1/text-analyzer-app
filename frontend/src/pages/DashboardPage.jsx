import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import TextBoxCard from '../components/TextBoxCard.jsx';
import AnalysisCard from '../components/AnalysisCard.jsx';
import FollowUpPanel from '../components/FollowUpPanel.jsx';
import { apiRequest } from '../api/client.js';
import {
  REQUIRED_TEXT_COUNT,
  countWords,
  getWordStatus,
} from '../utils/wordCount.js';
import { SAMPLE_TEN_TEXTS } from '../utils/sampleTexts.js';

const createEmptyTexts = () => Array(REQUIRED_TEXT_COUNT).fill('');

export default function DashboardPage() {
  const [texts, setTexts] = useState(createEmptyTexts);
  const [showValidation, setShowValidation] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [errorBanner, setErrorBanner] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [resultSubmission, setResultSubmission] = useState(null);
  const [failedSubmissionId, setFailedSubmissionId] = useState(null);
  const resultSectionRef = useRef(null);

  const stats = useMemo(() => {
    const statuses = texts.map((text) => {
      const words = countWords(text);
      return { words, ...getWordStatus(words) };
    });
    const validCount = statuses.filter((s) => s.valid).length;
    const totalWords = statuses.reduce((sum, s) => sum + s.words, 0);
    return {
      validCount,
      totalWords,
      allValid: validCount === REQUIRED_TEXT_COUNT,
      statuses,
    };
  }, [texts]);

  const handleTextChange = (index, value) => {
    setTexts((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    setServerErrors((prev) => {
      if (!prev[index + 1]) return prev;
      const copy = { ...prev };
      delete copy[index + 1];
      return copy;
    });
  };

  const handleFillSamples = () => {
    setTexts([...SAMPLE_TEN_TEXTS]);
    setShowValidation(false);
    setServerErrors({});
    setErrorBanner('');
    setSuccessMessage('');
  };

  const handleClearAll = () => {
    setTexts(createEmptyTexts());
    setShowValidation(false);
    setServerErrors({});
    setErrorBanner('');
    setSuccessMessage('');
    setResultSubmission(null);
    setFailedSubmissionId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowValidation(true);
    setErrorBanner('');
    setSuccessMessage('');
    setServerErrors({});
    setFailedSubmissionId(null);

    if (!stats.allValid) {
      const firstInvalidIdx = stats.statuses.findIndex((s) => !s.valid);
      setErrorBanner(
        `Please ensure all 10 passages contain 150–250 words (${stats.validCount} of 10 valid so far).`
      );
      if (firstInvalidIdx >= 0) {
        document
          .getElementById(`passage-card-${firstInvalidIdx + 1}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/submissions', {
        method: 'POST',
        body: { texts },
      });
      setResultSubmission(data.submission);
      setSuccessMessage('Analysis generated, verified under 100 words, and saved to your history.');
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    } catch (err) {
      if (Array.isArray(err.details) && err.details.length > 0) {
        const mapped = {};
        for (const item of err.details) {
          if (item.position) {
            mapped[item.position] = item.message;
          }
        }
        setServerErrors(mapped);
      }
      if (err.submissionId) {
        setFailedSubmissionId(err.submissionId);
      }
      setErrorBanner(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryFailed = async () => {
    if (!failedSubmissionId) return;
    setRetrying(true);
    setErrorBanner('');
    try {
      const data = await apiRequest(`/api/submissions/${failedSubmissionId}/retry`, {
        method: 'POST',
      });
      setResultSubmission(data.submission);
      setFailedSubmissionId(null);
      setSuccessMessage('Retry succeeded! Analysis generated and saved to your history.');
    } catch (err) {
      setErrorBanner(err.message || 'Retry failed. Please try again shortly.');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>10-Passage AI Text Analyzer</h1>
          <p className="muted-text">
            Enter 10 passages of 150–250 words each (aim for ~200 words). The AI will synthesize
            common themes, overall tone, and key takeaways in 100 words or fewer.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleFillSamples}
            disabled={submitting || retrying}
          >
            Load Sample Texts
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleClearAll}
            disabled={submitting || retrying}
          >
            Clear All
          </button>
        </div>
      </div>

      <section className="card summary-bar" aria-label="Submission readiness">
        <div className="summary-metrics">
          <div>
            <span className="summary-label">Passages Valid</span>
            <strong className="summary-value" data-testid="valid-count-summary">
              {stats.validCount} / {REQUIRED_TEXT_COUNT}
            </strong>
          </div>
          <div>
            <span className="summary-label">Total Words</span>
            <strong className="summary-value">{stats.totalWords.toLocaleString()}</strong>
          </div>
        </div>

        <div className="jump-pills" aria-label="Quick jump to passage">
          {stats.statuses.map((st, idx) => (
            <a
              key={idx}
              href={`#passage-card-${idx + 1}`}
              className={`jump-pill jump-pill-${st.state}`}
              title={`Passage ${idx + 1}: ${st.words} words (${st.label})`}
            >
              {idx + 1}
            </a>
          ))}
        </div>
      </section>

      {errorBanner && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{errorBanner}</span>
          {failedSubmissionId && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRetryFailed}
              disabled={retrying}
            >
              {retrying ? 'Retrying...' : 'Retry AI Analysis'}
            </button>
          )}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success alert-with-action" role="status">
          <span>{successMessage}</span>
          {resultSubmission && (
            <Link to={`/submissions/${resultSubmission.id}`} className="btn btn-secondary btn-sm">
              View Full Record
            </Link>
          )}
        </div>
      )}

      {resultSubmission?.analysis && (
        <div ref={resultSectionRef} className="result-section stack-md">
          <AnalysisCard
            analysis={resultSubmission.analysis}
            createdAt={resultSubmission.createdAt}
          />
          <FollowUpPanel
            submission={resultSubmission}
            onSubmissionUpdate={setResultSubmission}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="texts-grid">
          {texts.map((value, index) => (
            <TextBoxCard
              key={index}
              index={index}
              value={value}
              onChange={handleTextChange}
              showValidation={showValidation}
              serverError={serverErrors[index + 1]}
              disabled={submitting || retrying}
            />
          ))}
        </div>

        <div className="submit-bar card">
          <div className="submit-info">
            {submitting ? (
              <span className="loading-inline">
                <span className="spinner spinner-sm" aria-hidden="true" />
                Sending all 10 passages to the AI model and enforcing the ≤100-word limit...
              </span>
            ) : (
              <span className="muted-text">
                {stats.allValid
                  ? 'All 10 passages meet the 150–250 word requirement. Ready to analyze!'
                  : `Complete all 10 passages (${REQUIRED_TEXT_COUNT - stats.validCount} remaining) to submit.`}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || retrying}
            data-testid="submit-analysis-btn"
          >
            {submitting ? 'Analyzing...' : 'Analyze All 10 Texts'}
          </button>
        </div>
      </form>
    </Layout>
  );
}
