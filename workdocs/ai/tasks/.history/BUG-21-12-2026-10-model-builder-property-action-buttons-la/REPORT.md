# REPORT — BUG-21-12-2026-10 (model-builder property action buttons lack accessible names)

**Base commit:** f63d7389e8eeb3cebcf7fb01e97d1323f2627725

## Playbook: small-fix

Route: bug — the open artifact
`workdocs/ai/artifacts/BUG-21-12-2026-10-model-builder-property-action-buttons-la.md` is the
source (not rewritten; the orchestrator archives it after review). Bug/ticket route, no spec
folder, no validators, no Approved line.

## Decision

Narrowest layer: `src/lib/components/builders/model/model-builder.component.html` (the
`propertyActions` block, lines 288-337) owns the missing accessible names: the three
`ngx-decaf-button` instances (move up, move down, remove) bind no `[ariaLabel]`, while their
projected `ngx-decaf-icon`s are `aria-hidden="true"`, so each row exposes three unnamed
`<button>` elements.

Cause confirmed from code, no surface run needed to establish it (`small-fix` planner rule 1):
the sibling reorder handle at `model-builder.component.html:279-284` and the disclosure toggle at
`:233-239` already bind a translated `ariaLabel` built from the action + property name (or the
`(unnamed)` fallback); the action buttons omit it. `ngx-decaf-button` copies `ariaLabel` onto the
rendered native `<button>` and translates a locale key (`src/lib/components/button/button.component.ts:161-168`,
`src/lib/components/button/button.component.html:56-58`). The catalogs already carry
`component.model_builder.move_up`, `move_down` and `remove_property` in both `en.json` and
`pt.json` (lines 1321-1323 of each), so no catalog change is needed.

Fix shape: add `[ariaLabel]` to the three buttons following the reorder-handle pattern —
`('component.model_builder.move_up' | translate) + ' ' + (prop.name || ('component.model_builder.unnamed' | translate))`,
likewise `move_down` and `remove_property`. One obvious shape; no proposals subagent. README
updated with the behavior contract and testing contract (C20-C23).

## Files to change

- src/lib/components/builders/model/model-builder.component.html
- src/lib/components/builders/model/model-builder.component.spec.ts
- src/lib/components/builders/model/README.md

## Baseline gates

Measured by the planner (logs in `evidence/`):

- Scoped tests after the regression test was added, before the fix:
  `npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts'`
  → 1 file; 34 passed, 1 failed — the new C23 test failed with
  `AssertionError: move up id: expected null to be 'Move up id'` (`evidence/test-before-fix.log`,
  exit 1). The 34 pre-existing tests passed at base.
- Scoped tests after the fix: same command → 1 file, 35/35 passed
  (`evidence/test-after-fix.log`, exit 0).
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/lint.log`).
- Typecheck: no `typecheck` script exists in `package.json` (owner rule: checks only through
  package.json scripts); the scoped Vitest run compiles the changed TS and template through the
  Angular builder (a TS error on the new spec was caught and fixed during the red run before the
  green run).
- Dev server: `curl -s -o /dev/null -w '%{http_code}' http://localhost:8110/` → `200`
  (owner-owned; reused, never started/restarted/stopped).
- Full suite, library build, Storybook and docs generation not run: local change in one
  component template with its own spec and README; no shared code or public contract changed.

Sequencing: sequential (planner implements under `small-fix`; one test commit, one fix commit).

## Complexity

2/10 — three `[ariaLabel]` bindings in one template, one spec assertion and a README update;
existing locale keys reused; no public contract, one-way door, data migration or shared code
changed; negligible regression risk.

## Regression test

required: the new C23 test in `src/lib/components/builders/model/model-builder.component.spec.ts`
(`names every per-property action button with its row property`) guards the per-row accessible
names of the move up, move down and remove buttons (`Move up <name>`, `Move down <name>`,
`Remove property <name>`); it fails on the test-only commit `29bb8930` for the intended reason
(`expected null to be 'Move up id'`) and passes at the fix commit `66a98f85`.

## Tokens

- planner: not available
- implementer: not applicable (planner fixed under `small-fix`)

## Resolution

**What was changed, at which layer, why that layer.** Added `[ariaLabel]` to the move up, move
down and remove `ngx-decaf-button`s in the `propertyActions` block of
`src/lib/components/builders/model/model-builder.component.html` (lines 293-299, 311-317,
329-336), each translating the action key (`move_up`, `move_down`, `remove_property`) and
appending the row's property name or the translated `unnamed` fallback, mirroring the reorder
handle at `:279-284`. Layer per the planner `## Decision`: the template owns the buttons' DOM
bindings; the button primitive already forwards and translates `ariaLabel` and the catalogs
already carry the keys. The spec module summary now names the a11y contracts `(C20-C23)` and adds
the C23 test; the component README documents the row-specific action names and updates its
Testing contract to `(C20-C23)`.

**Proof — before (red).** `evidence/test-before-fix.log` verbatim (decisive lines):

```
 FAIL  for-angular-app  src/lib/components/builders/model/model-builder.component.spec.ts > DcfModelBuilderComponent — property reordering > DcfModelBuilderComponent — S7 a11y contract > names every per-property action button with its row property (C23)
AssertionError: move up id: expected null to be 'Move up id' // Object.is equality
 Test Files  1 failed (1)
      Tests  1 failed | 34 passed (35)
```

Live browser broken state (`evidence/before-a11y-snapshot.txt`, `http://localhost:8110/builders/model`,
two properties named `email` and `age`): each row's action buttons render as bare
`button [disabled]` / `button` with no accessible name.

**Proof — after (green).** `evidence/test-after-fix.log` verbatim (decisive lines):

```
 Test Files  1 passed (1)
      Tests  35 passed (35)
```

Live browser fixed state (`evidence/after-a11y-snapshot.txt`):

```
- button "Move up email" [disabled]
- button "Move down email"
- button "Remove property email"
- button "Move up age"
- button "Move down age" [disabled]
- button "Remove property age"
```

**Changed files.**

- `src/lib/components/builders/model/model-builder.component.spec.ts` — commit `29bb8930`
  (`test(builders): reproduce unnamed model-builder property action buttons`), then module summary
  C20-C23 in the same commit.
- `src/lib/components/builders/model/model-builder.component.html` — commit `66a98f85`
  (`fix(builders): name model-builder property action buttons`).
- `src/lib/components/builders/model/README.md` — commit `66a98f85`.

**Deviations.** None. The module doc comment of the spec was updated to `(C20-C23)` with the
new contract; README testing section updated from `(C20–C21)` to `(C20–C23)`.

**Flagged decisions.** None.

**Documented symbols.** No new public symbol; updated the spec module summary
`@summary` (C20-C23) and the component README behavior/testing sections.

## Frontend report

**Reference Map.**

- Target: `src/lib/components/builders/model/model-builder.component.html:288-337`
  (`resolvedTheme().propertyActions` block, three icon-only `ngx-decaf-button`s).
- Analog: reorder handle at `src/lib/components/builders/model/model-builder.component.html:279-284`
  (`[ariaLabel]` = translated `reorder` + property name / translated `unnamed`); disclosure toggle
  at `:233-239`.
- Kit primitives: `ngx-decaf-button` (`[ariaLabel]` input at
  `src/lib/components/button/button.component.ts:168`; translated onto the inner `<button>` at
  `src/lib/components/button/button.component.html:56-58`); `ngx-decaf-icon` projected with
  `aria-hidden="true"`.
- Styles/tokens inherited: unchanged; the action row keeps the existing
  `propertyActions` slot (`src/lib/components/builders/model/theme.ts:1255`,
  `'ml-auto flex items-center gap-1'`) and the button's `small`/`clear` variants.
- Repository rules applied: `decaf-angular-component` SKILL.md:134 (accessible name: icon-only
  control binds a translated `aria-label`; `aria-hidden` icon inside an unnamed button is a
  defect), :140 (repeated rows name their row), :146 (i18n keys in both catalogs);
  `decaf-angular-testing` (rendered-DOM a11y proof, independent expected values);
  `accessibility-audit` (4.1.2 name/role/value).
- Locale keys reused: `src/lib/i18n/data/en.json:1321-1323` and `pt.json:1321-1323`
  (`move_up`, `move_down`, `remove_property`); no catalog edited.

**Deviations from the analog and why.** None. The reorder handle's naming pattern is copied
exactly.

**Quality checklist.**

- Decoration: verified — no visual or class change (BEFORE/AFTER screenshots show the same
  layout; only accessible names changed).
- States: verified — disabled action buttons keep their accessible name (`Move up email`
  `[disabled]`, `Move down age` `[disabled]` in `evidence/after-a11y-snapshot.txt`).
- Accessibility: verified — every icon-only action button has a unique per-row translated name;
  keyboard walk reaches `Move down email` then `Remove property email`; focus styling untouched.
  Not checked: axe scan was not run (no visual or structural DOM change beyond attributes);
  visible tooltip was not added because the analog reorder handle carries none either (gap
  matching the analog, not introduced here).
- Locale: verified — keys exist in both `en` and `pt` catalogs and pass the spec i18n key
  contract (35/35); live browser checked in English; no new string introduced.
- States/feedback: not applicable (no data-driven view change).

**Screenshots** (saved in `workdocs/ai/tasks/BUG-21-12-2026-10-model-builder-property-action-buttons-la/evidence/`,
git-ignored, never committed; same state: `/builders/model`, two properties `email` and `age`):

- BEFORE: `before-light-wide.png`, `before-dark-wide.png`, `before-light-390.png`,
  `before-dark-390.png`; a11y snapshot `before-a11y-snapshot.txt`.
- AFTER: `after-light-wide.png`, `after-dark-wide.png`, `after-light-390.png`,
  `after-dark-390.png`; a11y snapshot `after-a11y-snapshot.txt`.
- Dark screenshots confirmed dark (opened `after-dark-wide.png`).
- Not visually verified: nothing pending for this change.

**Kit findings worth a ticket.** None.

**Flagged decisions.** None.
