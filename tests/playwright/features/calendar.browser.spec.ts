/**
 * SAA-1484 — browser contract of the `/features/calendar` model route.
 *
 * Drives the real route served by the Playwright `webServer` on :8110: the
 * controlled month grid through `ngx-decaf-calendar`, month-change and selection
 * round-trips, event markers, the editor actions, and roving-tabindex keyboard
 * navigation. The model pins `minDate` to today, so the keyboard spec starts from
 * the first enabled in-month day instead of a fixed calendar day.
 */
import { expect, test, type Page } from '@playwright/test';
import { openRoute } from './helpers';

test.setTimeout(120_000);

const GRID = 'ngx-decaf-calendar';
const DAY = `${GRID} .dcf-calendar__day`;
const IN_MONTH_DAY = `${GRID} .dcf-calendar__day:not(.dcf-calendar__day--outside)`;
const SELECTED_DATE = '.dcf-calendar-model__date';
const LAST_EVENT = '.dcf-calendar-model__status';

function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number);
  return toDateKey(new Date(year, month - 1, day + days));
}

function day(page: Page, key: string) {
  return page.locator(`${GRID} [data-calendar-date="${key}"]`);
}

test.describe('Calendar feature page', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1000 });
    await openRoute(page, '/features/calendar', GRID);
  });

  test('renders a fixed six-week grid with headers, today and event markers', async ({ page }) => {
    await expect(page.locator(`${GRID} [role="columnheader"]`)).toHaveCount(7);
    await expect(page.locator(DAY)).toHaveCount(42);
    await expect(page.locator(`${GRID} .dcf-calendar__week`)).toHaveCount(6);
    await expect(page.locator(`${GRID} .dcf-calendar__title`)).not.toBeEmpty();

    await expect(page.locator(`${GRID} [aria-current="date"]`)).toHaveCount(1);
    const todayKey = (await page
      .locator(`${GRID} [aria-current="date"]`)
      .getAttribute('data-calendar-date')) as string;
    await expect(page.locator(SELECTED_DATE)).toHaveText(todayKey);
    await expect(page.locator(`${GRID} .dcf-calendar__marker`).first()).toBeVisible();

    // Exactly one day participates in the tab order.
    await expect(page.locator(`${GRID} [role="gridcell"][tabindex="0"]`)).toHaveCount(1);
  });

  test('next/previous emit monthChange and the host re-renders the heading', async ({ page }) => {
    const title = page.locator(`${GRID} .dcf-calendar__title`);
    const initial = (await title.innerText()).trim();

    await page.locator(`${GRID} [data-calendar-nav="next"]`).click();
    await expect(page.locator(LAST_EVENT)).toContainText(/Month \d{4}-\d{2} \(next\)/);
    await expect(title).not.toHaveText(initial);

    await page.locator(`${GRID} [data-calendar-nav="previous"]`).click();
    await expect(page.locator(LAST_EVENT)).toContainText(/Month \d{4}-\d{2} \(previous\)/);
    await expect(title).toHaveText(initial);

    await page.locator(`${GRID} [data-calendar-nav="next"]`).click();
    await page.getByRole('button', { name: 'Reset calendar' }).click();
    await expect(title).toHaveText(initial);
    await expect(page.locator(LAST_EVENT)).toContainText('Calendar demo reset.');
  });

  test('selecting a day emits dateSelected and updates the selected-date panel', async ({ page }) => {
    const target = page.locator(`${IN_MONTH_DAY}:not(.dcf-calendar__day--disabled)`).nth(5);
    const key = (await target.getAttribute('data-calendar-date')) as string;

    await target.click();

    await expect(page.locator(LAST_EVENT)).toContainText(`Selected ${key}`);
    await expect(page.locator(SELECTED_DATE)).toHaveText(key);
    await expect(page.locator(`${GRID} [data-calendar-date="${key}"]`)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator(`${GRID} [role="gridcell"][aria-selected="true"]`)).toHaveCount(1);
  });

  test('adds a marker/event to the selected date and clears it again', async ({ page }) => {
    const today = page.locator(`${GRID} [aria-current="date"]`);
    const selectedKey = (await today.getAttribute('data-calendar-date')) as string;
    const selected = page.locator(`${GRID} [data-calendar-date="${selectedKey}"]`);
    const count = page.locator('.dcf-calendar-model__count');

    await selected.click();
    await expect(page.locator(LAST_EVENT)).toContainText(`Selected ${selectedKey}`);
    await expect(count).toHaveText('1 event on this date');
    await expect(selected.locator('.dcf-calendar__marker')).toHaveCount(1);

    await page.getByLabel('Event title').fill('Coverage event');
    await page.locator('ngx-decaf-select [role="combobox"]').click();
    await page.getByRole('option', { name: 'Green' }).click();
    await page.getByRole('button', { name: 'Add event' }).click();

    await expect(page.locator(LAST_EVENT)).toContainText('Added "Coverage event"');
    await expect(page.getByLabel('Event title')).toHaveValue('');
    await expect(count).toHaveText('2 events on this date');
    await expect(page.locator(`${GRID} [data-calendar-date="${selectedKey}"] .dcf-calendar__marker`)).toHaveCount(2);

    await page.getByRole('button', { name: 'Clear day events' }).click();

    await expect(page.locator(LAST_EVENT)).toContainText(`Cleared events on ${selectedKey}`);
    await expect(count).toHaveText('0 events on this date');
    await expect(page.locator(`${GRID} [data-calendar-date="${selectedKey}"] .dcf-calendar__marker`)).toHaveCount(0);
  });

  test('roving tabindex moves focus across days with the keyboard', async ({ page }) => {
    const start = page.locator(`${IN_MONTH_DAY}:not(.dcf-calendar__day--disabled)`).first();
    const startKey = (await start.getAttribute('data-calendar-date')) as string;
    await start.focus();
    await expect(start).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(start).toHaveAttribute('aria-selected', 'true');

    await day(page, startKey).focus();
    await expect(day(page, startKey)).toBeFocused();

    const rightKey = addDays(startKey, 1);
    await page.keyboard.press('ArrowRight');
    await expect(day(page, rightKey)).toBeFocused();
    await expect(day(page, rightKey)).toHaveAttribute('tabindex', '0');
    await expect(page.locator(`${GRID} [role="gridcell"][tabindex="0"]`)).toHaveCount(1);

    const downKey = addDays(rightKey, 7);
    await page.keyboard.press('ArrowDown');
    await expect(day(page, downKey)).toBeFocused();
    await expect(day(page, downKey)).toHaveAttribute('tabindex', '0');

    // Home/End move within the rendered week.
    await page.keyboard.press('Home');
    await expect(page.locator(`${GRID} [role="gridcell"][tabindex="0"]`)).toHaveCount(1);
    await page.keyboard.press('End');
    await expect(page.locator(`${GRID} [role="gridcell"][tabindex="0"]`)).toHaveCount(1);
  });
});
