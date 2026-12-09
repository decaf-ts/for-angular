# ModalComponent Port Specification

## Problem Statement

`NgxRenderingEngine.getModal()` currently throws because its upstream `ModalComponent`
dependency was not ported. Decaf UI flows that request an engine modal therefore fail at
runtime even though the engine contract requires an `IDecafModal`.

## Goals

- [ ] Port the upstream base `ModalComponent` as an Angular 21/Ionic 9 standalone component.
- [ ] Make `NgxRenderingEngine.getModal()` create and return that component instead of throwing.
- [ ] Export the tested component through the existing top-level component barrel and public API.
- [ ] Close TICKET-17-09-2026-01 by moving it to the artifacts history in the completing change.

## Out of Scope

| Feature                                                    | Reason                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `ModalConfirmComponent` and its alert/confirmation helpers | It remains explicitly excluded after review; its CRUD confirmation behavior is not required by `getModal()`. |
| New modal API or behavior beyond the upstream base modal   | This is a compatibility port, not a redesign.                                                                |
| Changes to Ionic or Decaf dependency versions              | The repository intentionally targets Angular 21 and Ionic 9.                                                 |

---

## Assumptions & Open Questions

| Assumption / decision      | Chosen default                                                                                                    | Rationale                                                                                                        | Confirmed? |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------- |
| Base modal scope           | Port `ModalComponent` and its module-level helpers needed by the base component; exclude `ModalConfirmComponent`. | The reviewed decision keeps the ticket focused on `getModal()` while avoiding independent confirmation behavior. | Yes        |
| Missing local dependencies | Include every verified absent direct dependency and its required upstream directive chain as ordered tasks now.   | The reviewed decision removes the execute-time deferral; stubbing remains prohibited.                            | Yes        |
| Ionic adaptation           | Replace upstream `@ionic/angular/standalone` imports with `@ionic/angular`.                                       | Ionic 9 exposes standalone Angular symbols from the package root.                                                | Yes        |
| Component structure        | Keep template bindings in `modal.component.html` and styles in `modal.component.scss` via `styleUrl`.             | Confirmed lessons L-006 and L-007.                                                                               | Yes        |
| Type divergence            | Document every temporary porting cast in a plain `MIGRATION NOTES` block below the module header.                 | Confirmed lesson L-003 and repository decision.                                                                  | Yes        |

**Open questions:** none — reviewed scope and dependency decisions are recorded above.

---

## User Stories

### P1: Engine-backed modal

**User Story**: As a Decaf UI consumer, I want the rendering engine to create a modal so that modal-based flows do not throw at runtime.

**Why P1**: The engine’s abstract contract is currently unusable for every modal caller.

**Acceptance Criteria**:

1. WHEN `NgxRenderingEngine.getModal()` receives component properties and optional Ionic modal options, THEN it SHALL create the ported base `ModalComponent`, apply the properties and options, and return it as `IDecafModal`.
2. WHEN a base modal is opened with inline content, THEN it SHALL render the configured title, header controls, and inline content using the upstream top-or-bottom placement behavior.
3. WHEN a base modal is cancelled or confirmed, THEN it SHALL dismiss the Ionic modal with the corresponding upstream action role and emit the upstream dismissal detail.
4. WHEN the base modal is configured as expandable, fullscreen, lightbox, borderless, or header-transparent, THEN it SHALL apply the corresponding upstream template classes and stylesheet behavior.

**Independent Test**: Instantiate the ported component with mocked Ionic modal control, verify creation/presentation and confirm/cancel roles, then call `getModal()` and verify it returns the created base modal.

### P1: Safe public migration

**User Story**: As a library consumer, I want the tested modal component exported from the package so that I can import it without reaching into private paths.

**Why P1**: A component not reachable through `public-apis.ts` is not a usable library feature.

**Acceptance Criteria**:

1. WHEN the modal files are migrated, THEN they SHALL retain upstream documentation except where Angular 21/Ionic 9 or local paths make it factually incorrect.
2. WHEN a modal source file is exported, THEN it SHALL have a colocated test updated or created in the same change.
3. WHEN the component barrel is updated, THEN `src/lib/public-apis.ts` SHALL continue exporting only the top-level `components` barrel and the barrel SHALL list the base modal file alphabetically by path.
4. WHEN the ticket-resolving change completes, THEN it SHALL move `workdocs/ai/artifacts/TICKET-17-09-2026-01.md` to `workdocs/ai/artifacts/.history/` in that same change.

**Independent Test**: Compile the library and specs, then import the modal through the package public API in the test compilation surface.

## Edge Cases

- WHEN modal props omit `globals.operation`, THEN the modal creation path SHALL assign the upstream default create operation.
- WHEN `inlineContent` is an `HTMLElement`, THEN the modal SHALL convert it to HTML before trusting it for the existing Angular HTML binding.
- WHEN no tag, model, or inline content is available, THEN the modal SHALL show the loading state rather than an empty body.
- WHEN a dependency needed by the base modal is absent from `src/lib`, THEN the migration SHALL port it through its ordered task before the modal task consumes it.

## Implicit-Requirement Sweep

- Input validation and bounds: N/A because this migration preserves component input behavior; it introduces no external trust boundary.
- Failure and partial failure: covered by the ordered dependency ports and the engine creation tests.
- Idempotency, retry, auth, rate limits, persistence, external calls, concurrency, data lifecycle, and observability: N/A because the component is an in-process Ionic overlay adapter.
- State-transition integrity: covered by the open, expand, confirm, cancel, and dismissal acceptance criteria.

## Requirement Traceability

| Requirement ID | Story                     | Phase  | Status   |
| -------------- | ------------------------- | ------ | -------- |
| MODAL-01       | P1: Engine-backed modal   | Design | In Tasks |
| MODAL-02       | P1: Engine-backed modal   | Design | In Tasks |
| MODAL-03       | P1: Engine-backed modal   | Design | In Tasks |
| MODAL-04       | P1: Safe public migration | Design | In Tasks |
| MODAL-05       | P1: Safe public migration | Design | In Tasks |
| MODAL-06       | P1: Safe public migration | Design | In Tasks |
| MODAL-07       | P1: Engine-backed modal   | Design | In Tasks |

**Coverage:** 7 total, 7 mapped to tasks, 0 unmapped.

## Success Criteria

- [ ] `getModal()` no longer throws the ticket-specific `InternalError` and returns a working base modal.
- [ ] The base modal, its test, story, barrel export, and ticket archival are completed together.
- [ ] The mandatory typecheck, lint, and Angular test chain passes after every implementation task.
