import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { PGlite } from '@electric-sql/pglite';
import { createApp } from '../src/app.js';
import { runMigrations } from '../migrations/run.js';
import { createAIService } from '../src/services/ai.service.js';

process.env.NODE_ENV = 'test';

function makeTestPool() {
  const db = new PGlite('memory://');
  let mutex = Promise.resolve();
  const serialize = (fn) => {
    const next = mutex.then(fn, fn);
    mutex = next.catch(() => {});
    return next;
  };
  const client = {
    query: (sql, params = []) =>
      serialize(async () => {
        const res = await db.query(sql, params);
        return {
          rows: res.rows || [],
          rowCount: res.rows && res.rows.length > 0 ? res.rows.length : (res.affectedRows ?? 0),
        };
      }),
    exec: (sql) => serialize(() => db.exec(sql)),
    release: () => {},
  };
  return {
    isEmbedded: true,
    query: client.query,
    exec: client.exec,
    connect: async () => client,
    end: () => db.close(),
  };
}

function makeWords(count, prefix = 'sample') {
  return Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`).join(' ');
}

const validTenTexts = Array.from({ length: 10 }, (_, i) => makeWords(180, `passage${i + 1}_w`));

test('Full REST API integration: Auth, Validation, AI <=100w, Retry, History & User Isolation', async () => {
  const pool = makeTestPool();
  await runMigrations(pool);

  let aiMode = 'normal';
  const recordedFollowUpCalls = [];
  const aiService = createAIService({
    resolveConfig: () => ({ provider: 'groq', model: 'openai/gpt-oss-120b', apiKey: 'test', timeoutMs: 2000 }),
    resolveGeminiOnlyConfig: () => ({ provider: 'gemini', model: 'gemini-3.5-flash-lite', apiKey: 'gemini-test', timeoutMs: 2000 }),
    retryDelayMs: 5,
    callProvider: async () => {
      if (aiMode === 'fail') {
        throw new Error('Upstream unavailable');
      }
      if (aiMode === 'over100') {
        return makeWords(145, 'overlength');
      }
      return 'Common Themes: Digital transformation, collaboration, and iterative testing. Overall Tone: Analytical and optimistic. Key Takeaways: Clear architecture and automated checks sustain reliable delivery.';
    },
    callGeminiInteraction: async ({ input, previousInteractionId }) => {
      recordedFollowUpCalls.push({ input, previousInteractionId });
      const turnNum = recordedFollowUpCalls.length;
      return {
        text: `Gemini turn ${turnNum}: Passage 1 and Passage 5 emphasize modular testing.`,
        interactionId: `int_test_${turnNum}`,
      };
    },
  });

  const app = createApp({ pool, aiService });

  try {
    // 1. Health & Swagger
    const healthRes = await request(app).get('/api/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.data.status, 'ok');

    const docsRes = await request(app).get('/api-docs.json');
    assert.equal(docsRes.status, 200);
    assert.ok(docsRes.body.paths['/api/submissions']);
    assert.ok(docsRes.body.paths['/api/submissions/{id}/followups']);

    // 2. Register User A
    const regA = await request(app).post('/api/auth/register').send({
      name: 'Alice Tester',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.body.data.token);
    assert.equal(regA.body.data.user.passwordHash, undefined);
    const tokenA = regA.body.data.token;

    // 3. Duplicate email rejected
    const dupReg = await request(app).post('/api/auth/register').send({
      name: 'Alice Clone',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    assert.equal(dupReg.status, 409);

    // 4. Login wrong password rejected
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword',
    });
    assert.equal(badLogin.status, 401);

    // 5. Protected routes fail without token or invalid token
    const noAuth = await request(app).get('/api/submissions');
    assert.equal(noAuth.status, 401);

    const badAuth = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badAuth.status, 401);

    // 6. Submission validation: wrong count & word count boundaries
    const nineTextsRes = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: validTenTexts.slice(0, 9) });
    assert.equal(nineTextsRes.status, 400);

    const under150 = [...validTenTexts];
    under150[2] = makeWords(149, 'short');
    const res149 = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: under150 });
    assert.equal(res149.status, 400);
    assert.equal(res149.body.error.details[0].position, 3);

    const over250 = [...validTenTexts];
    over250[7] = makeWords(251, 'long');
    const res251 = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: over250 });
    assert.equal(res251.status, 400);
    assert.equal(res251.body.error.details[0].position, 8);

    // 7. Valid submission (exact 150 and 250 boundary texts included)
    const boundaryTexts = [...validTenTexts];
    boundaryTexts[0] = makeWords(150, 'min');
    boundaryTexts[9] = makeWords(250, 'max');
    const createOk = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: boundaryTexts });
    assert.equal(createOk.status, 201);
    assert.equal(createOk.body.data.submission.status, 'completed');
    assert.equal(createOk.body.data.submission.texts.length, 10);
    assert.ok(createOk.body.data.submission.analysis.wordCount <= 100);
    const subAId = createOk.body.data.submission.id;

    // 8. Over-100-word AI response is programmatically capped <= 100 words
    aiMode = 'over100';
    const over100Create = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: validTenTexts });
    assert.equal(over100Create.status, 201);
    assert.ok(over100Create.body.data.submission.analysis.wordCount <= 100);

    // 9. Failed AI request preserves texts and allows retry
    aiMode = 'fail';
    const failedCreate = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ texts: validTenTexts });
    assert.equal(failedCreate.status, 502);
    const failedId = failedCreate.body.error.submissionId;
    assert.ok(failedId);

    // Verify concurrent retry is blocked with 409 while status is 'processing'
    await pool.query(`UPDATE submissions SET status = 'processing' WHERE id = $1`, [failedId]);
    const processingRetryRes = await request(app)
      .post(`/api/submissions/${failedId}/retry`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(processingRetryRes.status, 409);

    // Follow-up Q&A is rejected with 409 while submission is not completed
    const blockedFollowUp = await request(app)
      .post(`/api/submissions/${failedId}/followups`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'Which passage focuses on testing?' });
    assert.equal(blockedFollowUp.status, 409);

    await pool.query(`UPDATE submissions SET status = 'failed' WHERE id = $1`, [failedId]);

    aiMode = 'normal';
    const retryRes = await request(app)
      .post(`/api/submissions/${failedId}/retry`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(retryRes.status, 200);
    assert.equal(retryRes.body.data.submission.status, 'completed');
    assert.ok(retryRes.body.data.submission.analysis.wordCount <= 100);

    // 9b. Gemini Interactions API Follow-Up Q&A: validation, stateful chaining, persistence
    const badQuestionRes = await request(app)
      .post(`/api/submissions/${subAId}/followups`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'hi' });
    assert.equal(badQuestionRes.status, 400);

    const turn1Res = await request(app)
      .post(`/api/submissions/${subAId}/followups`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'Which passages highlight modular testing?' });
    assert.equal(turn1Res.status, 201);
    assert.equal(turn1Res.body.data.followup.interactionId, 'int_test_1');
    assert.equal(turn1Res.body.data.submission.geminiInteractionId, 'int_test_1');
    assert.equal(recordedFollowUpCalls[0].previousInteractionId, null);

    const turn2Res = await request(app)
      .post(`/api/submissions/${subAId}/followups`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'Elaborate on Passage 5.' });
    assert.equal(turn2Res.status, 201);
    assert.equal(recordedFollowUpCalls[1].previousInteractionId, 'int_test_1');
    assert.equal(turn2Res.body.data.submission.followups.length, 2);

    const detailWithFollowups = await request(app)
      .get(`/api/submissions/${subAId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(detailWithFollowups.status, 200);
    assert.equal(detailWithFollowups.body.data.submission.followups.length, 2);
    assert.equal(detailWithFollowups.body.data.submission.followupCount, 2);

    // 10. User isolation: Register User B and verify B cannot access or ask follow-ups on A's submissions
    const regB = await request(app).post('/api/auth/register').send({
      name: 'Bob Isolated',
      email: 'bob@example.com',
      password: 'Password123!',
    });
    const tokenB = regB.body.data.token;

    const listB = await request(app)
      .get('/api/submissions')
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.data.submissions.length, 0);

    const stealRes = await request(app)
      .get(`/api/submissions/${subAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(stealRes.status, 403);

    const stealFollowUp = await request(app)
      .post(`/api/submissions/${subAId}/followups`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ question: 'Can Bob query Alice passages?' });
    assert.equal(stealFollowUp.status, 403);

    // 11. Logout revokes token server-side
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(logoutRes.status, 200);

    const afterLogout = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(afterLogout.status, 401);
  } finally {
    await pool.end();
  }
});
