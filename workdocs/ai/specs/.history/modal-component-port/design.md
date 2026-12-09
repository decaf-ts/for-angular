# ModalComponent Port Design

**Spec**: `workdocs/ai/specs/modal-component-port/spec.md`  
**Status**: Draft

## Architecture Overview

Port the upstream base modal into `src/lib/components/modal/` with the same public inputs,
outputs, lifecycle methods, and Ionic-overlay behavior. Adapt imports and local paths to this
repository rather than copying Ionic 8 paths. `NgxRenderingEngine.getModal()` will delegate to
the base component factory, preserving the upstream default `globals.operation` behavior.

```mermaid
flowchart LR
  A[Decaf UI caller] --> B[NgxRenderingEngine.getModal]
  B --> C[ModalComponent]
  C --> D[IonModal]
  C --> E[Inline, model, or tagged content]
  D --> F[Dismiss detail and action role]
```

## Code Reuse Analysis

| Existing code                  | Location                                                             | Use                                                                                             |
| ------------------------------ | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Dynamic component registration | `src/lib/engine/decorators.ts`                                       | Keep `@Dynamic()` registration so `NgxRenderingEngine.createComponent()` can resolve the modal. |
| Dynamic component creation     | `src/lib/engine/NgxRenderingEngine.ts`                               | Use its existing `createComponent()` path from `getModal()`.                                    |
| Modal defaults                 | `src/lib/shared/constants.ts`                                        | Adapt the upstream `DefaultModalOptions` import to this local shared location.                  |
| Shared local types             | `src/lib/shared/types.ts`, `src/lib/shared/interfaces.ts`            | Use local equivalents where the upstream uses engine-local types/interfaces.                    |
| Existing icon primitive        | `src/lib/components/primitives/icon/icon.component.ts`               | Assess and adapt its exported component/selector instead of porting upstream `IconComponent`.   |
| Overlay test style             | `src/lib/utils/NgxToast.spec.ts`, `src/lib/utils/NgxSpinner.spec.ts` | Mock Ionic controllers and restore mocks after each test.                                       |
| Barrel convention              | `src/lib/components/index.ts`, `src/lib/public-apis.ts`              | Export from the top-level components barrel only; do not create `components/modal/index.ts`.    |

## Components and Interfaces

### Base `ModalComponent`

- **Location**: `src/lib/components/modal/modal.component.ts`, `.html`, `.scss`
- **Purpose**: Wrap `IonModal` and implement `IDecafModal` for dynamic model, tagged, or inline content.
- **Interface**: Preserve upstream inputs (`title`, `isOpen`, `tag`, `options`, `globals`,
  `inlineContent`, layout flags, and handlers), `willDismissEvent`, and `create`, `present`,
  `cancel`, `confirm`, and expansion/dismissal methods.
- **Angular adaptation**: `standalone: true`, imports from `@ionic/angular`, template URL plus a singular `styleUrl`; template expressions belong only in `.html`.
- **Security boundary**: Retain the upstream `DomSanitizer` flow for supplied inline HTML. Do not add a new sanitizer bypass path.

### Engine integration

- **Location**: `src/lib/engine/NgxRenderingEngine.ts`
- **Purpose**: Replace the ticket-tagged throw with the upstream `getModal()` delegation, adapted to the local `ModalComponent` import and current `createComponent()` signature.
- **Interface**: Preserve the existing `getModal<C extends DecafComponent<Model>>` override and return `Promise<IDecafModal>`.

### Export and documentation surface

- **Locations**: `src/lib/components/index.ts`, `src/lib/public-apis.ts`, `src/stories/modal.stories.ts`
- **Purpose**: Make the tested component publicly usable and document representative base-modal states.
- **Constraint**: `public-apis.ts` remains a top-level-barrel-only export; only `components/index.ts` gains the base component file path in alphabetical order.

## Dependency Port Map

The reviewed decision includes the dependency chain in this plan. Files below were verified absent
from `src/lib`; each receives an ordered atomic port task. Relocated local equivalents are adapted,
not duplicated.

| Verified absent path or capability                                                                           | Upstream use                                           | Planned port task |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ----------------- |
| `engine/DynamicModule.ts`                                                                                    | Dynamic renderer support type                          | T1                |
| `engine/NgxEventHandler.ts`                                                                                  | Dynamic event handling                                 | T2                |
| `engine/NgxComponentDirective.ts`                                                                            | Base class for the modal parent and renderer hierarchy | T3                |
| `engine/NgxParentComponentDirective.ts`                                                                      | Base class and inherited dynamic-component lifecycle   | T4                |
| `engine/NgxFormFieldDirective.ts`                                                                            | Form renderer field integration                        | T5                |
| `engine/NgxFormDirective.ts`                                                                                 | CRUD form helper typing and form lifecycle             | T6                |
| `engine/NgxPageDirective.ts`, `engine/NgxModelPageDirective.ts`, `engine/NgxRenderableComponentDirective.ts` | Dynamic renderer hierarchy                             | T7, T8, T9        |
| `engine/overrides.ts`                                                                                        | Upstream renderer dependency closure                   | T10               |
| `components/component-renderer/component-renderer.component.ts`                                              | Tagged dynamic content template branch                 | T11               |
| `components/model-renderer/model-renderer.component.ts`                                                      | Model content template branch                          | T12               |
| `components/crud-form/crud-form.component.ts`                                                                | Base modal CRUD helper                                 | T13               |
| `components/list/list.component.ts`                                                                          | Base modal list/select helper                          | T14               |

Verified satisfied by local relocation: `removeFocusTrap` is in `shared/helpers.ts`; repository,
media, router, and translate services are in `directives/` and `services/`; constants, types, and
interfaces are in `shared/`. Their upstream import paths must be adapted without creating duplicates.

## Tech Decisions and Trade-offs

| Decision            | Choice                                                     | Trade-off and rejected alternative                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope               | Base `ModalComponent` only                                 | Reviewed and locked: resolves `getModal()` with the smallest behavior surface. Rejected: include `ModalConfirmComponent`; it is not called by `getModal()` and adds confirmation-specific dependencies. |
| Integration         | Use the existing dynamic component engine                  | Keeps the engine contract and upstream lifecycle. Rejected: call `modalController.create()` directly in the engine; that bypasses the component’s dynamic model/tag/inline rendering behavior.          |
| Ionic adaptation    | Import Ionic UI symbols from `@ionic/angular`              | Required for Ionic 9. Rejected: retain upstream `@ionic/angular/standalone`; it fails module resolution.                                                                                                |
| HTML and styling    | External template and SCSS with `styleUrl`                 | Keeps bindings and styles where repository lessons require them. Rejected: host metadata or inline styles; both violate confirmed conventions.                                                          |
| Dependency handling | Port the verified absent dependency chain before consumers | Reviewed and locked: it creates an executable plan without silent stubs. Rejected: defer the chain to execute time; the user chose explicit planning now.                                               |

## Error Handling Strategy

| Scenario                   | Handling                                                                       | User impact                                |
| -------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------ |
| No `globals.operation`     | Assign upstream create operation before component creation.                    | Modal can open with default semantics.     |
| Cancel/confirm             | Delegate dismissal with the upstream action role and emit dismissal detail.    | Caller receives consistent lifecycle data. |
| Missing planned dependency | Port it before its consumer task; no placeholder is allowed.                   | No hidden placeholder behavior.            |
| Temporary type mismatch    | Use the narrowest cast only when necessary and record it in `MIGRATION NOTES`. | Debt is visible and removable.             |

## Risks & Concerns

| Concern                                                                                   | Location                                                               | Impact                                                                             | Mitigation                                                                      |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| The ticket says `src/lib/components/` is absent, but it exists and has a primitives icon. | `workdocs/ai/artifacts/TICKET-17-09-2026-01.md`, `src/lib/components/` | A verbatim upstream import would miss reusable local code.                         | Reassess local icon API during execution and adapt it.                          |
| Several upstream dependencies are truly absent.                                           | Paths listed in Dependency Port Map                                    | The base file cannot be completed honestly by stubbing imports.                    | Execute T1-T14 before the base modal task.                                      |
| Upstream confirmation template has a `title?.lengh` typo.                                 | Upstream `modal-confirm.component.html:9`                              | Blindly expanding scope would copy unrelated defective code.                       | Keep confirmation component out of scope.                                       |
| Existing repository test coverage has no modal component sample.                          | `src/lib/**/*.spec.ts`                                                 | Test setup for `IonModal` and Angular component lifecycle needs deliberate design. | Use `TestBed` plus mocked Ionic controller patterns from overlay utility specs. |
