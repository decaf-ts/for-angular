# REPORT — BUG-15-12-2026-03 (planner)

**Base commit:** 920db8f379df8da4c5c6a18e025da7ec6b1229a0

## Playbook: bug-fix

Source: `/home/demerson/.claude/skills/skt-teams/references/playbooks/bug-fix.md`.
Route: bug/ticket route, task folder
`workdocs/ai/tasks/BUG-15-12-2026-03-scoped-panel-contrast-spec-fails-on-form/`.
Open artifact (source, never duplicated or rewritten):
`workdocs/ai/artifacts/BUG-15-12-2026-03-scoped-panel-contrast-spec-fails-on-form.md`.
Work runs sequentially in place, one file, no batching.

## Hypotheses

- **H1 — Prettier reformatted the token declarations, breaking an exact-string assertion.** Kept.
  `git show 75caca45 -- src/harness-ui/theme/_tokens.scss` shows the `*-strong` declarations moved
  from one line to Prettier's multi-line `color-mix(\n in srgb, ...\n)` form. The spec's
  `declarationValue()` collapses whitespace to single spaces, yielding `color-mix( in srgb, ... )`,
  while line 89 asserts the literal `color-mix(in srgb,`. Reproduced at base (see
  `evidence/REPRO.md`).
- **H2 — A token value or alias is actually missing/wrong.** Dropped. `_tokens.scss` still defines
  all four aliases with the 55% mix, the base alias and `--dcf-alias-text-primary`; only whitespace
  changed in `75caca45`.
- **H3 — The spec reads a different file or stale generated CSS.** Dropped. The spec resolves
  `../theme/_tokens.scss` from `src/harness-ui/projects/` and reads the current source; the
  received value is the current formatted declaration.

## Decision

**Normalize CSS whitespace in the test boundary (`declarationValue()` in
`src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts`) so the contract assertions tolerate
Prettier's multi-line `color-mix()` formatting.** The helper already collapses all whitespace to
single spaces; extend that normalization to whitespace immediately inside parentheses (or make the
`color-mix` assertion whitespace-tolerant), leaving all four strong aliases, their 55%/base/foreground
checks and the `CanvasText` alias checks intact. Do not change token values or assertions' intent.

Rejected alternatives:

- **Restore the SCSS to single-line declarations:** would be undone by the next `npm run format`.
  `.scss` is intentionally formatted by Prettier (`package.json` `format` includes scss;
  `.prettierrc` printWidth 100). The `core.css` incident was an exemption for a generated minified
  build artifact, not a precedent for hand-authored source SCSS.
- **Exclude the file from Prettier:** fights the repository formatting policy, adds a file-specific
  ignore, and leaves `format:check` diverging from the format script.
- **Weaken assertions:** keep the checks strict; only whitespace normalization/tolerance changes.

One obvious shape after the precedence check; the proposals subagent step was skipped. File count:
1 (`src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts`). Regression risk: low, local to
the spec helper.

## Complexity

- Score: 1
- Justification: one test file changed, no one-way doors, no public API or shared runtime change;
  only the local spec helper and its token assertions are affected.

## Implementer completion

**Commit:** `52dcf29b` (`DECAF-26 fix(harness-ui): normalize color-mix whitespace in contrast spec`), spec file only.

**Changed files:** `src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts`. `declarationValue()`
now also strips whitespace just inside parentheses. A JSDoc block was added to it (description, params,
return, throws). No other assertion, token value or file changed.

**Failing test first:** skipped. The failing assertion already exists at base and is the reproduction
(`evidence/REPRO.md`, broken state, `before-test.log` / `baseline-broad.log`). No new test added: none
was needed.

**REPRO before (verbatim, from `evidence/REPRO.md`):**

```
AssertionError: expected 'color-mix( in srgb, var(--dcf-alias-b…'
to contain 'color-mix(in srgb,'
Expected: "color-mix(in srgb,"
Received: "color-mix( in srgb, var(--dcf-alias-brand-accent) 55%, var(--dcf-alias-text-primary) )"
```

Specific spec: `Tests 1 failed | 10 passed (11)`. Broad: `Test Files 1 failed | 62 passed (63)`, `Tests 1 failed | 823 passed (824)`.

**REPRO after (same commands, saved as `evidence/after-scoped.log` and `evidence/after-broad.log`):**

- Specific spec: `Test Files 1 passed (1)`, `Tests 11 passed (11)`, exit 0.
- Broad `harness-ui/**/*.spec.ts` + `rich-content-channel.contract.spec.ts`: `Test Files 63 passed (63)`, `Tests 824 passed (824)`, exit 0.

**Gates:** `npx tsc -p tsconfig.app.json --noEmit` exit 0; `npx tsc -p tsconfig.spec.json --noEmit` exit 0;
`rtk proxy npm run lint` exit 0 (0 errors, 2 warnings).

**Deviations and flags:**

- Lint warnings are in `src/gen-ui/components/genui-node/genui-node.component.ts` (line 110 `no-explicit-any`,
  line 111 unused eslint-disable). Not touched by this task, present before the change. Needs a bug or
  ticket in `workdocs/ai/artifacts/`; not filed here because it is outside `## Files to change`.
- The first commit attempt (`ee8ba80`) swept in the pre-staged `graphify-out/` files. It was replaced by
  `52dcf29b` via `commit-tree` on the same parent. `ee8ba80` is not on the branch and was never pushed.
  The pre-existing staged `graphify-out/` index state was left as it was found.
- The artifact and the task folder remain untracked, as the orchestrator expects.

**Documented symbols:** `declarationValue` (JSDoc added).

## Tokens

planner: input 296715, output 17870, cache read 941290, cache write not available, cost not available (session-usage.py, DeepSeek via claudep)
implementer: input 26, output 13075, cache read 1389742, cache write 129895, cost not available (session-usage.py, haiku subagent)
reviewer: input 190735, output 14459, cache read 2274304, cache write not available, cost not available (session-usage.py, glm-5.3-flash via claudez)

STATUS: DONE
