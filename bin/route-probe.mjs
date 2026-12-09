import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

// Run from the repository root with `npm run probe:routes` (or `node bin/route-probe.mjs`).
// Start the dev server in its own process group: `setsid npm start > /tmp/route-probe-server.log 2>&1 &`;
// stop it with `kill -TERM -<pgid>` so the full server process group exits.
// Compare runs taken from the same tree state. This probe compares structure only, never text.
// Keep this list in sync whenever src/app/AppRoutes.ts gains an active route. CRUD operation
// paths are expanded by @uipage; the source is TypeScript with decorators and is not loaded here.
const ROUTES = [
  '/login',
  '/login-form',
  '/dashboard',
  '/builders/dashboard',
  '/builders/model',
  '/demos/categories',
  '/demos/categories/create',
  '/demos/categories/read/1',
  '/demos/categories/update/1',
  '/demos/categories/delete/1',
  '/demos/categoriesLazy',
  '/demos/categoriesLazy/create',
  '/demos/categoriesLazy/read/1',
  '/demos/categoriesLazy/update/1',
  '/demos/categoriesLazy/delete/1',
  '/demos/listOnly',
  '/demos/listOnly/create',
  '/demos/listOnly/read/1',
  '/demos/listOnly/update/1',
  '/demos/listOnly/delete/1',
  '/demos/fieldset',
  '/demos/fieldset/create',
  '/demos/fieldset/read/1',
  '/demos/fieldset/update/1',
  '/demos/fieldset/delete/1',
  '/demos/overrides',
  '/demos/overrides/create',
  '/demos/overrides/read/1',
  '/demos/overrides/update/1',
  '/demos/overrides/delete/1',
  '/demos/fieldsetCrud',
  '/demos/fieldsetCrud/create',
  '/demos/fieldsetCrud/read/1',
  '/demos/fieldsetCrud/update/1',
  '/demos/fieldsetCrud/delete/1',
  '/demos/noOperation',
  '/layouts/grid',
  '/layouts/grid/create',
  '/layouts/grid/read/1',
  '/layouts/grid/update/1',
  '/layouts/grid/delete/1',
  '/layouts/flex',
  '/layouts/flex/create',
  '/layouts/flex/read/1',
  '/layouts/flex/update/1',
  '/layouts/flex/delete/1',
  '/handlers/classes',
  '/handlers/classes/create',
  '/handlers/classes/read/1',
  '/handlers/classes/update/1',
  '/handlers/classes/delete/1',
  '/handlers/property',
  '/handlers/property/create',
  '/handlers/property/read/1',
  '/handlers/property/update/1',
  '/handlers/property/delete/1',
  '/handlers/route',
  '/handlers/children',
  '/handlers/route/create',
  '/handlers/route/read/1',
  '/handlers/route/update/1',
  '/handlers/route/delete/1',
];

const BASE = process.env.BASE ?? 'http://localhost:8110';
const OUT = process.env.OUT ?? join(tmpdir(), 'route-probe.json');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map((route) => route.trim()) : null;
const browser = await chromium.launch();
const result = {};

for (const route of ROUTES) {
  if (ONLY && !ONLY.includes(route)) continue;

  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 160));
  });
  page.on('pageerror', (error) => errors.push(`PAGEERROR ${String(error.message).slice(0, 160)}`));
  await page.addInitScript(() => {
    window.__toasts = [];
    const seen = new WeakSet();
    new MutationObserver(() => {
      document.querySelectorAll('[role=status]').forEach((element) => {
        if (!seen.has(element)) {
          seen.add(element);
          window.__toasts.push((element.textContent || '').trim().slice(0, 60));
        }
      });
    }).observe(document, { childList: true, subtree: true });
  });

  await page.goto(`${BASE}/`, { waitUntil: 'load' }).catch(() => {});
  await page.waitForTimeout(800);
  await page.evaluate(() => (window.__toasts.length = 0));
  await page.goto(`${BASE}${route}`, { waitUntil: 'load' }).catch((error) => {
    errors.push(`GOTO ${error.message.slice(0, 80)}`);
  });
  await page.waitForTimeout(3500);

  const info = await page.evaluate(() => {
    const tags = {};
    document.querySelectorAll('*').forEach((element) => {
      const tag = element.tagName.toLowerCase();
      if (tag.startsWith('ngx-decaf')) tags[tag] = (tags[tag] || 0) + 1;
    });
    return {
      url: location.pathname,
      tags,
      toasts: window.__toasts.slice(),
      text: (document.body.innerText || '').trim().length,
    };
  });
  result[route] = { ...info, errors };
  await context.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify(result, null, 1));
console.log('wrote', OUT, Object.keys(result).length);
