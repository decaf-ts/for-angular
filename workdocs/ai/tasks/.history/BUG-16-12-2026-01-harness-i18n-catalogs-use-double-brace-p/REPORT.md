# REPORT — BUG-16-12-2026-01 (harness i18n catalogs use double-brace placeholders outside harness.ai.providers)

**Base commit:** 6dab94c4e9c09377a862b97d164380aa41b5cf9f

## Playbook: small-fix

Route: bug (the open artifact
`workdocs/ai/artifacts/BUG-16-12-2026-01-harness-i18n-catalogs-use-double-brace-p.md`
is the source, not rewritten).

## Decision

Narrowest layer: the two library i18n catalogs, `src/lib/i18n/data/en.json` and
`src/lib/i18n/data/pt.json`, own the placeholder syntax. The global `I18nParser`
(`src/lib/i18n/Loader.ts:226-238`) delegates interpolation to decaf `sf()`
(`node_modules/@decaf-ts/logging/lib/esm/text.js:148-166`), whose pattern object
branch replaces the literal token `{key}` via `new RegExp("\\{" + key + "\\}")`
with no whitespace trimming. All 25 double-brace keys (`{{param}}`) in each
catalog therefore render their outer braces literally (`{value}`), and the one
spaced key (`harness.studio.hierarchy.delete.prompt`, `{{ name }}`) keeps both
braces and spaces. Replace `{{param}}` with `{param}` in all 25 keys in BOTH
catalogs; the spaced key becomes `{name}` (no inner spaces — `{ name }` would
still not interpolate).

Guard: extend the existing double-brace guard in
`src/harness-ui/ai/i18n.spec.ts:108-115` from the flattened `harness.ai` subtree
to the full flattened `en` and `pt` catalogs (both have 2231 strings, 25
offending values each; 0 under `harness.ai`). The regex `/\{\{|\}\}/` leaves
the intentional `${credential:NAME}` literals untouched (single braces),
verified at `en.json:1563,1592,2711` and `pt.json:1563,1592,2711`. Add an
interpolation assertion using the real `I18nParser` on
`harness.studio.hierarchy.delete.prompt` (en/pt) with `{ name: 'Agent' }`, so
the spaced-placeholder normalisation is proven by behaviour, not only by the
brace scan.

No proposals subagent: one obvious shape (catalog placeholder typo/convention
mismatch, one mechanism, 3 files).

## Files to change

- src/lib/i18n/data/en.json
- src/lib/i18n/data/pt.json
- src/harness-ui/ai/i18n.spec.ts

## Baseline gates

Measured by the planner at base `6dab94c4e9c09377a862b97d164380aa41b5cf9f`
(log in `evidence/baseline-gates.md`):

- Scoped tests: `npm run test:fast -- --include='harness-ui/ai/i18n.spec.ts'`
  → 1 file, 8/8 tests passed (Vitest duration 6.52 s).
- Spec typecheck: `npx tsc --noEmit -p tsconfig.spec.json` → exit 0.
- Lint: `rtk proxy npm run lint` → exit 0, all files pass.

No verification-surface run was made at planning time: the cause is evident in
code and the narrow test is the proof (`small-fix` planner rule);
`evidence/REPRO.md` is absent. Full suite not run (local copy change).

Sequencing: sequential (one implementer, one commit).

## Complexity

2/10 — three files: 50 catalog string substitutions (25 keys x 2 locales) plus
one spec guard extension and one `I18nParser` interpolation assertion; no public
API, data migration or one-way door; regression risk limited to harness/model
builder screens that render those keys.

## Tokens

- planner: not available

## Resolution

Fixed at the layer the `## Decision` names: the two library catalogs
`src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json` own the placeholder
syntax. All 25 keys per locale had every `{{param}}` replaced with `{param}`
(50 line edits per file, confirmed `0` remaining `{{` in either file); the one
spaced key `harness.studio.hierarchy.delete.prompt` became `{name}` WITHOUT
inner spaces, because `sf()` builds `new RegExp("\\{" + key + "\\}")` with no
whitespace trimming. Wording, punctuation, quotes and spacing are otherwise
identical; `src/assets/i18n/**` untouched; the intentional `${credential:NAME}`
literals (single braces) untouched and passing.

`src/harness-ui/ai/i18n.spec.ts` gained (existing constants/tests untouched):
- `CATALOG_EN`/`CATALOG_PT` full-catalog flattened constants (existing `flatten`).
- Whole-catalog double-brace guard collecting offending dotted keys per locale
  and asserting `[]` (`/\{\{|\}\}/`; single-brace `${credential:...}` passes).
- Interpolation regression test through the production `I18nParser`
  (`src/lib/i18n/Loader`) asserting `Delete "Agent" and all of its nodes? This
  cannot be undone.` (en) and `Eliminar "Agent" e todos os seus nós? Esta ação é
  irreversível.` (pt) — expected literals independent of the catalog edit.

How it meets `## Decision`: exactly the decision's three moves (both catalogs,
spaced-key normalization, whole-catalog guard + parser assertion), no more.

### Proof output

- BEFORE: the scoped red run could not execute — the app build failed on a
  PARALLEL task's in-flight uncommitted edit
  (`src/app/models/ngx-providers.spec.ts:103` referenced `SteppedForm` before
  its import existed; their file, left untouched). Verbatim compile error and
  the equivalent red proof through the production `sf()` (25 offenders per
  locale; unsubstituted `Delete "{{ name }}"…` from both catalogs) are in
  `evidence/gates.md`. The unfixed behavior was ALSO seen live in the browser
  (BEFORE screenshot): `Delete "{{ name }}" and all of its nodes? This cannot
  be undone.`
- AFTER: `npm run test:fast -- --include='harness-ui/ai/i18n.spec.ts'` →
  10/10 passed; `npx tsc --noEmit -p tsconfig.spec.json` → no errors;
  `rtk proxy npm run lint` → all files pass. Browser AFTER:
  `Delete "Operations Pod" and all of its nodes? This cannot be undone.` Full
  command/output log in `evidence/gates.md`.

### Changed files

- `src/lib/i18n/data/en.json` — 25 keys, `{{param}}` → `{param}` (spaced key → `{name}`).
- `src/lib/i18n/data/pt.json` — same 25 keys.
- `src/harness-ui/ai/i18n.spec.ts` — +2 catalog constants, +2 tests.

### Deviations

- The red step ran through production `sf()` (node, against the unfixed
  catalogs) plus a live BEFORE browser check instead of a failing scoped Vitest
  run, because the scoped runner was compile-blocked by another task's
  in-flight file. The expected values are independent literals, so the red is
  genuine; the compile blockage and its verbatim output are recorded in
  `evidence/gates.md`.
- BEFORE screenshots cover the deterministic primary state at 1280 light only
  (one catalog revert/restore cycle); AFTER covers 1280/390, light/dark.

### Flagged decisions

None — the planner's `## Decision` covered every choice; nothing ambiguous arose.

### Frontend report (complement)

- Reference Map: target = the 25 catalog keys + `src/harness-ui/ai/i18n.spec.ts`;
  analog = `src/lib/i18n/data/en.json:1131` / `pt.json:1131` (`Remove option
  {option}` — the repo's correct single-brace convention); kit primitives used =
  none (copy-only fix, no styles/tokens touched); repository rules applied =
  `decaf-angular-component` SKILL.md i18n row (single-brace convention,
  BUG-18-11-2026-01 family), `decaf-angular-testing` scoped-gate chain;
  gaps = none found.
- Deviations from the analog: none — the fix makes the 25 keys match the analog convention exactly.
- Quality checklist: decoration n/a (data-only change); UX states — verified
  (BEFORE/AFTER delete-confirm text, 4 AFTER shots, keyboard walk: native
  buttons `tabindex=0`, Enter activation shows the interpolated confirm);
  accessibility — not checked beyond the keyboard walk (copy-only change, no
  DOM/aria/contrast change).
- Screenshots: paired in `workdocs/ai/reports/bug-16-12-2026-01-shots/`
  (`before-hierarchy-delete-1280-light.png` vs `after-hierarchy-delete-*-…`,
  1280/390 light+dark). Not visually verified states: `/harness/board`
  moveRejected, `/harness/workspaces` created, `/harness/projects` editNamed +
  workspace confirms, `/builders/model` build_success, `/harness/memory-skills`
  titles/summary — check these if desired; each needs a specific
  interaction/error state to trigger, and the whole-catalog guard + parser test
  cover their interpolation.
- Kit findings worth a ticket: none.

### Documented symbols

none — no JSDoc-bearing symbol changed (data files and one spec; no public API touched).

## Tokens

- implementer: not available
