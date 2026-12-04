import { MAX_ANALYSIS_WORDS } from '../utils/wordCount.js';

export default function AnalysisCard({ analysis, createdAt }) {
  if (!analysis) {
    return null;
  }

  return (
    <article className="card analysis-card" data-testid="analysis-result-card">
      <div className="analysis-header">
        <div>
          <span className="eyebrow">Combined AI Synthesis</span>
          <h2>Common Themes, Overall Tone &amp; Key Takeaways</h2>
        </div>
        <div className="analysis-meta-badges">
          <span className="badge badge-valid" data-testid="analysis-word-count">
            {analysis.wordCount} / {MAX_ANALYSIS_WORDS} words
          </span>
          <span className="badge badge-neutral">
            {analysis.provider} • {analysis.model}
          </span>
        </div>
      </div>

      <div className="analysis-body" data-testid="analysis-text">
        {analysis.analysisText}
      </div>

      <div className="analysis-footer">
        <span>Word-limit check: Strictly enforced ≤ {MAX_ANALYSIS_WORDS} words on server</span>
        {createdAt && <span>Generated {new Date(createdAt).toLocaleString()}</span>}
      </div>
    </article>
  );
}
