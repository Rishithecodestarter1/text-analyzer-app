import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import AnalysisCard from '../components/AnalysisCard.jsx';
import FollowUpPanel from '../components/FollowUpPanel.jsx';
import { apiRequest } from '../api/client.js';

export default function SubmissionDetailPage() {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/submissions/${id}`)
      .then((data) => {
        if (active) {
          setSubmission(data.submission);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load this submission.');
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
  }, [id]);

  const handleRetry = async () => {
    setRetrying(true);
    setError('');
    try {
      const data = await apiRequest(`/api/submissions/${id}/retry`, { method: 'POST' });
      setSubmission(data.submission);
    } catch (err) {
      setError(err.message || 'Retry failed.');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <Link to="/history" className="back-link">
            ← Back to History
          </Link>
          <h1>Submission Details</h1>
          {submission && (
            <p className="muted-text">
              Submitted {new Date(submission.createdAt).toLocaleString()} • Status:{' '}
              <strong>{submission.status}</strong>
            </p>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card empty-state">
          <div className="spinner" aria-label="Loading submission" />
          <p className="muted-text">Loading submission details...</p>
        </div>
      ) : submission ? (
        <div className="stack-lg">
          {submission.analysis ? (
            <>
              <AnalysisCard analysis={submission.analysis} createdAt={submission.createdAt} />
              <FollowUpPanel submission={submission} onSubmissionUpdate={setSubmission} />
            </>
          ) : (
            <div className="card alert alert-error alert-with-action">
              <span>
                {submission.errorMessage || 'AI analysis has not completed for this submission.'}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleRetry}
                disabled={retrying}
              >
                {retrying ? 'Retrying...' : 'Retry AI Analysis'}
              </button>
            </div>
          )}

          <section className="stack-md">
            <h2>Submitted Passages ({submission.texts?.length || 0})</h2>
            <div className="texts-grid">
              {(submission.texts || []).map((t) => (
                <article key={t.id} className="card text-card">
                  <div className="text-card-header">
                    <span className="text-card-title">Passage {t.position}</span>
                    <span className="word-count-pill">{t.wordCount} words</span>
                  </div>
                  <p className="passage-readonly">{t.content}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </Layout>
  );
}
