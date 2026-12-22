/**
 * @module tests/playwright/user-requests/user-request.spec
 * @description End-to-end tests for the `/features/user-request` model route
 * (`UserRequestPageModel`): the request trigger opens the `UserDataForm` modal
 * and the outcome lands in the `.dcf-ur-output` badge.
 */
import { Page, expect, test } from '@playwright/test';

const USER_REQUEST_URL = 'http://localhost:8110/features/user-request';

/**
 * Navigates to the demo page and opens the user-data request modal.
 */
async function openUserRequest(page: Page): Promise<void> {
  await page.goto(USER_REQUEST_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.mouse.move(900, 400);
  await page.getByRole('button', { name: 'Request user data' }).click();
  await expect(page.locator('ion-modal')).toBeAttached({ timeout: 15000 });
  await expect(page.locator('ion-modal input[name="name"]')).toBeVisible();
}

test('positive return: the request resolves with the normalized user data and the modal closes', async ({
  page,
}) => {
  await openUserRequest(page);

  await page.locator('ion-modal input[name="name"]').fill('  Ada Lovelace  ');
  await page.locator('ion-modal').getByRole('button', { name: 'Next' }).click();
  await page.locator('ion-modal input[name="email"]').fill('ADA@EXAMPLE.COM');
  await page.locator('ion-modal').getByRole('button', { name: 'Submit' }).click();

  const result = page.locator('.dcf-ur-output');
  await expect(result).toContainText('Ada Lovelace');
  await expect(result).toContainText('ada@example.com');
  await expect(page.locator('ion-modal')).toHaveCount(0);
});

test('cancellation: the request rejects with CancelledError and the modal closes', async ({ page }) => {
  await openUserRequest(page);

  await page.locator('ion-modal .dcf-button-close').click();

  const error = page.locator('.dcf-ur-output');
  await expect(error).toContainText('CancelledError');
  await expect(page.locator('ion-modal')).toHaveCount(0);
});

test('erroring out: the request rejects with a decaf error and the modal closes', async ({ page }) => {
  await openUserRequest(page);

  await page.locator('ion-modal input[name="name"]').fill('Ada Lovelace');
  await page.locator('ion-modal').getByRole('button', { name: 'Next' }).click();
  // Submit step 2 without an email to force the validation error path.
  await page.locator('ion-modal').getByRole('button', { name: 'Submit' }).click();

  const error = page.locator('.dcf-ur-output');
  await expect(error).toContainText('ValidationError');
  await expect(page.locator('ion-modal')).toHaveCount(0);
});
