-- Add Gemini Interactions API follow-up Q&A persistence

ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS gemini_interaction_id VARCHAR(255);

CREATE TABLE IF NOT EXISTS submission_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  question TEXT NOT NULL CHECK (char_length(trim(question)) BETWEEN 3 AND 500),
  answer TEXT NOT NULL CHECK (char_length(trim(answer)) >= 1),
  model VARCHAR(120) NOT NULL,
  interaction_id VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submission_followups_submission_created
  ON submission_followups (submission_id, created_at ASC);
