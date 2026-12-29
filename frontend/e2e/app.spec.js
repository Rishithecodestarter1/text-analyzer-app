import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../docs/screenshots');

function makeWords(count, prefix = 'e2e') {
  return Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`).join(' ');
}

test('Complete end-to-end user journey + validation + history + logout + responsive + swagger', async ({
  page,
}) => {
  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 500) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Unauthenticated access redirects to /login
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_login.png'), fullPage: true });

  // 2. Register a new user
  const uniqueEmail = `e2e_${Date.now()}@example.com`;
  await page.getByRole('link', { name: 'Create one' }).click();
  await expect(page).toHaveURL(/\/register$/);

  await page.getByLabel('Full Name').fill('E2E Test Engineer');
  await page.getByLabel('Email Address').fill(uniqueEmail);
  await page.getByLabel('Password').fill('SecurePass123!');
  await page.getByRole('button', { name: 'Create Account' }).click();

  // 3. Dashboard loads with exactly 10 text boxes
  await expect(page).toHaveURL(/\/dashboard$/);
  for (let i = 1; i <= 10; i += 1) {
    await expect(page.getByTestId(`passage-input-${i}`)).toBeVisible();
    await expect(page.getByTestId(`word-count-${i}`)).toContainText('0 / 250 words');
  }
  await expect(page.getByTestId('valid-count-summary')).toContainText('0 / 10');

  // 4. Empty & 149-word validation feedback
  await page.getByTestId('passage-input-1').fill(makeWords(149, 'short'));
  await expect(page.getByTestId('word-count-1')).toContainText('149 / 250 words');
  await expect(page.getByTestId('passage-status-1')).toContainText('Add at least 1 more word');

  await page.getByTestId('submit-analysis-btn').click();
  await expect(page.getByRole('alert')).toContainText('Please ensure all 10 passages contain 150–250 words');

  // 5. Fill 10 valid passages (~170-200 words each) and check live word counters
  await page.getByRole('button', { name: 'Load Sample Texts' }).click();
  await expect(page.getByTestId('valid-count-summary')).toContainText('10 / 10');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02_dashboard_filled.png') });

  // 6. Submit texts & verify combined analysis (<= 100 words)
  await page.getByTestId('submit-analysis-btn').click();
  await expect(page.getByTestId('analysis-result-card')).toBeVisible({ timeout: 20000 });
  const wcBadge = await page.getByTestId('analysis-word-count').innerText();
  const numericWc = Number(wcBadge.split('/')[0].trim());
  expect(numericWc).toBeGreaterThan(0);
  expect(numericWc).toBeLessThanOrEqual(100);
  await expect(page.getByTestId('analysis-text')).toContainText('Common Themes');
  await page.getByTestId('analysis-result-card').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03_analysis_result.png') });

  // 6b. Ask a Gemini Interactions API follow-up question from Dashboard
  await expect(page.getByTestId('followup-panel')).toBeVisible();
  await expect(page.getByTestId('followup-empty-state')).toBeVisible();
  await page.getByTestId('followup-input').fill('Which passages emphasize automated verification?');
  await page.getByTestId('followup-submit-btn').click();
  await expect(page.getByTestId('followup-list')).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId('followup-item')).toHaveCount(1);
  await expect(page.getByTestId('gemini-context-badge')).toBeVisible();

  // 7. Navigate to History & verify saved submission
  await page.getByRole('link', { name: 'History' }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByTestId('history-list')).toBeVisible();
  await expect(page.getByTestId('history-list')).toContainText('completed');
  await expect(page.getByTestId('history-list')).toContainText('1 follow-up');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_history.png'), fullPage: true });

  // 8. Open submission detail page & verify all 10 passages + persisted follow-up + multi-turn follow-up
  await page.getByRole('link', { name: /View Passages/i }).first().click();
  await expect(page).toHaveURL(/\/submissions\/[0-9a-f-]+$/);
  await expect(page.getByTestId('analysis-result-card')).toBeVisible();
  await expect(page.locator('text=Submitted Passages (10)')).toBeVisible();
  await expect(page.getByTestId('followup-item')).toHaveCount(1);
  await page.getByRole('button', { name: 'Which passages diverge most in tone?' }).click();
  await expect(page.getByTestId('followup-item')).toHaveCount(2, { timeout: 15000 });
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05_submission_detail.png') });

  // 9. Verify mobile responsive layout has no horizontal overflow
  await page.setViewportSize({ width: 375, height: 812 });
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasHorizontalOverflow).toBe(false);
  await page.setViewportSize({ width: 1280, height: 800 });

  // 10. Log out and verify protected pages are inaccessible
  await page.getByRole('button', { name: 'Log Out' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/history');
  await expect(page).toHaveURL(/\/login$/);

  // 11. Log back in and verify history persists
  await page.getByLabel('Email Address').fill(uniqueEmail);
  await page.getByLabel('Password').fill('SecurePass123!');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole('link', { name: 'History' }).click();
  await expect(page.getByTestId('history-list')).toContainText('completed');

  // 12. Verify Swagger /api-docs renders cleanly in browser
  await page.goto('http://localhost:5000/api-docs');
  await expect(page.locator('#swagger-ui')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('#swagger-ui')).toContainText('Techmiss3 Text Analyzer API');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06_swagger_docs.png') });

  expect(consoleErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
});
