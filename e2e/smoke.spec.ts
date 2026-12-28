import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  ARCHIVED_PROJECTS,
  CHAPTERS,
  CP_VERIFICATION_NOTE,
  PROFILE_DATA,
  PROJECTS_DATA,
} from '../src/config/portfolioData';

/**
 * The site advertises that every chapter stays usable without WebGL, so that is
 * what the smoke test exercises: the canvas context is refused and the text
 * fallback has to carry the whole page.
 */
const refuseWebGL = () => {
  const original = HTMLCanvasElement.prototype.getContext;

  HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    type: string,
    ...rest: unknown[]
  ) {
    if (typeof type === 'string' && type.toLowerCase().includes('webgl')) return null;
    return original.apply(this, [type, ...rest] as Parameters<typeof original>);
  } as typeof HTMLCanvasElement.prototype.getContext;
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(refuseWebGL);
  await page.goto('/');
  // The lazy canvas reports its status from inside an effect, so this attribute
  // is only present once React has mounted and its effects have run. Without
  // it, a key press can land before the app has any listeners attached.
  await page.waitForSelector('[data-scene="unavailable"]');
});

test('every chapter is readable without WebGL', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lokesh Agarwal');
  await expect(page.getByText('3D studio unavailable')).toBeVisible();

  for (const chapter of CHAPTERS) {
    await expect(page.locator(`#chapter-${chapter.id}`)).toBeVisible();
  }

  await expect(page.getByText(PROFILE_DATA.availability).first()).toBeVisible();
});

test('chapter navigation moves the page to the selected station', async ({ page }) => {
  const chapters = page.getByRole('navigation', { name: 'Chapters' });

  await chapters.getByRole('button', { name: 'Work' }).click();
  await expect(page.locator('#chapter-projects')).toBeInViewport();

  await chapters.getByRole('button', { name: 'Algorithms' }).click();
  await expect(page.locator('#chapter-algorithms')).toBeInViewport();
});

// Driven by the content file, so adding or archiving a project needs no edit here.
test('shown projects are selectable and archived ones are not rendered', async ({ page }) => {
  const selector = page.getByRole('group', { name: 'Select a project' });

  await expect(selector.getByRole('button')).toHaveCount(PROJECTS_DATA.length);
  for (const project of PROJECTS_DATA) {
    await expect(selector.getByRole('button', { name: project.shortTitle })).toBeVisible();
  }
  for (const project of ARCHIVED_PROJECTS) {
    await expect(page.getByText(project.shortTitle, { exact: true })).toHaveCount(0);
  }
});

test('the first tab stop is the skip link', async ({ page }) => {
  await page.keyboard.press('Tab');

  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});

test('the resume snapshot opens, traps focus and restores it', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Open the resume snapshot' });
  await opener.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Lokesh Agarwal' })).toBeVisible();
  await expect(dialog.getByText(CP_VERIFICATION_NOTE)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the command palette filters and keeps focus in the search field', async ({ page }) => {
  await page.keyboard.press('Control+k');

  const dialog = page.getByRole('dialog', { name: 'Command palette' });
  await expect(dialog).toBeVisible();

  const search = dialog.getByRole('combobox', { name: 'Search commands' });
  await search.fill('github');

  const options = dialog.getByRole('option');
  await expect(options).toHaveCount(1);
  await expect(options.first()).toContainText('GitHub');

  // Options stay out of the tab order, so focus never leaves the search field.
  await page.keyboard.press('Tab');
  await expect(search).not.toBeFocused();
  await expect(dialog.getByRole('button', { name: 'Close the command palette' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

/** Readable one-line summaries, so a failure names the rule and the element. */
const violations = async (page: Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.map(
    (violation) =>
      `${violation.id} [${violation.impact}]: ${violation.nodes
        .map((node) => node.target.join(' '))
        .join(' | ')}`,
  );
};

test('the fallback page has no detectable accessibility violations', async ({ page }) => {
  expect(await violations(page)).toEqual([]);
});

test('the resume snapshot has no detectable accessibility violations', async ({ page }) => {
  await page.getByRole('button', { name: 'Open the resume snapshot' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  expect(await violations(page)).toEqual([]);
});

test('the command palette has no detectable accessibility violations', async ({ page }) => {
  await page.getByRole('button', { name: 'Open the command palette' }).click();
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();

  expect(await violations(page)).toEqual([]);
});
