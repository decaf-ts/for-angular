# REPORT — BUG-15-12-2026-07 DcfDswComposerShellComponent projected slots never render

**Base commit:** 24d6ae0ba410a7c569a918a927fd10be6d22c62f

## Playbook: bug-fix

## Hypotheses

- **H1 (planner 1) — lowercased rendered attributes made camelCase `contentChild` selectors miss.**
  Falsified by the implementer probe (neither camelCase nor lowercase string predicates match:
  `PROBE_RESULT camel-no|lower-no`). A string `contentChild` predicate is a template reference
  name, not an attribute selector (`node_modules/@angular/core/types/core.d.ts` `contentChild`
  docs). The live page, reproduced by planner 2 at `http://localhost:8110/harness/dsw-workspace`,
  still reports `dock: false, accessory: false, footer: false, tools: true`
  (`evidence/PLANNER-REPRO-2.md`).
- **H2 — `ng-content select` projection selectors never match.** Falsified by the live page:
  the tools slot renders inside `.dcf-dsw-composer-shell__tools-slot` with DOM attribute
  `dswcomposertools`; its row exists because `showPermissions="true"` makes `showsToolsRow()` true.
- **H3 — slots render but are hidden by CSS.** Falsified: the wrapper elements
  (`.dcf-dsw-composer-shell__dock`, `__accessory`, `__footer`) are absent from the DOM, not hidden.
- **H4 (confirmed root cause) — string content queries cannot see markers AND the projection gate
  hides the content from DOM-based detection.** `dsw-composer-shell.component.ts:76-79` uses
  `contentChild('[dswComposer...]')` (template ref lookup), and
  `dsw-composer-shell.component.html:14-71` places each `<ng-content select="[dswComposer...]">`
  inside its own `@if (hasDock())` / `@if (hasAccessory())` / `@if (showsToolsRow())` /
  `@if (hasFooter())`. Unprojected content never attaches to the host DOM, so the attempted
  `ngAfterContentChecked` `querySelector` detection (`evidence/attempted-dom-detection.patch`)
  cannot observe an unrendered slot either. The committed red test `3e8c613` (real-template
  projection, `applyContentFlags` removed) proves the defect with two failing tests.

## Decision

**Planner re-plan 2 — chosen: P4, marker directive (`DswComposerSlotDirective`).**

Add one standalone attribute directive matching the four public slot markers
(`[dswComposerAccessory]`, `[dswComposerDock]`, `[dswComposerTools]`, `[dswComposerFooter]`) and
detect projected slots with `contentChildren(DswComposerSlotDirective, { read: ElementRef })`.
Angular resolves directive content queries from the consumer template's content nodes before
`<ng-content>` is rendered, so the `@if` projection guards stop depending on DOM attachment:
the query turns `hasAccessory` / `hasDock` / `hasTools` / `hasFooter` true and then the existing
`<ng-content select="[dswComposer...]">` projects the content. Keep the public marker attribute
names, component template, `has*`/`showsToolsRow` contract and consumer templates unchanged.

Required wiring:
- New `src/agent/components/dsw-composer-shell/dsw-composer-slot.directive.ts` with the additive
  public directive, JSDoc, and the selector lint exception (`@angular-eslint/directive-selector`
  requires kebab-case; explain the public camelCase marker exception inline, as
  `visible-when.directive.ts` does for its selector).
- Export the directive from `src/agent/index.ts` (`@decaf-ts/for-angular/agent`).
- In `dsw-composer-shell.component.ts`, replace the four string `contentChild` queries with the
  directive content query and attribute checks; keep the public `accessory`/`dock`/`tools`/`footer`
  and `has*` fields or compute them from the new query so existing signal consumers stay intact.
- Consumers must import the directive into their component/story `imports` (Angular only creates
  directives declared in the template owner's scope): `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts`,
  `src/stories/agent/dsw-composer-shell.stories.ts` (`getStoryMeta` imports), and the spec's
  `ComposerShellSlotsHostComponent` import list. No consumer template change.

Accepted trade-off: consumer TS imports gain one additive symbol; external consumers must import
it to receive the fixed projection. No public marker rename or template rewrite; existing
consumer templates compile unchanged. No breaking public contract change, so bug route (not spec).

Rejected alternatives:
- P1 lowercase string `contentChild` selectors (planner 1): falsified, string predicates are template
  reference names and the DOM-attachment gate blocks DOM detection.
- P2 rename markers to kebab-case: breaks the public marker contract; would require spec route.
- P3 always render wrappers with `:empty` CSS hiding: changes DOM contract (absent slots create
  wrappers), breaks existing empty-host and tool-row assertions, needs SCSS/layout verification.

`DECISION FLAGGED FOR REVIEW`: chose the additive marker directive (consumer `imports` change)
vs always-rendered wrappers + CSS `:empty` hiding (no consumer import, DOM/CSS contract change) —
chosen because it preserves the existing DOM contract and `@if` omission behavior, with the
smallest behavioral diff; owner may object to requiring consumer `imports` updates.

## Files to change

- `src/agent/components/dsw-composer-shell/dsw-composer-slot.directive.ts` (new)
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts`
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`
- `src/agent/index.ts`
- `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts`
- `src/stories/agent/dsw-composer-shell.stories.ts`

`src/app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts` already carries the failing
dock/accessory/footer assertions from `3e8c613`; no source change is expected there.

## Baseline gates (at base commit 24d6ae0)

- Scoped component + stories specs:
  `npm run test:fast -- --include='agent/components/dsw-composer-shell/**/*.spec.ts' --include='stories/agent/dsw-composer-shell.stories.spec.ts'`
  → 2 files / 14 tests passed (5.11s).
- App specs: `npm run test:fast -- app` → 75 files / 439 tests: 73 files / 426 tests passed;
  2 files / 13 tests failed pre-existing: `src/app/models/CategoryModel.spec.ts` (1, already filed
  as `BUG-15-12-2026-05`) and `src/app/models/ngx-providers.spec.ts` (12, class-name suffix issue
  filed as `BUG-15-12-2026-02`). `src/app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts`
  passes. Full log: `evidence/baseline-app.log`.
- Typecheck: `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` exit 0;
  `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` exit 0.
- Lint: `rtk proxy npm run lint` exit 0 ("All files pass linting."), log at
  `evidence/baseline-lint.log`.

## Complexity

Score: 3 — six files expected (one new additive directive file, component query change, component
spec host import, agent barrel export, demo page import, story meta import). Logic is small and
deterministic, with no styles or consumer template changes; the wider surface comes from the
additive public directive export and consumer `imports` wiring, plus a justified selector lint
exception.

## Planner re-plan 2 notes

- Re-read `prompts/bug-07-plan-a2.md` (`page_id 01a27c3a-dc1d-7483-b783-c36f6af70ebd`, not
  truncated) and the implementer report, attempted patch, red commit `3e8c613`, component TS/HTML,
  specs, page, stories and `story-meta.ts`.
- Live reproduction rerun by planner 2 on port 8110: broken state reproduced (`dock: false,
  accessory: false, footer: false, tools: true`); evidence in `evidence/PLANNER-REPRO-2.md`.
- Existing red tests `3e8c613` remain the failing-test proof; no new test commit needed.
- Baseline gates section above remains as recorded at `24d6ae0`; no test run was started by
  planner 2 because parallel task test waiters are active in the shared checkout.

## Implementation (implementer)

**Outcome: BLOCKED.** The planner's Decision (P1, lowercase `contentChild` selectors) is based on a wrong
root cause and cannot fix the bug. No fix committed. Owner design decision needed (see below).

### Commits

- `3e8c613` `DECAF-26 test(dsw-composer-shell): reproduce projected slots never rendering` — the failing
  reproduction: `applyContentFlags` removed from `dsw-composer-shell.component.spec.ts`, real-template
  projection asserted; `dsw-workspace.page.spec.ts` gains dock/accessory/footer assertions.
  The pre-commit lefthook job (`graphify update`) staged `graphify-out/` into this commit, as the repo's
  hook contract requires; not a task file, flagged here.

### Red run (before any fix), scoped specs

```text
 FAIL   ... dsw-composer-shell.component.spec.ts > DcfDswComposerShellComponent > renders projected tools in the tools row
AssertionError: expected null not to be null
 FAIL   ... dsw-composer-shell.component.spec.ts > DcfDswComposerShellComponent > renders the accessory, dock and footer only when projected
AssertionError: expected '' to contain 'Accessory slot'
 Test Files  1 failed | 1 passed (2)
      Tests  2 failed | 12 passed (14)
```

The page spec was not in that scoped run (it is an app spec; see gates below).

### Why the planner's fix fails (evidence)

1. Probe spec (temporary, deleted, not committed): `contentChild('[dswComposerTools]')` and
   `contentChild('[dswcomposertools]')` both return no match on the same markup
   (`PROBE_RESULT camel-no|lower-no`, DOM attr `dswcomposertools`). A string predicate in
   `contentChild` is a template reference name, not a CSS attribute selector, so casing never mattered.
2. Attempted DOM-based presence detection (`ngAfterContentChecked` + `querySelector('[dswComposerDock]')`,
   same as the repo's `menu.component.ts` `syncProjectedFooter`): still red, same two failures.
   Patch kept at `evidence/attempted-dom-detection.patch`.
3. Root cause of why every presence check fails: `dsw-composer-shell.component.html` places each
   `<ng-content select="[dswComposer…]">` INSIDE its `@if (hasDock())` / `@if (hasAccessory())` /
   `@if (showsToolsRow())` / `@if (hasFooter())` guard. An unprojected slot is never attached to the
   DOM, so nothing that checks projection can turn the guard on. The `@if` guards and the projection
   depend on each other.

### Options (owner decision, not taken by implementer)

- **A. Marker directives (idiomatic Angular).** Add one tiny directive per slot marker
  (`[dswComposerAccessory]`, `[dswComposerDock]`, `[dswComposerTools]`, `[dswComposerFooter]`) and
  detect with `contentChild(MarkerDirective)`, which works without projection. Keeps DOM and the
  empty-host contract. Cost: consumers (`dsw-workspace.page.ts`, `dsw-composer-shell.stories.ts`, specs)
  must import the directives; new public exports. Out of this task's listed files.
- **B. Restructure the template.** Move the `ng-content` out of the `@if` and always render the
  wrappers with `:empty`/`hidden` CSS. Changes DOM and breaks the existing "absent slots render no
  wrapper" spec (`renders the accessory, dock and footer only when projected`) and needs SCSS changes.
- **C. Keep the current behaviour and close the bug as won't-fix for this demo.** Not recommended: the
  consumer's dock, accessory and footer are silently dropped.

### Gates

- Scoped component + stories specs after the test commit, before fix: 2 failed / 12 passed (above).
- After reverting the attempted fix, the component file equals HEAD; the scoped run was not repeated on
  HEAD (the red state is the one above).
- Not run: `dsw-workspace.page.spec.ts` (app spec; `npm run test:fast -- app`) and typecheck/lint, because
  the CategoryModel spec was mid-edit by task `BUG-15-12-2026-05` in the shared checkout and broke the
  test build (`TS2339 createdAt on Model<false>`). Not touched by this task.
- `REPRO.md` browser re-check: not run (no fix to verify).

### Deviations and flagged decisions

- `DECISION FLAGGED FOR REVIEW`: implemented neither P1 (planner decision, falsified) nor a substitute;
  stopped for owner choice between A and B above vs taking the planner's P1 as written — reasoning:
  P1 cannot pass its own test, and A/B change public API or DOM contract outside the stated scope.
- `DECISION FLAGGED FOR REVIEW`: the component source is unchanged in the committed history; the
  attempted patch is kept only as evidence in `evidence/attempted-dom-detection.patch`.
- Branch `task/BUG-15-12-2026-07` now carries a red reproduction test (`3e8c613`). Keep it until the fix
  lands, or drop it if the owner picks option C.

### Documented symbols

None changed in committed code (spec files only; the spec `it` titles are unchanged).

### Tokens

not available

## Implementation (implementer, second run) — P4 marker directive

Followed `IMPLEMENTER-PROMPT.md` (planner re-plan 2, P4). Test commit `3e8c613` kept as the red proof; no duplicate test commit.

### Changes

- `src/agent/components/dsw-composer-shell/dsw-composer-slot.directive.ts` (new): standalone `DswComposerSlotDirective`, selector matches the four public markers; inline `eslint-disable-next-line @angular-eslint/directive-selector` (camelCase public contract). JSDoc added.
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts`: `contentChild` string queries replaced by `contentChildren(DswComposerSlotDirective, { read: ElementRef })` + `hasAttribute` per marker. Public `accessory`/`dock`/`tools`/`footer` and `has*`/`showsToolsRow` contract preserved. Template and `ng-content` selectors unchanged.
- `src/agent/index.ts`: exports the directive.
- `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts`: imports the directive into `imports`.
- `src/stories/agent/dsw-composer-shell.stories.ts`: directive added to `getStoryMeta` imports.
- `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`: directive added to `ComposerShellSlotsHostComponent` imports only.
- `evidence/after-repro.md` (new).

Not changed: `dsw-workspace.page.spec.ts`, any template, any SCSS.

### Gates (after fix)

- Typecheck app: `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` exit 0.
- Typecheck spec: `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` exit 0.
- Scoped specs: `npm run test:fast -- --include='agent/components/dsw-composer-shell/**/*.spec.ts' --include='stories/agent/dsw-composer-shell.stories.spec.ts'` → 2 files, 14/14 passed (red tests from `3e8c613` now green).
- App specs: `npm run test:fast -- app` → 75 files: 74 passed; 427/439 tests passed. `dsw-workspace.page.spec.ts` 6/6 passed. Remaining 12 failures all in `src/app/models/ngx-providers.spec.ts` (baseline, BUG-15-12-2026-02). `CategoryModel.spec.ts` now passes (fixed by `d1103c78`).
- Lint: `npm run lint` → "All files pass linting." exit 0.
- REPRO (live, port 8110), before → after:
  - Before: `{"dock":false,"accessory":false,"footer":false,"tools":true,"attrs":["dswcomposertools"]}`
  - After run 1: `{"dock":true,"accessory":true,"footer":true,"tools":true,"attrs":["dswcomposerdock","dswcomposeraccessory","dswcomposertools","dswcomposerfooter"]}`
  - After run 2 (reload): same as run 1.

### Documented symbols

- `DswComposerSlotDirective` (new, JSDoc with example)
- `DcfDswComposerShellComponent.slotElements` (private, JSDoc)
- `DcfDswComposerShellComponent.findSlot` (private, JSDoc with params/returns)
- `DcfDswComposerShellComponent.accessory`, `dock`, `tools`, `footer` (JSDoc)

### Deviations and flagged decisions

- `DECISION FLAGGED FOR REVIEW`: P4 requires consumers to import `DswComposerSlotDirective`. Alternative: always-rendered wrappers with `:empty` CSS (P3) or template restructure (option B). Reasoning: keeps DOM contract and no consumer template change; external consumers must add the import to get projection fixed (accepted trade-off in Decision).
- `DECISION FLAGGED FOR REVIEW`: `findSlot` uses `hasAttribute` on the host element. HTML documents match attribute names case-insensitively, so the camelCase marker works against the lowercased DOM attribute.
- Lefthook pre-commit may stage `graphify-out/` on commit; not staged by this run intentionally (see commit step).

### Tokens

not available

STATUS: DONE
