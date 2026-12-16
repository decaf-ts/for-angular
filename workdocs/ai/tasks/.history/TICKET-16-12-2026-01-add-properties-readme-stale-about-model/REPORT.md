# REPORT — TICKET-16-12-2026-01 (add-properties README is stale about model-builder wiring)

**Base commit:** db75b4e373b691c2ce7f0a00940b248763f15d0f

## Playbook: small-fix

Route: ticket — the open artifact
`workdocs/ai/artifacts/TICKET-16-12-2026-01-add-properties-readme-stale-about-model.md` is the
source (not rewritten; the orchestrator archives it after review).

## Decision

Narrowest layer: `src/lib/components/add-properties/README.md` (lines 66-67, under
`## Gotchas (do not regress)`) owns the stale claim: "The component is not wired into
`DcfModelBuilderComponent`; the local model builder owns its own property editor."

Cause confirmed from code and git history:

- The README was written by `32342996` (2026-12-15 01:00:59 -0300), when the claim was true.
- The wiring landed later in `1b0a011a` (2026-12-15 03:35:52 -0300), and the README was not
  updated in that change:
  - `src/lib/components/builders/model/model-builder.component.ts:52` imports
    `DcfAddPropertiesComponent`; `:119` adds it to the component `imports`.
  - `src/lib/components/builders/model/model-builder.component.html:462-467` renders
    `<ngx-decaf-add-properties>` in the `component.model_builder.groups.ui_child_props` group:
    `[inputObject]="prop.uiChild?.props ?? {}"`, `[className]="theme.grid3"`,
    `[readonlyProperties]="['name', 'multiple']"`,
    `(objectBuildEvent)="updateUiChildProperties(i, $event)"`.
  - `src/lib/components/builders/model/model-builder.component.html:602-606` renders it in the
    `component.model_builder.groups.list_prop` group when `prop.ui.uilistpropOn === true`:
    `[inputObject]="prop.ui.uilistpropProps ?? {}"`, `[className]="theme.grid3"`,
    `(objectBuildEvent)="handleUiListPropProps(i, $event)"`.
- Neighboring README audit (`evidence/readme-audit.txt`): the only other "not wired"/"property
  editor" hit is `src/lib/components/utils/logo/README.md:67` (`collapsed` input not wired to
  `NgxMenuService`), which is unrelated and accurate (`collapsed = input<boolean>(false)` at
  `src/lib/components/utils/logo/logo.component.ts:66`; the component does not observe the menu).
  `src/lib/components/builders/model/README.md:75,110` already documents the embedded
  `ngx-decaf-add-properties`. No other component README carries the stale phrasing.

Fix shape: replace README lines 66-67 with one accurate wiring bullet naming
`DcfModelBuilderComponent`, the component and template files, and the two embedded uses; drop the
claim that the model builder owns its own property editor. One obvious shape; no proposals
subagent. No source code, behavior, public API or test changes.

No verification-surface run was made at planning time: the cause is evident in code and git
history (`small-fix` planner rule 1). The named proof is the doc-audit command carried in the
prompts: at base the doc-audit grep for the stale wiring phrase (see the prompts' fenced command)
returns `README.md:66`; after the fix it returns no match and the README cites the wiring files. No new test: markdown-only change, no spec reads READMEs
(`evidence/REPRO.md` is absent).

## Files to change

- src/lib/components/add-properties/README.md

## Baseline gates

Measured by the planner at base `db75b4e373b691c2ce7f0a00940b248763f15d0f` (logs in
`evidence/`):

- Scoped tests: `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts'`
  → 2 files, 45/45 tests passed (duration 6.07 s, exit 0; `evidence/baseline-spec.txt`).
- Typecheck lib: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0
  (`evidence/baseline-tsc-lib.txt`).
- Typecheck spec: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0
  (`evidence/baseline-tsc-spec.txt`).
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/baseline-lint.txt`).

Full suite, builds, Storybook and docs generation not run: documentation-only change. No dev
server or browser check needed (no UI surface change).

Sequencing: sequential (one implementer, one commit).

## Complexity

1/10 — one markdown file (README lines 66-67 replaced with the verified wiring statement),
documentation-only, zero source behavior change, no public API, data migration or one-way door,
no regression risk.

## Tokens

- planner: not available
- implementer: not available

## Resolution

**What was changed, at which layer, why that layer.** `src/lib/components/add-properties/README.md`
lines 66-67 (the `## Gotchas (do not regress)` bullet) replaced with the accurate wiring statement:
`DcfModelBuilderComponent` embeds this component for its two property-editing surfaces, citing
`model-builder.component.ts` (import at line 52, standalone `imports` at line 119) and
`model-builder.component.html` (rendered at lines 462 and 602), describing both embedded uses
(child-model extra props via `updateUiChildProperties`; `uilistprop` extra props when
`prop.ui.uilistpropOn === true` via `handleUiListPropProps`), and stating the builder delegates
these surfaces here. Layer per the planner `## Decision`: the README is the only stale artifact;
the wiring source (verified this run — the cited bindings match the template byte for byte) and
`src/lib/components/builders/model/README.md` are already correct and untouched.

**Proof — before (red).** The named doc-audit command run before the edit; output verbatim
(also in `evidence/doc-audit-before.txt`):

```
src/lib/components/add-properties/README.md:66:- The component is not wired into `DcfModelBuilderComponent`; the local model builder owns its
exit=0
---
src/lib/components/utils/logo/README.md:67:- **`collapsed` is an input, not wired to `NgxMenuService`** — the consumer passes the rail
src/lib/components/add-properties/README.md:66:- The component is not wired into `DcfModelBuilderComponent`; the local model builder owns its
src/lib/components/add-properties/README.md:67:  own property editor.
```

The second grep shows the only other hit is `logo/README.md:67` — unrelated and accurate
(verified accurate at planning; not touched).

**No new test:** markdown-only change, no spec reads READMEs, per playbook step 1 ("no cheap path
→ no new test, and say why in REPORT.md"). A prose contract has no runnable assertion; the doc
audit is the proof, per the planner Decision.

**Proof — after (green).** Post-edit gates, one at a time (full logs in `evidence/`):

1. Doc audit (`evidence/doc-audit-after.txt`):
   - `grep -rn 'not wired into \`DcfModelBuilderComponent\`' src/lib/components --include=README.md` → no matches, exit 1 ✓
   - `grep -n -e 'model-builder.component.ts' -e 'model-builder.component.html' src/lib/components/add-properties/README.md` → lines 67-68 (the new wiring citation) ✓
   - `grep -n 'own property editor' src/lib/components/add-properties/README.md` → no matches, exit 1 ✓
   - `git diff --check` → exit 0 ✓
   - `git diff --stat -- src/lib/components/add-properties/README.md` → only this file, +9/-2 ✓
2. Scoped tests (`npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts'`,
   after the pgrep lock; `evidence/after-spec.txt`): **2 files, 45/45 passed**, duration 5.76 s,
   exit 0 (baseline 45/45).
3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (`evidence/after-tsc-lib.txt`).
4. `npx tsc -p tsconfig.spec.json --noEmit` → exit 0 (`evidence/after-tsc-spec.txt`).
5. `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/after-lint.txt`).

**Commit:** `891f0385` — `DECAF-26 docs(add-properties): document model-builder wiring in README`,
only `src/lib/components/add-properties/README.md` staged (explicit pathspec), `Status: in review`,
no attribution lines. Lefthook's graphify job ran in the hook (no manual `graphify update` needed).

**Changed files:**

- `src/lib/components/add-properties/README.md` — gotcha bullet lines 66-67 replaced (committed).
- `workdocs/ai/tasks/.../REPORT.md` — this completion report appended (flow folder, uncommitted).
- `workdocs/ai/tasks/.../evidence/doc-audit-before.txt`, `doc-audit-after.txt`, `after-spec.txt`,
  `after-tsc-lib.txt`, `after-tsc-spec.txt`, `after-lint.txt` — gate logs (flow folder, uncommitted).

**Deviations:** none — all writes stayed inside the allowed scope; no `.ts`/`.html`/`.scss` touched;
no build, dev server, browser check or screenshot.

**Flagged decisions:** none.

**Documented symbols touched:** none (documentation-only README change; no code symbols changed).

STATUS: DONE
