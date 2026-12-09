---
author: claude/sonnet-5.5
session: 95e0cd87-6db8-4f99-b03b-bd3c03627664
date: 2026-10-10
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "Item 1: bin/route-probe.mjs + route-probe-compare.mjs (efcfdc5). Item 2: tip gates run 2026-10-13: full suite 132 files/1747 passed (+5 expected failures of the dropped Ionic spec, now removed), lint 0 errors, build:lib and storybook:build passed, 61-route before/after comparison identical except /handlers/classes (list data variance, 1 button/icon). Item 3: lessons L-228..L-234 recorded."
---

# TICKET-10-10-2026-01 - Keep the 23-route render probe as a repo script, run the final-tip gates, record the session lessons

## What was being done

The render-hook work on branch `refs1_renderOnce`, 2026-10-10. Context and open items:
[HANDOFF-10-10-2026-01-render-hook-once-move-hook-into-componen.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-10-10-2026-01-render-hook-once-move-hook-into-componen.md).

## What is missing

Three independent items, deferred by the session. Suggested order: 1, then 2, then 3.

### 1. A repository script for the headless 23-route structural probe

Today it exists only as a throwaway file in the scratchpad of a past session
(`/tmp/claude-1000/-home-demerson-development-saaskit-angular/95e0cd87-6db8-4f99-b03b-bd3c03627664/scratchpad/probe.mjs`).
It takes env vars `BASE` (dev server URL), `OUT` (json path) and optional `ONLY` (comma list of routes). For each route it
runs Playwright chromium in a fresh context and records the count of `ngx-decaf-*` tags, console errors, `[role=status]`
toasts seen (MutationObserver) and body text length. It is the regression net the owner asked for after engine changes
(lesson L-218: use a structural all-route comparison, never rendered text). Full content:

```js
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const BASE = process.env.BASE, OUT = process.env.OUT;
const routes = ['/login','/login-form','/dashboard','/builders/dashboard','/builders/model',
 '/demos/categories','/demos/categories/create','/demos/categories/read/1','/demos/categories/update/1',
 '/demos/categoriesLazy','/demos/listOnly','/demos/fieldset','/demos/overrides','/demos/fieldsetCrud','/demos/fieldsetCrud/read/1','/demos/noOperation',
 '/layouts/grid','/layouts/flex','/handlers/classes','/handlers/classes/create','/handlers/property','/handlers/route','/handlers/route/create'];
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const browser = await chromium.launch();
const result = {};
for (const r of routes) {
  if (only && !only.includes(r)) continue;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 160)));
  await page.addInitScript(() => {
    window.__toasts = []; const seen = new WeakSet();
    new MutationObserver(() => { document.querySelectorAll('[role=status]').forEach((el) => { if (!seen.has(el)) { seen.add(el); window.__toasts.push((el.textContent || '').trim().slice(0, 60)); } }); })
      .observe(document, { childList: true, subtree: true });
  });
  await page.goto(BASE + '/', { waitUntil: 'load' }).catch(() => {});
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.__toasts.length = 0; });
  await page.goto(BASE + r, { waitUntil: 'load' }).catch((e) => errors.push('GOTO ' + e.message.slice(0, 80)));
  await page.waitForTimeout(3500);
  const info = await page.evaluate(() => {
    const tags = {}; document.querySelectorAll('*').forEach((e) => { const t = e.tagName.toLowerCase(); if (t.startsWith('ngx-decaf')) tags[t] = (tags[t] || 0) + 1; });
    return { url: location.pathname, tags, toasts: window.__toasts.slice(), text: (document.body.innerText || '').trim().length };
  });
  result[r] = { ...info, errors };
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(result, null, 1));
console.log('wrote', OUT, Object.keys(result).length);
```

Suggested home and shape:

- A new file under [bin](file:///home/demerson/development/saaskit/angular/bin), e.g. `route-probe.mjs`, plus a small compare script that diffs two outputs and prints OK/DIFF per route.
- A note in the testing skill [SKILL.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md).
- The route list derived from [AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts) instead of the hardcoded array.

Rules the script must document:

- Run from the repo root with `node --input-type=module < script.mjs`, or as a file inside the repo (L-178: ESM resolves `playwright` relative to the script location).
- Start the dev server with `setsid`, record the process GROUP and stop it with `kill -TERM -<pgid>`. Killing only the npx wrapper leaves `ng serve` running and saturates the CPU.
- Compare two runs taken from the SAME tree state. A baseline taken in a dirty checkout against an after taken in a clean worktree produced a false regression this session.

### 2. Final-tip gates not repeated on the branch tip

After the last commits these were not re-run on the tip. They passed in an isolated worktree before the final spec edits:

- `npm run lint` (0 errors expected, 13 warnings baseline).
- `npm run storybook:build` to a temp dir outside the repo.
- `npm run build:lib`, followed by `git restore` of the files it rewrites (`src/assets/core.css`, `bin/build-tools-assets.mjs`, `ng-package.json`, `tools/tsconfig.json`) and removal of `dist/`.

Also: READ and UPDATE of the handlers demo model were verified by specs only, not in the browser (no app route renders them).

### 3. Session lessons not recorded

Record them with the `learn` skill (never hand-edit `LESSONS.md`). Candidates, from the handoff section "Gotchas learned":

- Compare like with like (same tree state).
- Killing the npx wrapper does not stop `ng serve`: use `setsid` and kill the process group; check uptime and `pgrep -af "ng serve"` before trusting a suite run (three leaked servers pushed load to ~100 and produced ~19 unrelated 5-second timeouts).
- Angular signal inputs never call `ngOnChanges`.
- A renderer effect that tracks the signal it writes loops: separate input from loaded state.
- Diagnose with targeted probes (per-hook instance ids plus a spy on `renderSources`) before delegating.
- `.git` is read-only for Codex: tell it not to commit or stash.

## What currently stands in its place

Nothing. The probe lives only in the scratchpad of a past session; the gates and lessons are only mentioned in the handoff.

## What is blocked by its absence

The next engine change (notably the pending "move the render hook into the component's beforeInitialize" item) has no repeatable browser regression net.

## Suggested start

Item 1 first (it unblocks the next engine change), then 2, then 3.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
