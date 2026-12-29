import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import { apiRequest } from '../api/client.js';

export default function HistoryPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryingId, setRetryingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/submissions');
      setSubmissions(data.submissions || []);
    } catch (err) {
      setError(err.message || 'Failed to load submission history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/api/submissions')
      .then((data) => {
        if (active) {
          setSubmissions(data.submissions || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load submission history.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRetry = async (submissionId) => {
    setRetryingId(submissionId);
    setError('');
    try {
      await apiRequest(`/api/submissions/${submissionId}/retry`, { method: 'POST' });
      await loadHistory();
    } catch (err) {
      setError(err.message || 'Retry failed. Please try again.');
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Submission History</h1>
          <p className="muted-text">
            Review your past 10-passage submissions and generated AI syntheses.
          </p>
        </div>

        <Link to="/dashboard" className="btn btn-primary btn-sm">
          + New Analysis
        </Link>
      </div>

      {error && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadHistory}>
            Reload
          </button>
        </div>
      )}

      {loading ? (
        <div className="card empty-state">
          <div className="spinner" aria-label="Loading history" />
          <p className="muted-text">Loading your submission history...</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="card empty-state" data-testid="history-empty-state">
          <h2>No submissions yet</h2>
          <p className="muted-text">
            Once you submit 10 text passages for AI analysis, your results will appear here.
          </p>
          <Link to="/dashboard" className="btn btn-primary">
            Start Your First Analysis
          </Link>
        </div>
      ) : (
        <div className="history-list" data-testid="history-list">
          {submissions.map((item) => (
            <article key={item.id} className="card history-item">
              <div className="history-item-top">
                <div className="history-badges">
                  <span
                    className={`badge ${
                      item.status === 'completed'
                        ? 'badge-valid'
                        : item.status === 'failed'
                          ? 'badge-over'
                          : 'badge-neutral'
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.analysis && (
                    <span className="badge badge-neutral">
                      {item.analysis.wordCount} / 100 words
                    </span>
                  )}
                  {item.analysis && (
                    <span className="badge badge-neutral">{item.analysis.model}</span>
                  )}
                  {item.followupCount > 0 && (
                    <span className="badge badge-valid">
                      {item.followupCount} {item.followupCount === 1 ? 'follow-up' : 'follow-ups'}
                    </span>
                  )}
                </div>

                <span className="muted-text small-text">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>

              {item.analysis ? (
                <p className="history-preview">{item.analysis.analysisText}</p>
              ) : (
                <p className="text-danger small-text">
                  {item.errorMessage || 'Analysis did not complete.'}
                </p>
              )}

              <div className="history-actions">
                <Link
                  to={`/submissions/${item.id}`}
                  className="btn btn-secondary btn-sm"
                  data-testid={`view-submission-${item.id}`}
                >
                  View Passages &amp; Analysis
                </Link>
                {item.status === 'failed' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleRetry(item.id)}
                    disabled={retryingId === item.id}
                  >
                    {retryingId === item.id ? 'Retrying...' : 'Retry AI Analysis'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Layout>
  );
}
