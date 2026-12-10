import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { type DayStats, type ItemStats, updateDaily, updateStats } from '../../src/progress/stats';
import { appendLog } from '../../src/progress/log';
import { makeBackup } from '../../src/progress/backup';
import { type Attempt, itemKey } from '../../src/progress/types';
import { DEFAULT_PREFERENCES } from '../../src/prefs/model';
import { CURRICULUM } from '../../src/guided/curriculum';

/** A backup in which every target of the first step was answered right 5 times, quickly. */
function firstStepSolidBackup(): string {
  const keys = ['C', 'G', 'D', 'A', 'E'];
  const as: Attempt[] = CURRICULUM[0].targets.flatMap((t, j) =>
    keys.map((key, i) => ({
      item: {
        mode: t.mode,
        key,
        degree: t.degree,
        quality: t.degree === 4 || t.degree === 3 ? ('maj' as const) : ('min' as const),
        stringSet: t.stringSet,
        inversion: t.inversion ?? 'root',
        anchor: null,
      },
      correct: true,
      timeMs: 2000,
      // seconds ago, so today (an hour ago is yesterday just after midnight: a warm-up first)
      at: Date.now() - 30_000 + (j * 5 + i) * 1_000,
      sevenths: false,
    })),
  );
  const stats: Record<string, ItemStats> = {};
  let daily: Record<string, DayStats> = {};
  for (const a of as) {
    stats[itemKey(a.item)] = updateStats(stats[itemKey(a.item)], a);
    daily = updateDaily(daily, a);
  }
  mkdirSync('test-results', { recursive: true });
  const file = 'test-results/guided-step1.json';
  writeFileSync(
    file,
    JSON.stringify(makeBackup(DEFAULT_PREFERENCES, stats, daily, Date.now(), appendLog([], as))),
  );
  return file;
}

async function importBackup(page: Page, file: string) {
  await page.goto('./#/stats');
  page.on('dialog', (d) => void d.accept());
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByText(/^Imported/)).toBeVisible();
  await page.waitForTimeout(500); // saved
}

test('Guided practice starts at step 1 with new questions from the tonic', async ({ page }) => {
  await page.goto('./');
  const entry = page.getByRole('button', { name: /^Guided practice/ });
  await expect(entry).toContainText(`Step 1 of ${CURRICULUM.length}`);
  await entry.click();
  // the line under the bar says what kind of question; the question says the rest
  await expect(page.locator('.drill-item')).toHaveText('Guided · New');
  await expect(page.locator('.prompt-main')).toContainText(/I → (IV|V)$/);
  await expect(page.locator('.prompt-hint')).toContainText("Here's the I (root position)");
  await page.getByRole('button', { name: 'Show answer' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('.session-progress')).toHaveText('2/20');
  await page.getByRole('button', { name: 'End session' }).click();
  await expect(page.locator('.guided-summary')).toContainText('Step 1 of');
  await expect(page.getByRole('button', { name: 'Next session' })).toBeVisible();
  // the summary names the session, and shows each question of the step
  await expect(page.locator('.topbar h1')).toHaveText('Guided practice');
  await expect(page.locator('.guided-targets li')).toHaveCount(2);
  await expect(page.locator('.guided-targets')).toContainText('I (root position) → IV');
  await expect(page.locator('.guided-targets')).toContainText(/needs 5|not asked yet/);
});

test('practice done earlier counts: a solid first step is passed when guided practice opens', async ({
  page,
}) => {
  await importBackup(page, firstStepSolidBackup());
  await page.goto('./');
  await page.getByRole('button', { name: /^Guided practice/ }).click();
  // step 2 is current: new questions are about ii and vi
  await expect(page.locator('.prompt-main')).toContainText(/→ (ii|vi)$/);
  await page.getByRole('button', { name: 'End session' }).click();
  await expect(page.locator('.guided-summary')).toContainText('Step 2 of');
  await page.goto('./#/stats');
  await page.getByText('All steps', { exact: true }).click();
  await expect(page.locator('.guided-steps li.done')).toHaveCount(1);
  await expect(page.locator('.guided-steps li.current')).toContainText('ii and vi');
  // and it's remembered
  await page.reload();
  await page.goto('./');
  await expect(page.getByRole('button', { name: /^Guided practice/ })).toContainText('Step 2 of');
});

test('optional challenges can be skipped from the home screen', async ({ page }) => {
  const first = CURRICULUM.findIndex((s) => s.optional);
  const guidedState = {
    passed: Object.fromEntries(CURRICULUM.slice(0, first).map((s) => [s.id, Date.now() - 1000])),
  };
  mkdirSync('test-results', { recursive: true });
  writeFileSync(
    'test-results/guided-challenge.json',
    JSON.stringify(makeBackup(DEFAULT_PREFERENCES, {}, {}, Date.now(), [], [], guidedState)),
  );
  await importBackup(page, 'test-results/guided-challenge.json');
  await page.goto('./');
  const entry = page.getByRole('button', { name: /^Guided practice/ });
  await expect(entry).toContainText(`Step ${first + 1} of ${CURRICULUM.length}: Challenge`);
  await page.getByRole('button', { name: 'Skip this challenge' }).click();
  await expect(entry).toContainText(`Step ${first + 2} of`);
  await page.getByRole('button', { name: 'Skip this challenge' }).click();
  await expect(entry).toContainText(`Step ${first + 3} of`);
  await expect(page.getByRole('button', { name: 'Skip this challenge' })).toHaveCount(0);
  // the skipped steps are marked in Progress
  await page.goto('./#/stats');
  await page.getByText('All steps', { exact: true }).click();
  await expect(page.locator('.guided-steps li.done').nth(first)).toContainText('– Challenge');
});

test('the first session of the day starts with a warm-up; the next one does not', async ({
  page,
}) => {
  // Step 1 passed, practiced yesterday
  const step = CURRICULUM[0];
  const yesterday = Date.now() - 86_400_000;
  const as: Attempt[] = step.targets.map((t, i) => ({
    item: {
      mode: t.mode,
      key: 'E',
      degree: t.degree,
      quality: 'maj',
      stringSet: t.stringSet,
      inversion: t.inversion ?? 'root',
      anchor: null,
    },
    correct: true,
    timeMs: 2000,
    at: yesterday + i * 1000,
    sevenths: false,
  }));
  mkdirSync('test-results', { recursive: true });
  writeFileSync(
    'test-results/guided-warmup.json',
    JSON.stringify(
      makeBackup(DEFAULT_PREFERENCES, {}, {}, Date.now(), appendLog([], as), [], {
        passed: { [step.id]: yesterday },
      }),
    ),
  );
  await importBackup(page, 'test-results/guided-warmup.json');
  await page.goto('./');
  await page.getByRole('button', { name: /^Guided practice/ }).click();
  for (let i = 0; i < 4; i++) {
    await expect(page.locator('.drill-item')).toContainText('Warm-up');
    await page.getByRole('button', { name: 'Show answer' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
  }
  await expect(page.locator('.drill-item')).toContainText('New');
  await page.getByRole('button', { name: 'End session' }).click();
  await page.getByRole('button', { name: 'Next session' }).click();
  await expect(page.locator('.drill-item')).toContainText('New'); // already warmed up today
});
