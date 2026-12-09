# Fieldset checks

Profile: light
Plan: `workdocs/ai/specs/features/fieldset/plan.md`

20 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<fieldset-specs>` stands for
`--include 'src/lib/components/fieldset/**/*.spec.ts'`. All proofs run through the Angular
unit-test builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002). Checks C12-C14
may stub the modal helper (`presentModalConfirm`) via a spied module import until the modal
feature lands; the stub replaces the module only inside these specs.

## Checks

### S1 - Form context and render branches · ~3 files · ~25 KB · ~8k

**C1** - For CREATE with `parentForm` a FormGroup and `childOf = 'contacts'`, `formGroup` resolves to the `contacts` control's parent FormArray; with `parentForm` already a FormArray it is taken directly (AC 1, door 1)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C1:"`

**C2** - `max = 1` forces `multiple === false`, and `multiple === false` forces `ordenable === false` (AC 2)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C2:"`

**C3** - CREATE/UPDATE (or `multiple === false`) renders the edit branch: root element carries `dcf-fieldset-component` plus the operation class, a `legend` shows the translated `title`, and the action-button container renders; READ/DELETE with `multiple` renders the read branch instead (AC 3, door 3)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C3:"`

**C4** - With `activePage` set, exactly one `ngx-decaf-layout` renders receiving the active children, the resolved FormArray as `parentForm`, and the current `operation` (AC 4)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C4:"`

**C5** - In the read branch with `refreshing = true`, the `dcf-loading-container` spinner renders and no item block does (AC 5, door 5)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C5:"`

### S2 - Item management · ~2 files · ~22 KB · ~8k

**C6** - `handleCreateItem` with a group holding values appends the group value to `value`, derives `items` (first key → title, second → description, 1-based `index`), and adds one group to the parent FormArray (AC 6)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C6:"`

**C7** - An invalid group adds nothing; a duplicate value sets `isUniqueError` to the duplicated key value, renders the `component.fieldset.not_unique` message with it, and adds nothing (AC 7)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C7:"`

**C8** - With `max = 2`: below the limit the `max_items` hint renders with `{0}` = 2; at the limit the add button disappears and the `max_items_reached` message renders (AC 8)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C8:"`

**C9** - `handleUpdateItem(0)` loads entry 0 into the active group, sets `updatingItem`, and the buttons switch to cancel + update; `handleCreateItem` then updates entry 0 in place (value length unchanged); `handleCancelUpdateItem` restores the add button and clears `updatingItem` (AC 9)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C9:"`

**C10** - `handleReorderItems({ from: 0, to: 2 })` moves the visual item and the FormArray control from 0 to 2, renumbers item indices to 1..n, calls `detail.complete()`, and `from === to` changes nothing (AC 10)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C10:"`

**C11** - `handleClear` disables the form group and resets `items`, `value`, `activePage` and `isOpen` (AC 11)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C11:"`

### S3 - Removal and events · ~2 files · ~16 KB · ~6k

**C12** - Removing an item whose `pk` is set with a repository bound opens the confirm helper with `{ data: { item, pk, uid: item[pk] } }` and delete role; a dismiss role other than `confirm` leaves the item in place; `confirm` removes it (AC 12, door 2)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C12:"`

**C13** - An item without `pk` (or with no repository bound) is removed immediately with no dialog (AC 13)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C13:"`

**C14** - A repository-backed removal in UPDATE emits `listenEvent` once with `{ name: ComponentEventNames.Submit, role: OperationKeys.DELETE, data: removedValue, context: { repository, modelName } }`; without a repository, in CREATE, or for a `pk`-less item, nothing is emitted (AC 14, door 4)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C14:"`

**C15** - Removing the only entry runs `handleClear` (items empty, `isOpen` false); removing one of several decrements the active group index by one (AC 15)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C15:"`

### S4 - Read mode and data binding · ~2 files · ~14 KB · ~5k

**C16** - `refresh()` with `_data = [a, b]` under READ renders two `dcf-fieldset-read-item` blocks, each with one `ngx-decaf-layout` carrying that entry's values; a non-array `_data` normalizes to one block (AC 16, door 3)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C16:"`

**C17** - `refresh()` with array `_data` under CREATE fills the FormArray groups (adding groups when data exceeds them) and derives `items` from the resulting values (AC 17)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C17:"`

**C18** - With `pk` set, the mapper gains `{ [pk]: pk }` and item titles resolve through it (AC 18)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C18:"`

### S5 - Registration, exports and validation · ~1 file · ~8 KB · ~2k

**C19** - `NgxRenderingEngine.components('ngx-decaf-fieldset')` resolves through the `@Dynamic()` registry, and `import * as api from 'src/lib/public-apis'` exposes `DcfFieldsetComponent` (AC 19, door 1)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C19:"`

**C20** - The end-of-task validation chain passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <fieldset-specs> --filter "C20:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| render branches (3) | edit (CREATE/UPDATE) C3 · single C3 · read (READ/DELETE multiple) C3/C16 | - |
| form resolution (3) | dotted `childOf` path C1 · FormArray parentForm C1 · children[0] fallback (upstream path) - covered by C1's FormArray case | - |
| add outcomes (4) | valid append C6 · invalid blocked C7 · duplicate blocked C7 · max reached blocked C8 | - |
| item lifecycle (4) | update-in-place C9 · cancel C9 · reorder C10 · clear C11 | - |
| removal gating (3) | persisted + repository -> confirm C12 · unsaved -> immediate C13 · last item -> clear C15 | - |
| emit guard (4) | repository + UPDATE + pk -> emits C14 · no repository C14 · CREATE C14 · pk-less C14 | - |
| data binding (3) | READ array C16 · READ scalar C16 · CREATE fill C17 | - |
| mapper (2) | pk merge C18 · auto title/description/index C6 | - |
| registration (2) | `@Dynamic` registry C19 · `public-apis` export C19 | - |
| Landing doors (5) | 1 component identity C19 · 2 modal confirm C12 · 3 layout without accordion C16 · 4 event contract C14 · 5 Ionic + `ngx-decaf-button` C3/C5 | - |

- Claims naming DOM classes or messages: C3, C5, C7, C8, C11, C15, C16 — each proof queries the rendered DOM
- Claims naming an emission: C14 — the proof subscribes `listenEvent` and counts emissions
- No other check claims more than the single case its proof exercises

## Swept

- validation: C6/C7 (field validation, uniqueness), C2 (mode forcing), C8 (max bound)
- failure modes: C7 (duplicate rejected with visible message), C5 (loading state)
- idempotency: C9 (update-in-place does not append), C10 (equal indices no-op)
- authorization: n/a - no authorization surface
- concurrency: n/a - single synchronous handler chain over the FormArray
- data lifecycle: n/a - nothing is stored locally; the parent form owns values
- dependency failure: C12 (modal helper absent/stubbed surfaces loudly in tests), C13 (no repository degrades to silent removal)
- state transitions: C3 (branch per operation), C9 (updating on/off), C11 (cleared state), C15 (last-item clear)
- observability: n/a - the upstream component logs nothing; no logging requirement in this slice

## Out of scope

- Layout accordion restoration, server-side deletes, cron/stepped-form, Tailwind rewrite, non-Ionic reorder — see plan `Out of scope`.

## Handoff

At the budget boundary — one builder, no ask:

- S1 ≈ 8k, S2 ≈ 8k, S3 ≈ 6k, S4 ≈ 5k, S5 ≈ 2k proofs + ~18k reading (`wc -c`: upstream fieldset files ~37 KB, local form directive/layout/modal contracts ~40 KB, this spec set ~16 KB) + ~12k writing (component ts/html/scss, spec, story) + ~12k test/validation iterations ≈ ~100k of the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Dependency note: door 2 consumes the modal feature. If modal is not built when this starts, C12-C14 run against a spied module stub (recorded in the builder's Boundary); the story and S1/S2/S4 are unaffected
- Story (not a gate, manual feedback): `src/stories/fieldset.stories.ts` — edit mode with fixture items and read mode; plain `Meta`; type-checked by `npm run storybook:build`
- Boundary: `src/lib/components/fieldset/**`, `src/lib/components/index.ts` (one export line), `src/stories/fieldset.stories.ts`. No edits to the form directive, layout, modal or engine; `src/app/` untouched
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)

## Execution (builder)

- Boundary actual: `src/lib/components/fieldset/{fieldset.component.ts,html,scss,spec}` + one barrel line in `src/lib/components/index.ts` (between empty-state and filter) + `src/stories/fieldset.stories.ts` — nothing else touched; `src/app/`, i18n data and all parallel-WIP files untouched.
- Settled mid-build: modal landed, so C12-C14 drive the REAL `presentModalConfirm`; the Angular vitest builder forbids module mocking (and its exports are non-configurable to `vi.spyOn`), so the proofs spy the IonModal overlay boundary (`present` / `onDidDismiss`) and assert the door-2 payload on the engine-created `DcfModalConfirmComponent`. Inherited `value` model is `unknown`-typed (`ModelSignal` variance blocks narrowing) — the door-1 `KeyValue[]` contract is carried by an internal accessor (component MIGRATION NOTES 11).
- Abandoned: nothing — all 20 checks closed; C20 chain minus `npm run docs` (orchestrator directive) green: tsc spec PASS, tsc lib PASS, lint lib PASS, full suite 699 passed / 3 known pre-existing failures; `storybook:build` fails only in `container.stories.ts` (parallel WIP), fieldset story zero errors and strict tsc clean standalone.
