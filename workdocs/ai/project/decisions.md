# Decisions Log: deliberate divergences from `for-angular`

Every entry here is a place where this repository **knowingly behaves differently from upstream**
(`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, read-only), or where a decision was
taken that may need to be rolled back. It exists so that a regression can be traced to a decision
instead of being rediscovered.

How to use it:

- **Before changing behaviour** in a file listed here, read its entry. If a bug looks like it comes
  from a decision, the entry says how to roll it back. Roll back only with the user's ok.
- **When you diverge from upstream on purpose**, add an entry in the same change and point to it from
  the code (`MIGRATION NOTES` block or a short comment). Never diverge silently.
- Do not delete an entry when the decision is reverted: set `Status` to `Reverted` and say why.
- Never put secrets, hostnames or client data here.

Regression risk: **High** = changes data that reaches a repository or the wire, or drops an upstream
rule. **Medium** = changes user-visible behaviour or a public contract. **Low** = internal structure or
visual only, upstream behaviour preserved.

Complements `instructions.md` (rules and conventions). This file holds the trade-offs and their exits.

---

## Index

| ID | Decision | Risk | Status |
| --- | --- | --- | --- |
| D-001 | Checkbox value coerced by the model's declared type; `DemoModel.agree` is `boolean` | **High** | Active, watch |
| D-002 | String search goes through `parseConditions`, not `repo.find(term)` | Medium | Active |
| D-003 | Filter sort composed into the query `orderBy` chain instead of mutating `sortBy` | Low | Active |
| D-004 | `DcfModalConfirmComponent` honors a caller's `showConfirmButton = false` (upstream forced `true`) | Medium | Active |
| D-005 | Modal `prepare()` no longer appends `dcf-modal-expand` to `className` | Medium | Active |
| D-006 | Renderer events reach `DcfModalComponent.handleEvent` as plain objects, not `CustomEvent` | Medium | Active |
| D-007 | Fieldset persistence gating treats null/undefined/'' pk as unsaved | Medium | Active |
| D-008 | Fieldset `getMapper` fixes upstream's title/description resolution | Medium | Active |
| D-009 | Fieldset keeps its own `activatePage()` instead of overriding `getActivePage()` | Low | Active |
| D-010 | Fieldset item actions folded into a per-card dropdown, hidden while updating | Low | Active |
| D-011 | `NgxFormService` does not register intermediate form groups in the props WeakMap | Medium | Active |
| D-012 | Table filter renders through `ngx-decaf-select`; select-options modal flow removed | Medium | Active |
| D-013 | `DcfListComponent`: pull-to-refresh resets accumulation; create button emits `createEvent` | Medium | Active |
| D-014 | Searchbar `placeholder` is a plain optional input; focus deferral via `timer` | Low | Active |
| D-015 | Filter teardown skips post-destroy writes/emits; input id is per-instance | Low | Active |
| D-016 | File-upload create/update rendering is a card grid, not the upstream ion-list | Low | Active |
| D-017 | `DcfBaseDirective` and `DcfRepositoryDirective` stay separate (upstream had one directive) | Medium | Active |
| D-018 | `DcfModelDirective` extends `DcfRepositoryDirective` and never injects `Router`/`Location` | Medium | Active |
| D-019 | `SessionRamAdapter` does not re-read `localStorage` after boot | Medium | Active |
| D-020 | Signal inputs replace `@Input()`; mutated fields become writable `model()`s | Low | Active |

---

## D-001: Checkbox coercion by declared type, `DemoModel.agree` is `boolean`

- **Date / origin:** 2026-09-23, `BUG-22-09-2026-08` follow-up. Commit `ba8420a`, note in `NgxRenderingEngine.ts` MIGRATION NOTES #5.
- **Upstream:** `agree!: string`. `NgxFormService.getFormData` (`src/lib/services/NgxFormService.ts`, upstream line ~761) keeps a string or array as is and defaults anything else to `false`. It has no knowledge of the model type. Upstream `StringOrBoolean` is `'true' | 'false' | boolean`.
- **Here:** `NgxRenderingEngine.annotateDesignTypes` stamps `designType` on each field's props; `getFormData` coerces a checkbox by it (`String` gives a string, `Boolean` gives `true`/`false`). `DemoModel.agree` is `boolean`; seeds use `true`.
- **Why:** the checkbox control emits a boolean while the model declared `string`, so the persisted type disagreed with the declared one.
- **Regression risk: HIGH.** The user's stated rule is that **the form must submit strings**: a boolean field as `'true'`/`'false'`, a string field as the field's own value. The current code hands a real boolean to the repository for `Boolean` fields, which contradicts that rule. It was kept on purpose for now (user decision, 2026-09-23). Also: the local `DcfCheckboxComponent` calls `formControl.setValue(next)` with a boolean, so the boolean is produced at the source.
- **Watch for:** a checkbox value arriving in a repository with the wrong type, validation failing on `agree`/`true` strings, any model with a string-typed checkbox, seeds or persisted data holding `'true'`.
- **Rollback:** delete `annotateDesignTypes` and its call in the engine; restore the upstream checkbox branch in `getFormData` and the `fromProps` checkbox branch; put `DemoModel.agree` and the seeds in `src/app/ram/seed.ts` back to `string` / `'true'`; drop the matching specs in `DemoModel.spec.ts`. `ba8420a` holds the whole change.
- **Small debt from that commit:** `NgxFormService.fromProps` checkbox branch became `Array.isArray(v) ? v : v` (redundant ternary); the coercion has no case in `NgxFormService.spec.ts`, only in `DemoModel.spec.ts`.

## D-002: String search through `parseConditions`

- **Where:** `src/lib/directives/list.directive.ts`, MIGRATION NOTES #4 (2026-09-21).
- **Upstream:** plain-string searches went to `repo.find(term, direction)`.
- **Here:** the term travels through the same condition pipeline as structured filters, building an escaped regexp or-chain over the primary key and indexed fields.
- **Why:** cursor-flavoured adapters (RAM) ignore the term in `find` and return everything.
- **Risk / watch:** search semantics differ from upstream on real backends (regexp or-chain instead of the adapter's own `find`); indexed-field selection. Rollback: route strings back to `repo.find` for non-RAM adapters.

## D-003: Filter sort in the `orderBy` chain

- **Where:** `list.directive.ts` MIGRATION NOTES #2. Upstream mutated `sortBy`/`sortDirection`; here they are read-only inputs on `DcfRepositoryDirective`, so the sort is composed into the query's `orderBy` chain at the call site.
- **Risk / watch:** ordering when a filter carries a sort and the list also has its own sort.

## D-004: `showConfirmButton` no longer forced to `true`

- **Where:** `src/lib/components/modal/modal-confirm.component.ts`, MIGRATION NOTES #2.
- **Upstream:** `ngOnInit` re-assigned `showConfirmButton = true` in both branches.
- **Here:** it is a read-only signal input whose default is `true`; the re-assignments were dropped.
- **Regression risk: medium.** Confirmed in upstream (`modal-confirm.component.ts` lines 113 and 117): `ngOnInit` sets `showConfirmButton = true` on both branches, so upstream **ignored** a caller's `false`. Here the input is honored, so a caller passing `false` now hides the confirm button. Correct if the hidden button was the caller's intent; a regression if some flow relied on the forced `true`. Rollback: re-add the two `true` assignments through a computed that ignores the input.

## D-005 / D-006: Modal class and event shape

- **Where:** `src/lib/components/modal/modal.component.ts`, MIGRATION NOTES #2 and #3.
- **D-005:** `prepare()` no longer appends `dcf-modal-expand` to `className` (read-only `InputSignal`); the class is bound in the template. Watch for callers that rely on `className` containing it.
- **D-006:** renderer emissions arrive as `{ component, name, ...detail }`, not `CustomEvent`; the `instanceof Event` guard remains for real DOM events. Watch for handlers reading `event.detail`.

## D-007 / D-008 / D-009 / D-010: Fieldset

- **Where:** `src/lib/components/fieldset/fieldset.component.ts`, MIGRATION NOTES #2, #3, #12, #13.
- **D-007 (#12):** `isPersisted` treats null/undefined/'' as unsaved and only trusts a pk explicitly bound as an input. Upstream used `value[pk] !== undefined`, which made unsaved rows look persisted. Watch for real rows with an empty-string pk.
- **D-008 (#3):** `getMapper` falls back `title` to the pk and takes the second distinct key for `description`; `refresh` derives the mapper whenever no `title` mapping exists. Upstream broke the loop early and titles never resolved through a preset pk.
- **D-009 (#2):** own `activatePage()`; the local `getActivePage(page)` signature is incompatible with upstream's no-arg override.
- **D-010 (#13):** edit/remove folded into a per-card dropdown, hidden while `updatingItem` is set. Upstream kept other rows' edit buttons visible mid-update.

## D-011: Intermediate form groups not registered in the WeakMap

- **Where:** `src/lib/services/NgxFormService.ts` (~line 236, inline comment).
- **Upstream:** registered the intermediate group with the leaf field's `componentProps`.
- **Here:** only real field controls are registered; components resolve group metadata through `FORM_GROUP_COMPONENT_PROPS`.
- **Risk / watch:** code that reads a group's props through the WeakMap and expects the leaf's props.

## D-012: Table filter through `ngx-decaf-select`

- **Where:** `src/lib/components/table/table.component.ts`, MIGRATION NOTES #1.
- **Upstream:** a decoy `ion-select` whose click opened `getNgxSelectOptionsModal`.
- **Here:** `ngx-decaf-select` owns the choice set; `filterSelectOptions` prepends an "All" option (`value: ''`); `handleFilterSelectChange` maps `''` back to no filter; `openFilterSelectOptions` and its modal dependencies were removed. The explicit clear button stays because the select's own clear does not emit `changeEvent`.
- **Watch for:** `BUG-22-09-2026-09` (`customSource` filter never narrows preloaded rows) lives on this path.

## D-013: List behaviour

- **Where:** `src/lib/components/list/list.component.ts`, MIGRATION NOTES #2, #3 (note #1's stock-primitive gap closed for the search field on 2026-09-23: `list.component.html` renders the ported `ngx-decaf-searchbar` with `emitEventToWindow="false"`, per upstream wiring, and `TICKET-23-09-2026-03` resolved; re-check the other siblings — refresher, infinite scroll, pager, empty state — when swapping them).
- **Here:** pull-to-refresh resets the accumulation (`currentPage` 1, `items` []) before refetching, because upstream re-fetched the current cursor in `INFINITE` mode and duplicated the page; the create button emits `createEvent` instead of upstream's base `changeOperation` navigation. Watch related to `BUG-22-09-2026-10`.

## D-014 / D-015: Searchbar and filter internals

- **Where:** `searchbar.component.ts` notes #2, #3, #6; `filter.component.ts` notes #3, #8, #9.
- **D-014:** `placeholder` is a plain optional input with a `resolvedPlaceholder` computed (upstream had a defaulted `@Input()`); the 125 ms focus deferral is a `timer` bound to `DestroyRef`.
- **D-015:** teardown uses `takeUntilDestroyed()`; filter state clears synchronously in `ngOnDestroy` and `submit()` skips emits once `destroyed` is set (avoids NG0953); the input id is `dcf-filter-field-<uid>` instead of the static id. Watch for tests or CSS targeting the static id.

## D-016: File-upload rendering

- **Where:** `src/lib/components/file-upload/file-upload.component.ts`, MIGRATION NOTES #14. Card grid from the TailAdmin dropzone reference instead of the upstream ion-list. Visual only; the upload contract is unchanged.

## D-017 / D-018: Directive hierarchy

- **D-017 (`src/lib/engine/helpers.ts`):** `DcfBaseDirective` and `DcfRepositoryDirective` are separate so presentation-only components inherit no repository API; `bindIfPresent` writes a field only when the directive has it. Upstream has a single directive that owns every field.
- **D-018 (`src/lib/directives/model.directive.ts`):** extends `DcfRepositoryDirective` directly and never gets `Router`/`Location`; `ModelPage` owns navigation. Frozen (see `BUG-RESOLUTION.md` history and `instructions.md`); do not re-litigate.

## D-019: `SessionRamAdapter` boot behaviour

- **Where:** `src/lib/engine/SessionRamAdapter.ts` header. It deliberately does not re-read `localStorage` after boot. Local design, no upstream equivalent. Watch for multi-tab expectations.

## D-020: Signal inputs

- **Where:** repo-wide, recorded in nearly every component's MIGRATION NOTES. Upstream `@Input()` becomes `input()`; fields the component mutates become writable `model()`s. Consequence to remember: a signal input is read-only, so any upstream code that reassigned an input needs a local computed or model, and post-destroy writes to a `model()` raise NG0953 (see `LESSONS.md` L-023).
