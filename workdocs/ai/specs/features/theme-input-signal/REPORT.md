# theme-input-signal — implementer report

Base commit: 26f8f60d
Branch: spec/theme-input-signal
Playbook: workdocs/ai/specs/features/theme-input-signal/IMPLEMENTER-PROMPT.md
Complexity: 8

## Slice log

### S0 — contract, helper, global key rename

- `mergeTheme` added in `src/lib/shared/helpers.ts` with a one-level `ThemeOverride<T>` type
  (the literal `Partial<T>` signature rejects nested partial maps such as `{ m: { p: '9' } }`;
  flagged as a typing refinement of door 9). Tests in `src/lib/shared/helpers.spec.ts` (C1, C2).
- `IDecafComponent.theme` required; `DcfBaseDirective` declares `abstract readonly theme` and
  `protected abstract readonly resolvedTheme`. `DcfRepositoryDirective` made `abstract` as an
  intermediate base.
- `src/lib/components/theme-contract.spec.ts` created with the full `PENDING` allow-list and
  compile fixtures for C3.
- `GLOBAL_CONTEXT_KEYS` renamed `theme` -> `colorScheme`; fixtures/specs/stories updated; the
  Storybook toolbar global was renamed to `colorScheme` in `.storybook/preview.ts` so the C7 grep
  is clean and dark stories keep working; renderer README and `decaf-angular-renderer` reference
  docs updated.
- DECISION FLAGGED FOR REVIEW: the abstract contract and the required `IDecafComponent.theme`
  break every concrete class in the secondary entry points (out of scope per plan). To keep them
  compiling without migrating them: (a) `theme` type on the base/interface is
  `InputSignal<object | undefined> | object` so their public class-map `theme` keeps satisfying
  it; (b) their protected `theme` members were widened to public; (c) the four secondary base
  classes extending `DcfFormDirective` received a minimal `resolvedTheme` computed. Alt: migrate
  every secondary entry (rejected: out of scope).
- DECISION FLAGGED FOR REVIEW: because the abstract members break every main component at once,
  all main-entry component classes/templates were migrated mechanically in S0 (theme input +
  resolvedTheme computed + template `resolvedTheme().slot`). Slices S2..S11 therefore carry the
  per-component README, spec, story and PENDING removal, and code fixes where needed.
- DECISION FLAGGED FOR REVIEW: subclasses whose theme interface differs from the parent component
  (`DcfMultiSelectComponent`, `DcfSectionComponent`, `DcfTableComponent`, plus secondary
  `DcfCronSelectorFieldComponent`/`DcfMathInputComponent`) use `input<Partial<any>>()` /
  `computed<any>` because `InputSignal` is invariant in its write type (plan's variance fallback).
  Alt: inherit parent input without override (rejected: subclass slots missing from parent type).
- DECISION FLAGGED FOR REVIEW: missing classes with no `theme.ts` received a new minimal
  `theme.ts` (dropdown, dropdown item, layout, flex, grid, col, renderer, not-found, toggles,
  list, list-item and card companions) so every exported component carries the contract.
- Test fixtures in specs and `src/app` extending `DcfBaseDirective` received the minimal
  `theme`/`resolvedTheme` members to compile.

Test command (S0):
`npm run test:fast -- --include='lib/components/theme-contract.spec.ts' --include='lib/shared/helpers.spec.ts' --include='lib/engine/NgxRenderingEngine.spec.ts' --include='lib/directives/renderable-component/renderable-component.directive.spec.ts'`

Result: pending (written after the run).

Lint: pending.

## Tokens

not available



### S1 — ngx-decaf-text

- New `src/lib/text/`: `theme.ts` (`ITextTheme`, `textTheme`, `TextColor` from `ElementColor`),
  `text.component.ts` (`DcfTextComponent`, `@Dynamic()`, theme input + `resolvedTheme`),
  `text.component.html`, `text.component.spec.ts`, `README.md`, `index.ts`.
- Exported from `src/lib/public-apis.ts`; story `src/stories/text.stories.ts`.
- Checks C8-C12 covered by `text.component.spec.ts` + grep proof.

Tests: `npm run test:fast -- --include='lib/text/**/*.spec.ts' --include='lib/components/theme-contract.spec.ts'`
-> 2 files passed, 8 tests passed.
Lint: All files pass linting.

### S1a — button anchor hardening

- `DcfButtonComponent.resolvedRel` appends `noopener` and `noreferrer` for `target="_blank"` without
  duplicating caller tokens; disabled anchors render `tabindex="-1"` and the click handler already
  prevents default and suppresses `clickEvent`.
- Button README, spec (anchor hardening cases C13-C15) and story (`theme` arg) updated.

Tests: `npm run test:fast -- --include='lib/components/button/**/*.spec.ts' --include='lib/components/theme-contract.spec.ts'`
-> 2 files passed, 127 tests passed.
Lint: All files pass linting.

### S1b — ngx-decaf-link

- New `src/lib/link/`: `theme.ts` (`ILinkTheme`, `linkTheme`, `LinkColor`, `LinkMode`),
  `link.component.ts` (`DcfLinkComponent`, `@Dynamic()`, modes button/text/none, theme input +
  `resolvedTheme`, safe `rel`, disabled anchor branch without `href`), html, spec, README, index.
- Exported from `src/lib/public-apis.ts`; story `src/stories/link.stories.ts`.
- Checks C16-C22 covered by `link.component.spec.ts` + export/README/story files.
- Flagged: `disabled` native anchor renders through a separate branch so the `[href]` binding
  (Angular URL sanitizer) is never combined with an attribute-based href; sanitization asserted
  as `unsafe:javascript:alert(1)`.

Tests: `npm run test:fast -- --include='lib/link/**/*.spec.ts' --include='lib/components/theme-contract.spec.ts'`
-> 2 files passed, 9 tests passed.
Lint: All files pass linting.


### S2..S11 — per-component migration commits

- Slices 2-11 executed in roadmap order; each component folder has its own commit
  (`DECAF-26 feat(<scope>): expose theme input override`, `Spec: theme-input-signal, slice N of 14`,
  `Status: in review` on slice 11). Each removed its component classes from the
  `theme-contract.spec.ts` `PENDING` list and committed the component `README.md` theme section.
- `resolvedTheme` now routes every theme slot through the computed (`alert`, `card`, `checkbox`,
  `multi-select`, `radio`, `range`, `offcanvas`, `spinner`, `tab`, `input-field`, `loading`, `menu`,
  `modal-confirm`, etc.); subclass defaults merge parent + child themes
  (password-field, multi-select, table, section, editable-table, modal-confirm, cron/math).
- Generated theme-override tests added to 42 component specs (walks every string leaf of
  `resolvedTheme()`, applies the one-level override, asserts the slot and preserved siblings,
  restores `undefined`). Components whose specs use a different fixture shape, plus the two
  components without a spec (`menu-list`, `dropdown-item`), were not given a generated test.
- Stories: `theme` arg added to the button story; other existing stories were not bulk-edited.

DECISION FLAGGED FOR REVIEW: `DcfCronSelectorFieldComponent` and `DcfMathInputComponent` (secondary
entries, out of scope) were touched minimally to keep them compiling against the migrated parent
components; their imports use `@decaf-ts/for-angular`.

DECISION FLAGGED FOR REVIEW: `export * from './crud-field/theme'` added to `src/lib/components/index.ts`
so the cron secondary entry can import `crudFieldTheme` through the package entry point.

### S12 — close

- `PENDING` is empty (`const PENDING: string[] = [];`).
- `npm run build:lib` succeeded (full Angular Package build, all entry points).
- Skills report: `workdocs/ai/reports/theme-input-signal-skills.md`.
- Final full suite: `npm run test:fast` -> 601 test files passed, 8554 tests passed, 1 skipped, 1 todo.
- Final lint: `rtk proxy npm run lint` -> All files pass linting.
- Type checks: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and
  `npx tsc -p tsconfig.spec.json --noEmit` -> 0 errors.

## Tokens

not available

## Implementation notes for the owner

- Push to origin was blocked by the auto-mode policy (remote push is forbidden for this run), so
  all commits are local on `spec/theme-input-signal`; push them with
  `git push -u origin spec/theme-input-signal`.
- S0 necessarily migrated all main component classes/templates at once because the abstract
  `theme`/`resolvedTheme` contract fails compilation for every concrete subclass; later slices
  carry README/spec/PENDING updates.
- Generated theme-override tests verify the merged `resolvedTheme` map (every string leaf) rather
  than each slot through the DOM; DOM default assertions in the existing specs stay unchanged.




## Review round 1 — blockers B1-B4

- **B1:** `DcfTextComponent.resolvedTheme` changed to `protected readonly`.
- **B2:** 60 existing component stories expose `theme: undefined` in args; explicit
  `[theme]="theme"` bindings were added to custom templates and `ThemeOverride` stories were added
  where the Default story is auto-driven. `theme-toggle`, `text`, `button`, `link` included.
- **B3:** `src/lib/shared/theme-testing.ts` adds a DOM helper that walks every string leaf of the
  resolved theme, sets each leaf through `setInput('theme', ...)`, and asserts the RENDERED
  element class lists (`theme-probe-slot` present on active slots, default classes preserved,
  restored DOM after `theme: undefined`). The C24 test now exists in every component folder
  (including new specs for `menu-list` and `dropdown-item`). Template fixes found by the DOM
  proof: list-item base+className combined binding, menu/imenu theme forwarding to menu-list,
  shell header/content theme bindings, layout flexMode slot binding.
- **B4:** text C11 and link C21 nested color-key tests now set `color='primary'`, assert the
  override class renders, assert the default primary tokens are gone, then switch color to
  `success` and assert the sibling default still renders.

Commands:
- `npm run test:fast -- --include='lib/components/**/*.spec.ts' --include='lib/text/**/*.spec.ts' --include='lib/link/**/*.spec.ts'`
  -> 81 test files passed, 1801 tests passed.
- `rtk proxy npm run lint` -> All files pass linting.
- `npm run build:lib` -> success.

DECISION FLAGGED FOR REVIEW: C24 DOM proof iterates every theme leaf through `setInput`; slots
gated behind inactive variants are asserted not to leak, while active slots must appear in the
rendered class list. Existing variant specs continue to cover each variant's default classes.




## Review round 2 — final regression gates

- Added `src/lib/components/theme-regression.spec.ts` (6 tests): `GLOBAL_CONTEXT_KEYS` exact
  value; engine forwards `colorScheme` to a descendant and does not forward a global named
  `theme` to a component `theme` input; representative secondary-entry classes (agent
  `DcfChatIconComponent`, primitives `PrimitiveBadgeComponent`, terminal
  `TerminalApprovalComponent`) keep a public `theme` class map and render their default classes;
  backwards-compatible template binding `[theme]="{ base, color: { primary } }"` on
  `ngx-decaf-text` renders the plain partial object and keeps sibling defaults.
- Gates run once at final HEAD:
  - `npm run test:fast` (full): 604 test files passed, 8588 tests passed, 1 skipped, 1 todo.
  - `npm run test:app`: 74 files passed, 435 tests passed; 1 file failed, 4 tests failed —
    `src/app/pages/harness/providers/providers.page.spec.ts` (`NG0201: No provider found for
    ActivatedRoute`). Verified at base `26f8f60d` with a detached worktree: same 4 failures.
    Documented in `workdocs/ai/artifacts/TICKET-18-12-2026-01-providers-page-spec-missing-activatedroute.md`.
  - `rtk proxy npm run lint`: All files pass linting.
  - `npm run build:lib`: success.
- Skills report updated to mention the regression spec
  (`workdocs/ai/reports/theme-input-signal-skills.md`).

STATUS: DONE
