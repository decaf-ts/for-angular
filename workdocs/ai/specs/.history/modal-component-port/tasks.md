# ModalComponent Port Tasks

## Execution Protocol

Scope is locked to the base `ModalComponent`. Do not port `ModalConfirmComponent`. Port every
verified absent dependency before its consumer; adapt relocated local equivalents instead of
duplicating them. Every source task includes its colocated test and uses the mandatory full gate.

**Design**: `workdocs/ai/specs/modal-component-port/design.md`  
**Status**: Draft

## Test Coverage Matrix

| Code Layer                        | Required Test Type     | Coverage Expectation                                                    | Location Pattern                            | Run Command                  |
| --------------------------------- | ---------------------- | ----------------------------------------------------------------------- | ------------------------------------------- | ---------------------------- |
| Ported engine module or component | Unit                   | Public behavior and direct-consumer branches                            | Colocated `*.spec.ts`                       | `npx ng test app --no-watch` |
| Engine integration                | Unit                   | Default operation, options forwarding, returned `IDecafModal`           | `src/lib/engine/NgxRenderingEngine.spec.ts` | `npx ng test app --no-watch` |
| Base modal story                  | Manual Storybook smoke | Inline, fullscreen, expandable, lightbox, no-header, transparent-header | `src/stories/modal.stories.ts`              | `npx ng run lib:storybook`   |

## Parallelism Assessment

| Test Type             | Parallel-Safe? | Isolation Model                                                              | Evidence                                                             |
| --------------------- | -------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Unit and engine tests | No             | Angular `TestBed`, dynamic registry, and Ionic controllers are shared state. | `src/lib/engine/providers.spec.ts`, `src/lib/utils/NgxToast.spec.ts` |
| Storybook smoke       | No             | Browser overlay state is shared.                                             | `src/stories/`                                                       |

## Gate Check Commands

| Gate Level         | When to Use      | Command                                                                                                                            |
| ------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Mandatory full     | After every task | `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch` |
| Manual story smoke | After T19        | `npx ng run lib:storybook` and observe the modal stories                                                                           |

## Common Completion Criteria

For every T1-T20: preserve required upstream documentation, add or update the colocated test
before exporting a source file, use only top-level folder barrels, and pass this exact chain:
`npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch`.

## Execution Plan

### Phase 1: Directive foundation

```text
T1 -> T2 -> T3 -> T4 -> T5 -> T6
```

### Phase 2: Dynamic rendering hierarchy

```text
T6 -> T7 -> T8 -> T9 -> T10 -> T11 -> T12 -> T13 -> T14
```

### Phase 3: Modal, engine, and public surface

```text
T14 -> T15 -> T16 -> T17 -> T18 -> T19 -> T20
```

## Task Breakdown

### T1: Port DynamicModule

**What**: Port upstream dynamic module abstraction and its colocated test.
**Where**: `src/lib/engine/DynamicModule.ts`
**Depends on**: None
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: It is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T2: Port NgxEventHandler

**What**: Port the event-handler base and its colocated test.
**Where**: `src/lib/engine/NgxEventHandler.ts`
**Depends on**: T1
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Public event-handler behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T3: Port NgxComponentDirective

**What**: Port the component base and test; adapt existing local repository, services, shared helpers, constants, types, and interfaces.
**Where**: `src/lib/engine/NgxComponentDirective.ts`
**Depends on**: T2
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Base lifecycle and dynamic-props behavior are tested without duplicate relocated modules, exported by `engine/index.ts`, and meet Common Completion Criteria.

### T4: Port NgxParentComponentDirective

**What**: Port the modal parent base and its colocated test.
**Where**: `src/lib/engine/NgxParentComponentDirective.ts`
**Depends on**: T3
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Parent layout behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T5: Port NgxFormFieldDirective

**What**: Port the form-field directive and its colocated test.
**Where**: `src/lib/engine/NgxFormFieldDirective.ts`
**Depends on**: T4
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Form-control behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T6: Port NgxFormDirective

**What**: Port the form directive and test, adapting existing local `NgxFormService`.
**Where**: `src/lib/engine/NgxFormDirective.ts`
**Depends on**: T5
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Form lifecycle behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T7: Port NgxPageDirective

**What**: Port the page directive and test, importing existing `removeFocusTrap` from `shared/helpers.ts`.
**Where**: `src/lib/engine/NgxPageDirective.ts`
**Depends on**: T6
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Page lifecycle behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T8: Port NgxModelPageDirective

**What**: Port the model-page directive and its colocated test.
**Where**: `src/lib/engine/NgxModelPageDirective.ts`
**Depends on**: T7
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Model-page behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T9: Port NgxRenderableComponentDirective

**What**: Port the dynamic renderable-component directive and its test.
**Where**: `src/lib/engine/NgxRenderableComponentDirective.ts`
**Depends on**: T8
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Dynamic render lifecycle behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T10: Port engine overrides

**What**: Port upstream `overrides.ts` and its colocated test.
**Where**: `src/lib/engine/overrides.ts`
**Depends on**: T9
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Required override behavior is tested, exported by `engine/index.ts`, and meets Common Completion Criteria.

### T11: Port ComponentRendererComponent

**What**: Port tagged component renderer and its colocated test.
**Where**: `src/lib/components/component-renderer/component-renderer.component.ts`
**Depends on**: T10
**Requirement**: MODAL-02, MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Tagged content renders through the engine, is tested, exported by `components/index.ts`, and meets Common Completion Criteria.

### T12: Port ModelRendererComponent

**What**: Port model renderer and its colocated test.
**Where**: `src/lib/components/model-renderer/model-renderer.component.ts`
**Depends on**: T11
**Requirement**: MODAL-02, MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: Model content renders through the engine, is tested, exported by `components/index.ts`, and meets Common Completion Criteria.

### T13: Port CrudFormComponent

**What**: Port CRUD form component and its colocated test.
**Where**: `src/lib/components/crud-form/crud-form.component.ts`
**Depends on**: T12
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: The modal CRUD-helper dependency is tested, exported by `components/index.ts`, and meets Common Completion Criteria.

### T14: Port ListComponent

**What**: Port list component and its colocated test.
**Where**: `src/lib/components/list/list.component.ts`
**Depends on**: T13
**Requirement**: MODAL-07
**Tests**: unit
**Gate**: mandatory full
**Done when**: The modal list/select-helper dependency is tested, exported by `components/index.ts`, and meets Common Completion Criteria.

### T15: Port base ModalComponent

**What**: Port upstream base modal TypeScript, template, SCSS, module helpers, and test; use `@ionic/angular`, external template/SCSS with `styleUrl`, the local primitive icon, and `MIGRATION NOTES` for temporary casts.
**Where**: `src/lib/components/modal/modal.component.ts`
**Depends on**: T14
**Requirement**: MODAL-02, MODAL-03
**Tests**: unit
**Gate**: mandatory full
**Done when**: Inline, tagged, model, loading, layout, expand, cancel, confirm, and dismiss behavior is tested, exported by `components/index.ts`, and meets Common Completion Criteria.

### T16: Implement engine modal delegation

**What**: Replace `getModal()` ticket throw with adapted upstream delegation and update its colocated test.
**Where**: `src/lib/engine/NgxRenderingEngine.ts`
**Depends on**: T15
**Requirement**: MODAL-01
**Tests**: unit
**Gate**: mandatory full
**Done when**: Default operation, option forwarding, and returned `IDecafModal` are tested and Common Completion Criteria pass.

### T17: Verify components barrel

**What**: Add the tested base modal to the top-level components barrel in alphabetical order; preserve top-level-only public API exports.
**Where**: `src/lib/components/index.ts`
**Depends on**: T16
**Requirement**: MODAL-04, MODAL-05
**Tests**: TypeScript public-API compilation
**Gate**: mandatory full
**Done when**: No nested modal barrel exists, public API imports compile, and Common Completion Criteria pass.

### T18: Add base modal stories

**What**: Port only base-modal stories; do not add confirmation stories.
**Where**: `src/stories/modal.stories.ts`
**Depends on**: T17
**Requirement**: MODAL-02, MODAL-03, MODAL-05
**Tests**: Storybook manual smoke
**Gate**: mandatory full
**Done when**: Inline, fullscreen, expandable, lightbox, no-header, and transparent-header stories exist and Common Completion Criteria pass.

### T19: Smoke-test modal stories

**What**: Run Storybook and observe every T18 base-modal state; fix observed use defects before continuation.
**Where**: `src/stories/modal.stories.ts`
**Depends on**: T18
**Requirement**: MODAL-02, MODAL-03
**Tests**: Storybook manual smoke
**Gate**: mandatory full
**Done when**: All six states are browser-observed working and Common Completion Criteria pass.

### T20: Archive resolved ticket

**What**: Move the resolved ticket to artifact history in the completing change.
**Where**: `workdocs/ai/artifacts/TICKET-17-09-2026-01.md`
**Depends on**: T19
**Requirement**: MODAL-06
**Tests**: Final full-chain regression coverage
**Gate**: mandatory full
**Done when**: `workdocs/ai/artifacts/.history/TICKET-17-09-2026-01.md` exists and Common Completion Criteria pass.

## Parallel Execution Map

```text
T1 -> T2 -> T3 -> T4 -> T5 -> T6 -> T7 -> T8 -> T9 -> T10 -> T11 -> T12 -> T13 -> T14 -> T15 -> T16 -> T17 -> T18 -> T19 -> T20
```

No task is parallel: the dependency chain and Angular/Ionic test state are shared.

## Task Granularity Check

| Task range | Scope                                                         | Status |
| ---------- | ------------------------------------------------------------- | ------ |
| T1-T10     | One engine module and colocated test                          | [OK]   |
| T11-T14    | One component and colocated test                              | [OK]   |
| T15        | One base component and cohesive assets/test                   | [OK]   |
| T16-T20    | One integration, barrel, story, smoke, or archive deliverable | [OK]   |

## Diagram-Definition Cross-Check

| Dependency style                                                                  | Status |
| --------------------------------------------------------------------------------- | ------ |
| Every `Depends on` edge is the immediately preceding task in the displayed chain. | [OK]   |

## Test Co-location Validation

| Task range | Required coverage      | Planned coverage                            | Status |
| ---------- | ---------------------- | ------------------------------------------- | ------ |
| T1-T16     | Unit                   | Colocated test added or updated in the task | [OK]   |
| T17        | Public API compilation | Both TypeScript compilation surfaces        | [OK]   |
| T18-T19    | Storybook manual       | Story plus browser-observed smoke           | [OK]   |
| T20        | Final regression       | Mandatory full chain                        | [OK]   |
