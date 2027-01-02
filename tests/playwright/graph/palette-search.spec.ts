/**
 * G4-R6 — node add list search field (DECAF-50 §4.22).
 *
 * The palette (the node add list, also reused by the R5 drag-to-empty-canvas
 * popup) gains a search field that filters the catalogue entries as the user
 * types. The unit contract lives in
 * `src/diagrams/components/graph/components/graph-renderer/graph-renderer-palette-search.spec.ts`.
 *
 * RUN REQUIREMENTS: `npm run start` (dev server on :8110); backend mocked.
 */
import { test, expect } from '@playwright/test';
import { gotoGraph, openPalette, paletteSearchInput } from './helpers';

test.describe('Graph — palette search (G4-R6)', () => {
  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
    await openPalette(page);
    await expect(page.locator('.graph-renderer__palette-list')).toBeVisible({
      timeout: 10_000,
    });
  });

  test('renders a search field on the node add list', async ({ page }) => {
    await expect(paletteSearchInput(page)).toBeVisible();
    expect(await page.locator('.graph-renderer__palette-item').count()).toBeGreaterThan(0);
  });

  test('filters the catalogue by title as the user types', async ({ page }) => {
    const search = paletteSearchInput(page);
    await search.fill('foreach');
    // The palette's first step lists categories: the query narrows them to the matching category.
    await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(1);
    await expect(page.locator('.graph-renderer__palette-item').first()).toContainText('Flow');
    // Opening the category keeps the query: only the matching node row remains.
    await page.locator('.graph-renderer__palette-item').first().click();
    await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(1);
    // The palette renders the localized manifest display name (F2), not the
    // class-style kind. `core.loop.foreach` resolves to "Foreach loop".
    await expect(page.locator('.graph-renderer__palette-item').first()).toContainText('Foreach loop');
  });

  test('shows the no-results message for a query that matches nothing', async ({ page }) => {
    await paletteSearchInput(page).fill('zzzz-no-such-node');
    await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(0);
    await expect(page.locator('.graph-renderer__palette-status--empty').last()).toContainText('No nodes match');
  });

  test('clears the query and restores the full catalogue', async ({ page }) => {
    const search = paletteSearchInput(page);
    const total = await page.locator('.graph-renderer__palette-item').count();

    await search.fill('foreach');
    await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(1);

    await page.locator('.graph-renderer__palette-searchbar button[aria-label="Clear search"]').click();
    await expect(search).toHaveValue('');
    await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(total);
  });

  test('focuses the search field when the node add list opens (R4-3)', async ({ page }) => {
    await expect(paletteSearchInput(page)).toBeFocused();
  });

  test('closes the node add list on an outside click (R4-3)', async ({ page }) => {
    await expect(page.locator('.graph-renderer__palette-body')).toBeVisible();
    // Click a point outside the palette offcanvas (top-left page chrome).
    await page.mouse.click(20, 20);
    await expect(page.locator('.graph-renderer__palette-body')).toBeHidden();
  });
});
