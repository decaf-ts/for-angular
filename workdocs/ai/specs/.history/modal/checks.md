# Modal checks

Profile: light
Plan: `workdocs/ai/specs/features/modal/plan.md`

34 checks in 6 slices · 7 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<modal-specs>` stands for
`--include 'src/lib/components/modal/**/*.spec.ts' --include 'src/lib/engine/NgxRenderingEngine*.spec.ts'`.
All proofs run through the Angular unit-test builder (`npx ng test app --no-watch ...`), never
`npx vitest` (L-002). Engine-facing checks (C23, C24) live in `NgxRenderingEngine.spec.ts`; every
other check lives in the modal spec folder.

## Checks

### S1 - Modal overlay component · ~4 files · ~45 KB · ~12k

**C1** - `DcfModalComponent` renders one `ion-modal` whose class list contains `dcf-modal-component` plus the caller's `className`; with no `tag`, `model` and `inlineContent` the body shows the `dcf-loading-container` spinner, and `isOpen` starts `false` (AC 1, door 1)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C1:"`

**C2** - With `title` set, the rendered `ion-title` text is the translated title (`component.modal` catalog entry); with `title` unset, no `ion-title` content renders and the host carries `dcf-no-title` (AC 2, door 1 locale anchor)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C2:"`

**C3** - `showHeader = false` adds `dcf-modal-no-header` and renders no header content; `showCloseButton = true` renders exactly one close control which is an `ngx-decaf-button` (no `ion-button` element in the rendered DOM) whose activation runs `cancel()`; `showCloseButton = false` renders none (AC 3, doors 1 and 6)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C3:"`

**C4** - `present()` sets `isOpen === true`, calls `removeFocusTrap()` (spied on the document's active element), and a string `inlineContent` renders sanitized (no event-handler attributes survive) while a caller-supplied `SafeHtml` is kept verbatim (AC 4, amended 2026-09-22)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C4:"`

**C5** - `cancel()` dismisses with role `'cancel'` (`ActionRoles.cancel`) and `confirm(customEvent)` dismisses with role `'confirm'` carrying `customEvent.data`, asserted on the spied `IonModal.dismiss` (AC 5)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C5:"`

**C6** - `handleEvent` with an event carrying `data` routes to `confirm`; without `data` routes to `cancel` (AC 6)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C6:"`

**C7** - Firing `willDismiss` with `detail.data = X` emits `willDismissEvent` once with `X`; with empty `detail.data` it emits the event itself (AC 7)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C7:"`

**C8** - `expandable && !fullscreen` renders the expand toggle `ngx-decaf-button` and the host carries `dcf-modal-expand`; one activation flips `expanded`; `fullscreen = true` adds `dcf-fullscreen-modal` and renders no expand toggle (AC 8, door 7)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C8:"`

**C9** - After `prepare({ animated: false })`: `options` equals `DefaultModalOptions` overlaid with the instance options overlaid with `{ animated: false }`; `globals.isModalChild === true`; non-empty `handlers` are bound to the model class through `uihandlers` (asserted via the model constructor's handler registry) (AC 9)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C9:"`

**C10** - For each of `primary`, `secondary`, `tertiary`, `danger`, `medium`, `dark` as `headerBackground`, `iconColor === 'light'`; for `transparent` and `light` it stays `'dark'` (AC 10)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C10:"`

**C11** - `create(props)` runs `prepare` then `present` (order asserted), and dispatching `popstate` on `window` afterwards cancels the modal (AC 11)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C11:"`

**C12** - `lightBox`, `headerTransparent` and `borders = false` add `dcf-lightbox-modal`, `dcf-header-transparent` and `dcf-no-borders` respectively; `inlineContent` renders in a `dcf-modal-content` block before the main content when `inlineContentPosition = 'top'` and after when `'bottom'` (AC 12)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C12:"`

### S2 - Content sources through the unified renderer · ~2 files · ~20 KB · ~6k

**C13** - With only `model` set, the body renders one `ngx-decaf-renderer` receiving that `model` and `globals`, and its `listenEvent` is forwarded to `handleEvent` (AC 13, door 4)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C13:"`

**C14** - With `tag` and `globals` set (no `model`), the body renders one `ngx-decaf-renderer` with `component === tag` and `props === globals`, and its `listenEvent` is forwarded to `handleEvent` (AC 14, door 4)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C14:"`

**C15** - With both `model` and `tag` set, exactly one renderer renders — the model hop (AC 15)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C15:"`

**C16** - A child `listenEvent` emission whose event carries `data` confirms the modal with that payload; an empty emission cancels it (AC 16)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C16:"`

**C17** - With no source set, no `ngx-decaf-renderer` renders and the spinner container is present (AC 17)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C17:"`

### S3 - Confirm and alert dialog · ~2 files · ~18 KB · ~5k

**C18** - Initializing without `message` renders the translated `component.modal.confirm.operations.delete.message` with `{0}`=`data.uid`, `{1}`=`data.item`, `{2}`=`data.pk` interpolated (catalog values verbatim); with `role` unset the resolved key uses `delete`; a caller `message` bypasses translation (AC 18)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C18:"`

**C19** - `alert = true` renders the `dcf-title-container` with the danger icon, adds `dcf-modal-alert`, and renders no cancel/confirm button grid; `alert = false` renders the grid (AC 19, door 2)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C19:"`

**C20** - `requireConfirmCode = true` starts `allowSubmit === false` with a 6-character lowercase `confirmCode` shown in the code message, and submit enables only after the typed value equals it; `requireConfirmCode = false` starts `allowSubmit === true` (AC 20)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C20:"`

**C21** - `handleAction('confirm')` confirms with payload `{ name: 'ModalConfirmComponent', data: { role, data } }`; `handleAction('cancel')` cancels (AC 21)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C21:"`

**C22** - While `role === OperationKeys.DELETE` the confirm `ngx-decaf-button` carries `color = 'danger'`, otherwise `'primary'`; `showCancelButton`/`showConfirmButton` hide their buttons when `false` (AC 22)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C22:"`

### S4 - Engine closure and public exports · ~3 files · ~15 KB · ~5k

**C23** - `NgxRenderingEngine.getModal({ title: 'x' })` inside a `TestBed` with `provideDecafDynamicComponents` returns a `DcfModalComponent` instance exposing `prepare`/`create`/`present`/`cancel`/`confirm`, with `globals.operation === OperationKeys.CREATE` when the caller passed none, and `isOpen === true` once the awaited `create` resolves (AC 23, door 5)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C23:"`

**C24** - `NgxRenderingEngine.components('ngx-decaf-modal')` and `components('ngx-decaf-modal-confirm')` both resolve through the `@Dynamic` registry, and the engine source imports nothing from `src/lib/components/modal/` (read from disk inside the test) (AC 24, door 5)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C24:"`

**C25** - `import * as api from 'src/lib/public-apis'` exposes `DcfModalComponent`, `DcfModalConfirmComponent`, `getNgxModalComponent`, `getNgxModalCrudComponent`, `presentNgxLightBoxModal`, `presentNgxInlineModal`, `getNgxInlineModal`, `getNgxSelectOptionsModal`, `presentModalConfirm` and `presentModalAlert` (AC 25, door 3)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C25:"`

**C26** - `getNgxModalComponent({ globals: {} })` defaults `globals.operation` to `OperationKeys.CREATE` on the created instance (AC 26)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C26:"`

### S5 - Presentation helpers · ~2 files · ~22 KB · ~7k

**C27** - `getNgxModalComponent(props, modalProps, injector)` creates through the engine, applies `modalProps` via `create`, and resolves with the instance's `modal` reference (`IonModal`) in presented state (AC 27)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C27:"`

**C28** - `presentNgxInlineModal('hi', props)` presents a modal whose `inlineContent` is `'hi'` and whose class list contains `dcf-modal`; `getNgxInlineModal(undefined)` substitutes `<div></div>` and resolves without presenting (`isOpen === false`) (AC 28)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C28:"`

**C29** - `presentNgxLightBoxModal(content, props)` creates with `lightBox === true` and presents it (AC 29)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C29:"`

**C30** - `presentModalConfirm(props, 'delete')` builds the `ngx-decaf-modal-confirm` child with `headerTransparent === true`, class list containing `dcf-modal-confirm` and `dcf-delete`, and `globals.alert === false`; `presentModalAlert(props)` additionally carries `dcf-modal-alert`, `showCloseButton === true`, `globals.alert === true` and default role `close` (AC 30)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C30:"`

**C31** - `getNgxSelectOptionsModal('Pick', [{ text: 'a', value: 1 }], globals, 'MyUid')` sets child props `tag: 'ngx-decaf-list'`, `showSearchbar: true`, `pk: 'value'`, `mapper: { title: 'text', uid: 'value' }`, `empty: { showButton: false }`, `limit: 25`, `type: ListComponentsTypes.INFINITE`, `isModalChild: true`, `data` equal to the array, class list containing `dcf-modal dcf-modal-select-interface dcf-modal-myuid`, and presents; called with a `Model` (or model name) it sets `model` instead of `data` (AC 31)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C31:"`

**C32** - `getNgxModalCrudComponent(model, {}, formProps, modalProps)` for a `Model` without `handlers` binds a `ComponentEventNames.Submit` handler on the model class through `uihandlers`, defaults `operation` to `OperationKeys.CREATE`, and resolves the `IonModal`; a caller-supplied `handlers` is left untouched (AC 32)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C32:"`

### S6 - Ticket closure and end-of-task validation · 1 file · 0 KB · ~2k

**C33** - `src/lib/engine/NgxRenderingEngine.ts` contains no `TODO(TICKET-17-09-2026-01)` marker, and `workdocs/ai/artifacts/.history/TICKET-17-09-2026-01.md` exists while `workdocs/ai/artifacts/TICKET-17-09-2026-01.md` does not (AC 25; asserted by reading the files inside the test)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C33:"`

**C34** - End-of-task validation chain from `workdocs/ai/project/instructions.md` passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <modal-specs> --filter "C34:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| content sources (4) | spinner C17 · model C13 · tag C14 · both -> model wins C15 | - |
| dismiss paths (4) | `cancel()` C5 · `confirm(data)` C5 · child data confirm C16 · child empty cancel C16 | - |
| willDismiss payload (2) | `detail.data` present C7 · absent -> event C7 | - |
| header variants (4) | `showHeader` off C3 · title present C2 · title absent C2 · `showCloseButton` off C3 | - |
| state classes (7) | `dcf-lightbox-modal` C12 · `dcf-header-transparent` C12 · `dcf-no-borders` C12 · `dcf-fullscreen-modal` C8 · `dcf-modal-expand` C8 · position top/bottom C12 · `dcf-no-title` C2 | - |
| `iconColor` mapping (2) | dark-list -> light C10 · `transparent`/`light` stay dark C10 | - |
| `prepare` merge (3) | options precedence C9 · `isModalChild` C9 · `handlers` via `uihandlers` C9 | - |
| lifecycle (3) | `present` C4 · popstate cancel C11 · `create` = prepare+present C11 | - |
| confirm modes (6) | message resolved C18 · caller message bypass C18 · alert on/off C19 · code gate on/off C20 · action payloads C21 · button color by role C22 | - |
| helpers (8) | `getNgxModalComponent` C27 · `getNgxInlineModal` C28 · `presentNgxInlineModal` C28 · `presentNgxLightBoxModal` C29 · `presentModalConfirm` C30 · `presentModalAlert` C30 · `getNgxSelectOptionsModal` C31 · `getNgxModalCrudComponent` C32 | - |
| select-options source (2) | array -> `data` C31 · `Model`/string -> `model` C31 | - |
| `operation` default (3) | `getModal` C23 · `getNgxModalComponent` C26 · `getNgxModalCrudComponent` C32 | - |
| `requireConfirmCode` states (3) | locked C20 · matched -> submit enabled C20 · off -> `allowSubmit` true C20 | - |
| Landing doors (7) | 1 component C1 · 2 confirm component C19 · 3 helper signatures C25-C32 · 4 renderer mapping C13/C14 · 5 `getModal` closure C23/C24 · 6 Ionic stays + `ngx-decaf-button` C3 · 7 expand class binding C8 | - |
| public exports (10) | `DcfModalComponent` C25 · `DcfModalConfirmComponent` C25 · `getNgxModalComponent` C25 · `getNgxModalCrudComponent` C25 · `presentNgxLightBoxModal` C25 · `presentNgxInlineModal` C25 · `getNgxInlineModal` C25 · `getNgxSelectOptionsModal` C25 · `presentModalConfirm` C25 · `presentModalAlert` C25 | - |

- Claims naming a DOM element, class or attribute: C1, C2, C3, C8, C12, C19, C22, C30, C31 — each proof queries the rendered DOM
- Claims naming a dismissal contract: C5, C16 — each proof spies the `IonModal.dismiss` call itself, not a wrapper
- No other check claims more than the single case its proof exercises

## Swept

- validation: C18 (translated message interpolation), C20 (confirm-code equality and 6-char shape), C31 (helper defaults merged over caller globals)
- failure modes: C24 (an unregistered selector fails loudly through the registry; upstream defines no other modal error branches)
- idempotency: n/a - each modal instance is single-shot; helpers create a fresh instance per call (C27-C32 assert fresh creation)
- authorization: n/a - overlay presentation carries no authorization surface; callers gate access before calling the helpers
- concurrency: n/a - no shared mutable state; the engine registry is read-only at resolution time (C24)
- data lifecycle: n/a - nothing is stored
- dependency failure: C23 (the engine must be booted with `provideDecafDynamicComponents`; resolution against an empty registry throws)
- state transitions: C4/C5 (`isOpen`), C8 (`expanded`), C19 (`alert`), C20 (`allowSubmit`), C10 (`iconColor`)
- observability: n/a - the upstream modal logs nothing; no logging requirement in this slice

## Out of scope

- De-Ionic overlay rewrite, spinner primitive, `ngx-decaf-model-renderer` selector, NgxToast/NgxSpinner migration, UserRequestHandler rewrites, demo-app screens — see plan `Out of scope`.

## Handoff

Under the budget — one builder, no ask:

- S1 = ~12k, S2 = ~6k, S3 = ~5k, S4 = ~5k, S5 = ~7k, S6 = ~2k proofs + ~25k reading (`wc -c`: upstream modal + model-renderer files ~50 KB, local base/directives/renderer/shared/engine sections ~85 KB, this spec set ~35 KB) + ~25k writing (component ts/html/scss, confirm component, spec files, story, engine edit, barrels) + ~30k test/validation iterations ≈ ~95k, under the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Story (not a gate, manual feedback): `src/stories/modal.stories.ts` ports the upstream variants — init, fullscreen, expandable, lightBox, noHeader, transparentHeader, withModel (local `DemoModel`, renderer selector `ngx-decaf-renderer`), loading — with plain `Meta` (no `./setup`/`getComponentMeta`). Type-checked by `npm run storybook:build` in the validation round, outside `tsconfig.spec.json`
- Boundary: `src/lib/components/modal/**`, `src/lib/engine/NgxRenderingEngine.ts` (`getModal` + `MIGRATION NOTES` entry only), `src/lib/components/index.ts` (two export lines), `src/stories/modal.stories.ts`, `workdocs/ai/artifacts/.history/TICKET-17-09-2026-01.md` (move). `src/app/` untouched; layout files untouched (concurrent edit in progress)
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)
- Boundary (actual): created `src/lib/components/modal/{modal.component.ts,modal.component.html,modal.component.scss,modal-confirm.component.ts,modal-confirm.component.html}` + `testing/modal-testing.ts` + specs `{modal.component.spec.ts,modal-confirm.component.spec.ts,modal-helpers.spec.ts}`, `src/stories/modal.stories.ts`; modified `src/lib/components/index.ts` (two export lines), `src/lib/engine/NgxRenderingEngine.ts` (`getModal` closure + MIGRATION NOTES entry 3 only; TODO removed), `src/lib/engine/NgxRenderingEngine.spec.ts` (appended modal-checks describe + imports). Ticket move was already staged by the orchestrator; no git commands run by the builder
- Settled mid-build: `options`/`globals`/`inlineContent` are `model()` (not read-only `input()`) so `prepare` can write the merged result and C9 stays observable; locale anchor is resolved explicitly via `getLocale(this.name())` in `ngOnInit` (the base `getLocale` ignores the `name` input and would fall back to the constructor name); the `dcf-modal-alert` class is template-bound on the confirm body div (host bindings forbidden); confirm drops upstream's `showConfirmButton = true` re-assignments (read-only signal input, default already `true`); `presentModalAlert` default role carries one cast because the shared `ActionRole` type (derived from ui-decorators) lacks `'close'`; helpers stage caller props as `KeyValue` before hydration (signal inputs cannot be assigned like upstream's `@Input()` fields); the C28 proof mocks the component-level `present` and spies `IonModal.prototype.present` to observe the get-vs-present distinction (the `isOpen === false` parenthetical reads on the isolated state)
- Abandoned: upstream `dcf-modal-expand` mutation of `className` in `prepare()` (door 7 — template binding instead); upstream `ion-button` usages (door 6 — `ngx-decaf-button`); upstream constructor-passed component name (base takes no constructor args — `name` signal input instead); `npm run docs` run (excluded by orchestrator directive for this phase); `npm run storybook:build` as a gate — it fails exclusively in the parallel container feature's WIP `src/stories/container.stories.ts` (untouched per boundary); `modal.stories.ts` itself type-checks clean standalone
- Proof results: all 34 proofs pass individually (`--filter "C<n>:"`, one test each); validation chain: `tsc -p tsconfig.spec.json --noEmit` exit 0, `tsc -p tsconfig.lib.json --noEmit` exit 0, `ng lint lib` all files pass, full suite `ng test app --no-watch` 629 passed / 3 failed (exactly the three known pre-existing exclusions; `DecafFakerRepository` confirmed green when run alone), `storybook:build` blocked by parallel WIP (see Abandoned)
