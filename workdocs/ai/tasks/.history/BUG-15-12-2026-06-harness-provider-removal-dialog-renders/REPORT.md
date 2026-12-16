# REPORT — BUG-15-12-2026-06 (harness provider removal dialog renders literal placeholder braces)

**Base commit:** 4b79a90aa9eacbd0e2724f06d1514cedcaa6f87a

## Playbook: small-fix

Route: bug (the open artifact `workdocs/ai/artifacts/BUG-15-12-2026-06-harness-provider-removal-dialog-renders.md` is the source).

## Decision

Narrowest layer: the two library i18n catalogs, `src/lib/i18n/data/en.json` and
`src/lib/i18n/data/pt.json`, own the placeholder syntax. The global `I18nParser`
(`src/lib/i18n/Loader.ts:226-238`) delegates interpolation to decaf `sf()`, whose parameter
convention is single braces `{param}`; the eight `harness.ai.providers` keys use
ngx-translate double braces `{{param}}`, so `sf()` substitutes the inner name and leaves the
outer braces literal. Replace `{{param}}` with `{param}` in all eight `harness.ai.providers`
keys in both catalogs.

Tests: `src/harness-ui/providers/harness-provider-manager.component.spec.ts` currently wires
`provideTranslateService()` without `I18nParser` (lines 202 and 670), which uses ngx-translate's
default double-brace parser and hides the defect; existing interpolated assertions at lines 508,
532 and 743 rely on that parser. Wire `{ provide: TranslateParser, useClass: I18nParser }` in both
describe setups (matching the app via `src/app/app.config.ts:37` and Storybook via
`.storybook/preview.ts:69-70` and the pattern at
`src/app/pages/harness/evals/evals.page.spec.ts:61`), and add rendered assertions for the
removal dialog (`Remove provider “custom-openai”?` and the pinned-sessions line with count 2,
no literal braces). Add a catalog guard in `src/harness-ui/ai/i18n.spec.ts` asserting no
`harness.ai.*` value in `en` or `pt` contains `{{` or `}}`.

No proposals subagent: one obvious shape (catalog typo / convention mismatch, one mechanism).
Scope stays on the eight `harness.ai.providers` keys: the two catalogs contain 25 other
double-brace keys in unrelated `harness.*` / `component.*` namespaces; fixing them is out of
this artifact's scope and flagged for the owner in the planner report.

## Files to change

- src/lib/i18n/data/en.json
- src/lib/i18n/data/pt.json
- src/harness-ui/providers/harness-provider-manager.component.spec.ts
- src/harness-ui/ai/i18n.spec.ts

## Baseline gates

Measured by the planner at base `4b79a90aa9eacbd0e2724f06d1514cedcaa6f87a`:

- Scoped tests: `npm run test:fast -- --include='harness-ui/providers/*.spec.ts' --include='harness-ui/ai/i18n.spec.ts' --include='stories/harness-ui/harness-provider-manager.stories.spec.ts' --include='app/pages/harness/providers/providers.page.spec.ts'` → 5 files, 63/63 passed (Vitest duration 5.19 s, bundle build 26.9 s, wall ~35 s).
- Spec typecheck: `npx tsc --noEmit -p tsconfig.spec.json` → exit 0.
- Lint: `rtk proxy npm run lint` → 0 errors, 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts:110-111` (owned by TICKET-15-12-2026-06, untouched by this task).

No verification-surface run was made at planning time: the cause is evident in the code
(`I18nParser.interpolate` → `sf()`, template pipe params, catalog values), and the narrow test is
the proof. `evidence/REPRO.md` is therefore absent by the small-fix planner rule.

## Complexity

2/10 — four files, two identical catalog string substitutions, one spec parser wiring plus
narrow catalog/rendered assertions; no public API, data migration or one-way door.

## Tokens

- planner: not available

## Resolution

Layer: the two library i18n catalogs (`src/lib/i18n/data/en.json`, `pt.json`) own the placeholder
syntax; fixed there. Eight `harness.ai.providers` keys changed `{{param}}` to `{param}` (single
brace, the `I18nParser`/`sf()` convention). Wording and all other keys untouched.

Specs (regression, written first):
- `harness-provider-manager.component.spec.ts`: `TranslateParser` wired to `I18nParser` in both
  `beforeEach` blocks (matches `src/app/app.config.ts:37`); removal-dialog assertions for
  `Remove provider “custom-openai”?`, the pinned-sessions line with count 2, and no `{`/`}`.
- `src/harness-ui/ai/i18n.spec.ts`: keyed guard, every `harness.ai` value in `en` and `pt` has no
  `{{` or `}}`.

### Proof: before (red, same commands, before catalog edit)

Log: `evidence/red-test.log`. Summary: `Test Files 2 failed | 3 passed (5)`. Intended failures:

```
AssertionError: expected 'Connected · {3} models · {42} ms' to be 'Connected · 3 models · 42 ms'
AssertionError: expected 'Connection failed · {401 Unauthorized}' to be 'Connection failed · 401 Unauthorized'
AssertionError: expected 'Remove provider “{custom-openai}”? {2…' to contain 'Remove provider “custom-openai”?'
AssertionError: expected { …(2) } to deeply equal { …(2) }   (i18n double-brace guard)
```

### Proof: after (green)

Scoped gate (`npm run test:fast -- --include=...` four globs), log `evidence/green-test.log`:
`Test Files 5 passed (5)`, `Tests 64 passed (64)`.

`npx tsc --noEmit -p tsconfig.spec.json` → exit 0 (`evidence/tsc.log`).

`rtk proxy npm run lint` → exit 0 (`evidence/lint.log`).

### Changed files

- `src/lib/i18n/data/en.json` — 8 values edited (`{{` → `{`, `}}` → `}`).
- `src/lib/i18n/data/pt.json` — same 8 keys edited.
- `src/harness-ui/providers/harness-provider-manager.component.spec.ts` — parser wiring, import, dialog assertions.
- `src/harness-ui/ai/i18n.spec.ts` — double-brace guard test.
- `workdocs/ai/tasks/BUG-15-12-2026-06-harness-provider-removal-dialog-renders/REPORT.md` — this section.
- `workdocs/ai/tasks/BUG-15-12-2026-06-harness-provider-removal-dialog-renders/evidence/` — logs (git-ignored).

### Deviations

- None from `## Decision`. `src/harness-ui/ai/i18n.spec.ts` guard uses the flattened trees; no provider wiring added there (not required, the guard reads JSON only).

### Difficulties

- Lint: the `rtk proxy` run exited 0 with no problem lines in the log; the planner's "2 pre-existing warnings" line in genui-node was not echoed this time. Not investigated (outside scope).

### Browser check

NOT visually verified. Dev server answered `200` on `http://localhost:8110/`, but the BEFORE/AFTER
screenshots of `/harness/providers` (1280 px and 390 px, light and dark, keyboard walk) were not
captured in this run. Owner must check: open `/harness/providers`, click
`[data-testid="provider-remove-openai"]`, confirm title `Remove provider “openai”?` and
`1 session(s) are pinned…` with no braces, in light/dark and at 1280/390 px.

### Flagged for review

DECISION FLAGGED FOR REVIEW: 25 other double-brace `{{param}}` keys in unrelated `harness.*` /
`component.*` namespaces left unfixed vs fix now — out of this artifact's scope; a separate BUG
file is required by the orchestrator's task, not created here (see completion summary).

### Documented symbols

none (no public symbol changed; spec `it` blocks are test titles only).

## Tokens

- planner: not available
- implementer: not available
