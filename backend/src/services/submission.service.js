import { getPool } from '../db/pool.js';
import { aiService as defaultAIService } from './ai.service.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../utils/errors.js';
import {
  validateFollowUpQuestion,
  validateTextsSubmission,
} from '../utils/wordCount.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatFollowUp(row) {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    model: row.model,
    interactionId: row.interaction_id || null,
    createdAt: row.created_at,
  };
}

function formatSubmissionSummary(row) {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    errorMessage: row.error_message || null,
    geminiInteractionId: row.gemini_interaction_id || null,
    followupCount: Number(row.followup_count || 0),
    createdAt: row.created_at,
    analysis: row.analysis_id
      ? {
          id: row.analysis_id,
          analysisText: row.analysis_text,
          wordCount: row.analysis_word_count,
          provider: row.provider,
          model: row.model,
          createdAt: row.analysis_created_at,
        }
      : null,
  };
}

export async function createSubmission(
  { userId, texts },
  { pool = getPool(), aiService = defaultAIService } = {}
) {
  const validation = validateTextsSubmission(texts);
  if (!validation.valid) {
    throw new ValidationError(validation.message, validation.errors);
  }

  const client = await pool.connect();
  let submissionRow;

  // Step 1: Atomically persist submission + all 10 validated texts so texts are preserved on AI failure
  try {
    await client.query('BEGIN');
    const subRes = await client.query(
      `INSERT INTO submissions (user_id, status)
       VALUES ($1, 'processing')
       RETURNING id, user_id, status, error_message, created_at`,
      [userId]
    );
    submissionRow = subRes.rows[0];

    for (const item of validation.normalizedTexts) {
      await client.query(
        `INSERT INTO submission_texts (submission_id, position, content, word_count)
         VALUES ($1, $2, $3, $4)`,
        [submissionRow.id, item.position, item.content, item.wordCount]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  // Step 2: Call real AI service & enforce <=100 word limit
  return runAnalysisForSubmission(submissionRow.id, validation.normalizedTexts, {
    pool,
    aiService,
  });
}

async function runAnalysisForSubmission(
  submissionId,
  normalizedTexts,
  { pool = getPool(), aiService = defaultAIService } = {}
) {
  try {
    const aiResult = await aiService.analyzeCombinedTexts(
      normalizedTexts.map((t) => t.content)
    );

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO analyses (submission_id, analysis_text, word_count, provider, model)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          submissionId,
          aiResult.analysisText,
          aiResult.wordCount,
          aiResult.provider,
          aiResult.model,
        ]
      );

      await client.query(
        `UPDATE submissions
         SET status = 'completed',
             error_message = NULL,
             gemini_interaction_id = COALESCE($2, gemini_interaction_id)
         WHERE id = $1`,
        [submissionId, aiResult.interactionId || null]
      );
      await client.query('COMMIT');
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }

    return getSubmissionById({ submissionId, userId: null, skipOwnerCheck: true }, pool);
  } catch (aiErr) {
    await pool.query(
      `UPDATE submissions
       SET status = 'failed', error_message = $2
       WHERE id = $1`,
      [submissionId, aiErr.message || 'AI analysis failed']
    );
    aiErr.submissionId = submissionId;
    throw aiErr;
  }
}

export async function listUserSubmissions(userId, pool = getPool()) {
  const result = await pool.query(
    `SELECT
       s.id,
       s.user_id,
       s.status,
       s.error_message,
       s.gemini_interaction_id,
       s.created_at,
       COALESCE(fc.followup_count, 0) AS followup_count,
       a.id AS analysis_id,
       a.analysis_text,
       a.word_count AS analysis_word_count,
       a.provider,
       a.model,
       a.created_at AS analysis_created_at
     FROM submissions s
     LEFT JOIN analyses a ON a.submission_id = s.id
     LEFT JOIN (
       SELECT submission_id, COUNT(*)::int AS followup_count
       FROM submission_followups
       GROUP BY submission_id
     ) fc ON fc.submission_id = s.id
     WHERE s.user_id = $1
     ORDER BY s.created_at DESC`,
    [userId]
  );

  return result.rows.map(formatSubmissionSummary);
}

export async function getSubmissionById(
  { submissionId, userId, skipOwnerCheck = false },
  pool = getPool()
) {
  if (!UUID_REGEX.test(submissionId || '')) {
    throw new NotFoundError('Submission not found.');
  }

  const subRes = await pool.query(
    `SELECT
       s.id,
       s.user_id,
       s.status,
       s.error_message,
       s.gemini_interaction_id,
       s.created_at,
       a.id AS analysis_id,
       a.analysis_text,
       a.word_count AS analysis_word_count,
       a.provider,
       a.model,
       a.created_at AS analysis_created_at
     FROM submissions s
     LEFT JOIN analyses a ON a.submission_id = s.id
     WHERE s.id = $1`,
    [submissionId]
  );

  if (subRes.rowCount === 0) {
    throw new NotFoundError('Submission not found.');
  }

  const row = subRes.rows[0];
  if (!skipOwnerCheck && row.user_id !== userId) {
    throw new ForbiddenError('You are not authorized to access this submission.');
  }

  const [textsRes, followupsRes] = await Promise.all([
    pool.query(
      `SELECT id, position, content, word_count
       FROM submission_texts
       WHERE submission_id = $1
       ORDER BY position ASC`,
      [submissionId]
    ),
    pool.query(
      `SELECT id, question, answer, model, interaction_id, created_at
       FROM submission_followups
       WHERE submission_id = $1
       ORDER BY created_at ASC`,
      [submissionId]
    ),
  ]);

  const followups = followupsRes.rows.map(formatFollowUp);

  return {
    ...formatSubmissionSummary({ ...row, followup_count: followups.length }),
    texts: textsRes.rows.map((t) => ({
      id: t.id,
      position: t.position,
      content: t.content,
      wordCount: t.word_count,
    })),
    followups,
  };
}

export async function retryFailedSubmission(
  { submissionId, userId },
  { pool = getPool(), aiService = defaultAIService } = {}
) {
  const existing = await getSubmissionById({ submissionId, userId }, pool);

  if (existing.status === 'processing') {
    throw new ConflictError('Analysis is already in progress for this submission.');
  }

  if (existing.status === 'completed' && existing.analysis) {
    return existing;
  }

  await pool.query(
    `UPDATE submissions SET status = 'processing', error_message = NULL WHERE id = $1`,
    [submissionId]
  );

  return runAnalysisForSubmission(submissionId, existing.texts, { pool, aiService });
}

export async function askSubmissionFollowUp(
  { submissionId, userId, question },
  { pool = getPool(), aiService = defaultAIService } = {}
) {
  const validation = validateFollowUpQuestion(question);
  if (!validation.valid) {
    throw new ValidationError(validation.message);
  }

  const existing = await getSubmissionById({ submissionId, userId }, pool);

  if (existing.status !== 'completed' || !existing.analysis) {
    throw new ConflictError(
      'Follow-up Q&A is only available after the initial analysis has completed.'
    );
  }

  const aiResult = await aiService.askFollowUp({
    texts: existing.texts.map((t) => t.content),
    analysisText: existing.analysis.analysisText,
    question: validation.normalizedQuestion,
    previousInteractionId: existing.geminiInteractionId,
    priorFollowUps: existing.followups,
  });

  const client = await pool.connect();
  let insertedRow;
  try {
    await client.query('BEGIN');
    const insertRes = await client.query(
      `INSERT INTO submission_followups (submission_id, question, answer, model, interaction_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, question, answer, model, interaction_id, created_at`,
      [
        submissionId,
        validation.normalizedQuestion,
        aiResult.answer,
        aiResult.model,
        aiResult.interactionId || null,
      ]
    );
    insertedRow = insertRes.rows[0];

    await client.query(
      `UPDATE submissions
       SET gemini_interaction_id = COALESCE($2, gemini_interaction_id)
       WHERE id = $1`,
      [submissionId, aiResult.interactionId || null]
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  const updatedSubmission = await getSubmissionById({ submissionId, userId }, pool);
  return {
    followup: formatFollowUp(insertedRow),
    submission: updatedSubmission,
  };
}
