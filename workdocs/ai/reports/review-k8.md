# Review k8 — terminal emulator (Task 1) and checkbox switch size (Task 2)

Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_control-size-tokens`.
Head under review: `87e2c58d` (Task 1 `eca5c181..87e2c58d`, Task 2 `d551c44a`) plus reviewer docs
commit `d049a2b` (comment-only). Uncommitted `src/app/AppRoutes.ts`, `src/app/pages/**` deletions
and `src/assets/core.css` excluded per the task page.

## Sensitive data

None found in either diff (manual scan of every added line; package-lock adds only registry URLs and
integrities; no credentials, tokens, keys, connection strings, hosts, PII or client data).
`workdocs/ai/project/secret-allowlist.md` does not exist. Commit messages carry no attribution line.

## Task 1 — Terminal emulator (`eca5c181`, `f15a10dc`, `ee65dcd6`, `d555422c`, `87e2c58d`)

### Gates run at the head

- `npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts' --include='stories/terminal/terminal-emulator.stories.spec.ts' --include='terminal/components/terminal-surface/**/*.spec.ts' --include='terminal/components/terminal-question/**/*.spec.ts' --include='terminal/components/terminal-approval/**/*.spec.ts'` -> 5 files, 61 tests passed (emulator 19, surface 14, question 13, approval 12, story contract 3; Duration 5.45 s).
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0.
- `rtk proxy npm run lint` -> "All files pass linting."
- `SKIP_LIB_CSS=1 npm run build:lib` -> Built Angular Package, 30.9 s; `import('@xterm/xterm')` and `import('@xterm/addon-fit')` stay external dynamic imports; `dist/lib/package.json` carries `^6.0.0` / `^0.11.0` peer deps with `optional: true`; xterm CSS and cursor rules in the terminal bundle. (`SKIP_LIB_CSS=1` because `src/assets/core.css` is the owner's uncommitted file.)
- `npm run check:lib-css` -> `FAIL src/assets/core.css (committed 231881 bytes, fresh 232195 bytes)` (expected, flagged by planner as owner action).
- `npm ls @xterm/xterm @xterm/addon-fit` -> `@xterm/xterm@6.0.0`, `@xterm/addon-fit@0.11.0`, exit 0; `npm ls --depth=0` exit 0; `package-lock.json` diff in `eca5c181` is +19 / -0 (nothing removed; the npm "removed 108 packages" message left no missing package).
- Code-reviewer scripts on `d551c44a..87e2c58d`: pr_analyzer complexity 5, no critical/high risks (1 medium: `any` in `terminal-emulator.stories.spec.ts`); review_report_generator 95/100 APPROVE. `code_quality_checker` 78.3/C is structural heuristics only (long methods / file size) — note, not a finding.

### Live scenario (Storybook `npm run storybook`, started for the review and stopped by PID)

Evidence: `workdocs/ai/tasks/TICKET-21-12-2026-04-terminal-emulator-component-based-on-dsh/evidence/review-head-live.md` and `review-head-*.png`.

1. `.xterm` inside `[data-terminal-emulator]`, textarea `aria-label="Terminal"` — PASS.
2. Typing emits `dataEvent` `{ data: "l", typed: true }`, `{ data: "s", typed: true }` — PASS.
3. `write()` renders `$ npm run test:fast` / `12 passed`; `reset(snapshot)` renders `restored screen`; CustomLimits emits `{cols:80,rows:18}` at 1280 (clamped to maxCols 80), no event when height changes without grid change, `{cols:24,rows:18}` at 390 — PASS.
4. In-canvas toggle repaints dark -> light -> dark (`oklch(0.21 0.034 264.665)` background, `oklch(0.967 0.003 264.542)` foreground, `.xterm-scrollable-element` same) — PASS.
5. Keyboard walk: textarea `Tab` -> "Following control", `Shift+Tab` -> textarea, `Tab` again leaves — PASS.
6. Stubbed import failure: proven by the spec (`unavailable`, `role="status"` "Terminal emulator unavailable.", no textarea, write/reset inert) — PASS.

### Refusing finding

**Blocker/Major — read-only mode never fits the grid and never emits `resizeEvent`; the terminal renders the default 80×24 grid clipped in the container.**

- File: `src/terminal/components/terminal-emulator/terminal-emulator.component.ts:405`
  (`if (!this.writable() || node.clientWidth === 0 || node.clientHeight === 0) return;`).
- Repro at the head (Storybook `libraries-terminal-emulator--read-only`, Playwright probe):
  - 1280×720: container `[data-terminal-emulator-screen]` 1248×288 (`overflow: hidden`),
    `.xterm-screen` and `.xterm-rows` 672×384 (24 rows, default 80×24), rows bottom 409 > container
    bottom 304 -> bottom rows clipped. `aria-label="Terminal"`, active element `BODY` (focus skip is
    expected).
  - Resize viewport to 800×600: container 768×288, `.xterm-screen` stays 672×384, `resizeEvent`
    actions `[]`.
- Required output: `## Decision` item 1 binds resize to `FitAddon.proposeDimensions()`, clamped to
  `maxCols`/`maxRows`, ignored below 2 cols / 1 row, emitted only on grid change — no writable
  condition; read-only mode only disables stdin and skips forced focus. Live scenario pass predicate
  3 expects `resizeEvent` on frame resize. The dsh reference skips fitting only because it resizes
  to the server-provided `cols`/`rows` in non-writable mode (`terminal.tsx` effect), a fallback this
  component does not have (it dropped the `state.info` resize). A read-only host (agent-owned
  terminal) therefore shows a clipped default grid and never learns the grid size.
- Fix note: the component README currently documents the skip ("Fitting is skipped while `writable`
  is false or the screen has no size.") — update the README together with the code; add a spec case
  that read-only still fits and emits `resizeEvent`.

### Notes (non-refusing)

- `terminal-emulator.stories.spec.ts` uses `any` in `argsOf`/`metaArgs` (script medium `loose_type`); minor typing nit.
- i18n: `agent.terminal.emulator.label` / `agent.terminal.emulator.unavailable` are not in the
  `en`/`pt` catalogs; English fallbacks are used through `AgentTranslateFallbackPipe` per the
  planner's flagged decision (consistent with sibling terminal components). Flagged decision stays
  for the orchestrator.
- `component.ts` private `resolvedLabel` duplicates the pipe fallback rule (`translated === key ?
  fallback : translated`) — flagged decision, fine.
- README is 126 lines (skill suggests 60–120); negligible.
- Planner/implementer flagged decisions confirmed for the orchestrator: xterm install; class-map
  `theme` property; `scrollback` default 1000; artifact stays in `artifacts/` until orchestrator
  archive; `ViewEncapsulation.None`; `font-mono!` + font inheritance; accessible name resolved in
  TS; `@use "@xterm/xterm/css/xterm.css"`; "Following control" story button; `src/assets/core.css`
  not regenerated (owner must run `npm run build:lib-css`).

### Documentation fixed by the reviewer

- `DOC FIXED: src/terminal/components/terminal-emulator/terminal-emulator.component.ts:210` —
  `ngOnDestroy` JSDoc claimed the reference teardown order (IME, resize observer, gesture
  listeners, ...) while the code removes gesture listeners, resize observer, IME, data, cursor,
  palette, xterm. Reworded to match the implementation (comment only). Commit `d049a2b`
  (`DECAF-26 docs(terminal): align emulator teardown JSDoc with disposal order`), no push.
  Re-ran `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` (exit 0) and
  `rtk proxy npm run lint` ("All files pass linting.").

### Task 1 verdict: CHANGES REQUESTED

## Task 2 — Checkbox switch size (`d551c44a`, 3 files: theme.ts, README.md, component spec)

Diff is 3 files (≤ 4), scoring scripts skipped per the review method; manual sensitive-data scan run
(none).

### Gates run at the head

- `npm run test:fast -- --include='lib/components/form-elements/checkbox/**/*.spec.ts' --include='lib/components/form-elements/radio/**/*.spec.ts'` -> 2 files, 92 tests passed (checkbox 43, radio 49).
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0.
- `rtk proxy npm run lint` -> "All files pass linting."
- `npm run check:lib-css` -> FAIL on `src/assets/core.css` (fresh 232195 vs committed 231881); the
  new utilities (`font-mono!`, `w-[calc(2*var(--dcf-control-height)-0.5rem)]`,
  `size-[calc(var(--dcf-control-height)-0.5rem)]`) are only in the fresh build until the owner runs
  `npm run build:lib-css` on their uncommitted file (flagged decision, owner action — note, not a
  code finding).

### Live verification (`for-angular-form-elements-checkbox--switches`)

- Desktop 1280 light/dark: `--dcf-control-height` 2.25rem; track 64×36; knob 28×28 at (20,20) -> 4 px gaps; label 14 px; `scrollWidth === clientWidth === 1280`.
- Narrow 390: `--dcf-control-height` 2.75rem; track 80×44; knob 36×36 at (20,20); checked knob right gap 4 px, top/bottom 4 px; label 16 px; `scrollWidth === clientWidth === 390`.
- Dark palette applies (label color changes to `oklch(0.872 0.01 258.338)`); radio reuses the same
  slots and its 49 tests pass.
- Evidence screenshots: `evidence/review-head-switch-*.png`.

### Notes

- The new spec test asserts the token-derived class strings through the theme and rendered DOM; it
  mirrors the theme constants but follows the repository's theme-contract test convention and also
  forbids the old fixed pins — acceptable.
- `src/assets/core.css` stale (owner action above).

### Documentation fixed by the reviewer

None needed (README and `theme.ts` JSDoc updated in the commit).

### Task 2 verdict: APPROVED

## Fix round 1 — incremental diff `d049a2bd..c213d17f` (read-only fit and resizeEvent)

Commit `c213d17f` (`DECAF-26 fix(terminal): fit the grid and emit resizeEvent in read-only mode`,
`Status: in review`). Diff: 3 files, +33/-7:
`terminal-emulator.component.ts` (`fitScreen` drops the `!this.writable()` guard; `applyWritable`
always calls `fitScreen()`), `terminal-emulator.component.spec.ts` (+1 case proving read-only fit,
`resizeEvent` and toggle true -> false still treating read-only; 20 emulator tests),
`README.md` (resize contract and testing note no longer claim fitting is skipped when read-only).

Re-ran at the head:
- `npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts' --include='stories/terminal/terminal-emulator.stories.spec.ts' --include='terminal/components/terminal-surface/**/*.spec.ts' --include='terminal/components/terminal-question/**/*.spec.ts' --include='terminal/components/terminal-approval/**/*.spec.ts'` -> 5 files, 62 tests passed (emulator 20, story contract 3, surface 14, question 13, approval 12; Duration 5.38 s).
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0.
- `rtk proxy npm run lint` -> "All files pass linting."
- Live probe (`libraries-terminal-emulator--read-only`, Storybook started for the check and stopped by PID; screenshot `evidence/review-head2-read-only-desktop-light.png`):
  - 1280×720: `.xterm-screen` and `.xterm-rows` 1227×288 (18 rows) inside the 1248×288 container, no clipping; `resizeEvent [{"cols":146,"rows":18}]`; `aria-label="Terminal"`, active element `BODY`, `disableStdin` true (expectation in spec).
  - 800×600: `.xterm-screen` 748×288, `resizeEvent [{"cols":89,"rows":18}]` added.
  - Back to 1280×720: `resizeEvent [{"cols":146,"rows":18}]` added.
  - Console: only the Storybook favicon 404.

Refusing finding resolved. No new issues in the incremental diff; no documentation fix needed (README and
spec description updated in the fix commit). Task 1 verdict: **APPROVED**. Task 2 stays **APPROVED**.
Overall verdict: **APPROVED**.

## Token report (reviewer)

- reviewer: not available
