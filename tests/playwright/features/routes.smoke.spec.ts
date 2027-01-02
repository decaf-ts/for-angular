/**
 * SAA-1473 — route non-regression and menu-entry smoke.
 *
 * Proves the append-only `app.routes.ts` additions load without replacing any
 * existing route, that the existing feature routes still mount, and that the
 * app menu advertises the new pages.
 */
import { expect, test, type Page } from '@playwright/test';
import { openRoute } from './helpers';

test.setTimeout(180_000);

const ROUTES = [
  { name: 'dashboard', path: '/dashboard', ready: 'ngx-decaf-layout' },
  { name: 'dashboard-builder', path: '/builders/dashboard', ready: '[data-testid="decaf-page"]' },
  { name: 'graph', path: '/features/graph', ready: '[data-testid="graph-page"]' },
  { name: 'kanban', path: '/features/kanban', ready: 'ngx-decaf-kanban-board' },
  { name: 'scrum', path: '/features/scrum', ready: 'ngx-decaf-scrum-backlog' },
  { name: 'gantt', path: '/features/gantt', ready: 'ngx-decaf-gantt' },
  { name: 'barcode', path: '/features/barcode-model', ready: 'ngx-decaf-barcode' },
  { name: 'charts', path: '/features/charts', ready: 'ngx-decaf-apex-line-chart' },
  { name: 'code-editor', path: '/features/code-editor', ready: 'ngx-decaf-code-editor' },
  { name: 'math', path: '/features/math', ready: 'ngx-decaf-math-input' },
  { name: 'storyboard', path: '/features/storyboard', ready: '.dcf-storyboard-model-controls' },
  { name: 'diagrams', path: '/features/diagrams', ready: '.ng-diagram-node' },
  { name: 'calendar', path: '/features/calendar', ready: 'ngx-decaf-calendar' },
] as const;

const MENU_ITEMS = [
  'kanban',
  'scrum',
  'gantt',
  'barcode-model',
  'charts',
  'code-editor',
  'math',
  'storyboard',
  'diagrams',
  'calendar',
] as const;

/**
 * Page-error collector only: the graph route talks to the local backend, whose
 * CORS headers are absent in this sandbox, so console resource failures are not
 * route regressions. A thrown page error still fails the smoke.
 */
function recordErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

test.describe('all demo routes load', () => {
  for (const route of ROUTES) {
    test(`${route.path} mounts without a page error`, async ({ page }) => {
      const errors = recordErrors(page);
      await openRoute(page, route.path, route.ready);
      await expect(page.locator(route.ready).first()).toBeVisible();
      expect(errors, `page errors on ${route.path}: ${errors.join('\n')}`).toEqual([]);
    });
  }
});

test('the app menu exposes every feature-demo entry', async ({ page }) => {
  await openRoute(page, '/features/barcode-model', 'ngx-decaf-barcode');

  for (const item of MENU_ITEMS) {
    await expect(page.locator(`a.dcf-menu-leaf-link[href="/features/${item}"]`)).toHaveCount(1);
  }
});
