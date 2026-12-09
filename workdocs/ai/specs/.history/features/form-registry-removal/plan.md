# Form registry removal

## Problem

Every engine render mints a string `formId`, stores the tree's root `FormGroup` in a global static
`Map` (`NgxFormService.formRegistry`), and threads the id down the component tree as an input
(renderer → layout → crud-form → crud-field, fieldset, wizard). Components then look the group up
by id (`getOnRegistry`) instead of receiving the object, and the render session must remember to
delete the entry on teardown (`removeRegistry`), or the group leaks for the app's lifetime.

The object that matters is already reachable without the id: every form component already
declares a `session` input that the engine injects, and the session already owns the tree's
teardown. The id is an API-shape artifact inherited from upstream (static methods keyed by a
string), not a domain need. It costs: two parallel channels for the same group (id lookup vs
`parentForm`/`formGroup` object), an alias mechanism (`addRegistry(formId, parentForm)`) that
exists only so id lookups find a caller-supplied group, a public `formId` input on six components,
and a teardown ledger that solves a leak the registry itself creates. Evidence:
`workdocs/ai/specs/.history/features/ngx-form-service-lean/form-registry-analysis.md` (2026-10-06).

When this ships, the form group follows the render tree by reference only: it is created when the
session renders, reached through `session.formGroup`, and collected with the tree. No id, no
global map, no alias, no manual registry teardown. Form behavior (controls, validation, payloads)
is byte-identical.

Re-verification of the 2026-09-18 analysis (`workdocs/ai/specs/.history/form-service/NgxFormService-analysis-2026-09-18.md`)
against today's code: SEC-01 (intermediate group registered with leaf props), SEC-02 (`formGroup`
on scalar leaf props), SEC-03 (`required: false` validator filter) and SEC-09 (duplicate
`isUniqueOnGroup` branches) are already fixed; SEC-05 factories are gone. What remains of SEC-04
(global static state) is exactly the `formRegistry` this plan removes; `getControlFromForm` is the
only registry-coupled dead method left. Precision on the user's thesis: controls are not created
by each field's own `ngOnInit`; the engine pre-creates the whole control tree in
`prepareChildren` before components exist. What follows the Angular lifecycle is the group's
**reference** (held by the session and the components, collected with them) — which is exactly
why no registry is needed.

## Flow

Reuses the existing `RenderSession` (already injected into every form component through its
`session` input and already the teardown owner) instead of a second addressing channel.

1. `DcfRendererComponent` (exists) → `NgxRenderingEngine.renderRequest` (exists) - sets
   `session.formGroup = request.parentForm ?? new FormGroup/FormArray` (door 1); no id, no alias
2. `NgxRenderingEngine.prepareChildren` (exists) - for editable children calls
   `NgxFormService.addControlFromProps(session.formGroup, props, parentProps)` (door 2); the
   readonly / no-form gate reads `session.formGroup`
3. `NgxRenderingEngine.materializeDefinition` (exists) - injects `session` (already) and no longer
   injects `formId`
4. `DcfCrudFieldComponent` / `DcfCrudFormComponent` / `DcfCrudWizardComponent` /
   `DcfFieldsetComponent` / `DcfLayoutComponent` (exist) - resolve the engine group from
   `session()?.formGroup` exactly where they called `getOnRegistry(formId())`; template-mounted
   usage keeps the `parentForm` fallback unchanged
5. out: `RenderSession.destroy()` (exists) drops its `formGroup` reference; nothing global remains

## Impact

| Front | What changes |
| --- | --- |
| domain | removed term: `formId` - the render-tree form address; read today by `crud-field.ngOnInit`, `crud-form.initialize`/`resolvedFormGroup`, `crud-wizard.decoratedChildren` (as "engine-managed" flag), `renderer.render` (definition branch), templates of crud-form/layout/fieldset, `login.page.spec`, `NgxRenderingEngine.spec`, `crud-field.spec`, `fieldset.spec`, `NgxFormService.spec` |
| domain | existing term: `RenderSession` gains `formGroup` - the tree's root form parent; `formId` removed from `IDcfRenderSession` and `IDcfRenderResult` |
| domain | `NgxFormService` loses `formRegistry`, `createForm`, `addRegistry`, `getOnRegistry`, `removeRegistry`, `getControlFromForm`; `addControlFromProps` takes a `FormParent` instead of an id. The `controls` WeakMap stays (weak, no leak) |
| domain | `NgxRenderingEngine` loses `newFormId`/`formIdCounter` and the legacy `static destroy(_formId)` |
| domain | `DcfFormDirective.parentFormId` input (unused) removed |
| DOM | crud-form `<form id>` changes from `container-<formId>` to `container-<uid>`; no selector in `src/`, e2e or stories reads it |
| docs | READMEs of crud-form, crud-field, crud-wizard, layout, renderer, button and skills `decaf-angular-component`, `decaf-angular-renderer` (+ references) mention `formId`/registry and are updated |
| stored data | nothing to migrate - in-memory only |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over a route. The public TypeScript API change is recorded as door 3.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. session owns the group | `IDcfRenderSession.formGroup?: FormParent`, set once in `renderRequest` before materialization; `formId` removed from session and result | keep `formId` as an internal session key - keeps a second address with no reader |
| 2. form service addresses by object | `NgxFormService.addControlFromProps(form: FormParent, props, parentProps?)`; registry API deleted | keep the registry as an internal fallback - two sources of truth for one group, the failure class behind TICKET-06-10-2026-03 |
| 3. public inputs removed | `formId` input removed from crud-field, crud-form, crud-wizard, fieldset, layout, renderer; `parentFormId` removed from `DcfFormDirective` | deprecate and ignore - a dead input silently binds nothing, worse than a compile error in consumers |
| 4. engine group wins for fields | crud-field resolves `session()?.formGroup` first, then `parentForm` (same precedence `formId` had); crud-form keeps own `formGroup` > `parentForm` > `session()?.formGroup` | route fields through `parentForm` only - a nested `parentForm` plus the root-relative `path` lookup makes `get()` miss |

- Correction to door 4 (orchestrator review, 2026-10-06): on HEAD `crud-form.initialize()` assigned the registry group to `formGroup` synchronously in `ngOnInit`, so the effective crud-form precedence was own `formGroup` > engine group > `parentForm`. Parity keeps that order (`initialize()` assigns `session()?.formGroup` when `formGroup` is unset); the `resolvedFormGroup` getter order only matters before `ngOnInit`.
- Rejected design: moving control creation into each field's `ngOnInit`/`ngOnDestroy`. It changes
  which controls exist for hidden/readonly/not-yet-mounted fields and therefore the submit
  payloads; out of this feature.
- Nothing else in this change is hard to reverse.

## Criteria

### S1: Characterize current form behavior before touching it (P1)

Regression specs land first, green on HEAD, with no reference to `formId`, the registry or any
symbol this feature removes, and must pass unchanged after the refactor.

**Acceptance Criteria**

1. WHEN `DemoModel` renders for CREATE through the engine THEN the system SHALL produce a root `FormGroup` whose control tree (keys, nested `@uichild` groups, `FormArray` for multiple collections) equals the literal tree frozen from HEAD
2. WHEN a model renders through the engine THEN each materialized crud-field's `formControl` SHALL be the same object as `root.get(path)` of the rendered tree
3. WHEN the characterized `DemoModel` CREATE and UPDATE forms are submitted THEN the system SHALL emit payloads deep-equal to the literals frozen from HEAD
4. WHEN two renders of the same model are alive at once THEN the system SHALL give them distinct root groups with no shared control objects
5. WHEN a render request supplies `parentForm` THEN the system SHALL add the tree's controls to that same group object and SHALL leave the group and its controls intact after the session is destroyed
6. WHEN a renderer re-renders the same model THEN the system SHALL bind the new tree to a fresh root group containing no control object from the previous tree
7. WHILE the operation is READ or DELETE the system SHALL register zero controls in the tree's root group
8. WHEN the wizard renders through the engine and when it is template-mounted with `parentForm` THEN the system SHALL keep its current page validation and final root payload
9. WHEN a repeatable fieldset adds a row THEN the system SHALL keep its current row group structure and extracted collection data

### S2: Session-carried form group, no registry (P1)

**Acceptance Criteria**

10. WHEN `renderRequest` materializes a tree THEN the system SHALL expose the tree's root form parent as `session.formGroup` and as `result.formGroup`, the same object
11. The system SHALL contain no `formRegistry`, `createForm`, `addRegistry`, `getOnRegistry`, `removeRegistry`, `getControlFromForm`, `newFormId` or `formId` identifier under `src/`
12. WHEN a crud-field is materialized by the engine THEN the system SHALL resolve its control from `session.formGroup` by its `path`
13. WHERE a crud-field or crud-form is template-mounted with `parentForm` and no session the system SHALL resolve its group from `parentForm` as today
14. WHEN a session is destroyed THEN the system SHALL leave no reference to its form group in any static structure of `NgxFormService` or `NgxRenderingEngine`
15. The system SHALL pass `tsc` for lib and spec configs, `ng lint lib`, `ng build lib` and the Storybook build with exit 0
16. The full `ng test app` suite SHALL have no failing test other than the ones failing on the pre-change baseline

**Independent test:** render `DemoModel` CREATE in the demo app, fill, submit, and compare the payload with the pre-change run.

## Out of scope

| Excluded | Why |
| --- | --- |
| Field-owned control creation (`ngOnInit`/`ngOnDestroy`) | changes payload semantics for hidden/readonly fields; separate decision |
| `@Injectable` NgxFormService, typed reactive forms | separate refactor (old analysis P2/P3) |
| TICKET-06-10-2026-03 (dashboard page child crud-forms) | timing cause, not the registry; stays open unless a check happens to prove it fixed |
| `ModelPage`/`_data` rename/`globals.props` leftovers from the archived engine spec | unrelated pipeline items |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| External consumer apps binding `[formId]` | break at compile time | user: nobody uses it (2026-10-06) | y |
| Renderer definition branch with `formId` and no owner session | dropped - no form context without a session | every in-repo producer of `formId` also passes `session`; user delegated | y |
| Wizard "engine-managed" discriminator | `session()?.formGroup` present (wizard gains a `session` input like crud-form) | same meaning `formId()` had: the engine owns control registration; user delegated | y |
| crud-form DOM id | `container-<uid()>` | `uid` is the base directive's unique id; no reader of the old id; user delegated | y |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen (forms rendered by the engine) | empty, loading, error, unauthorised states | n/a - unchanged; this is an internal wiring change with identical rendered output (AC 1-3) |
| screen | destructive action confirmation | n/a - no new action |
| TypeScript API (exported components/types) | versioning | Landing door 3; consumer-migration skill covers consumers |

## Sources

- `workdocs/ai/specs/.history/features/ngx-form-service-lean/form-registry-analysis.md` - target shape agreed 2026-10-06
- user direction 2026-10-06: components do not need a form id nor a form registry; the group follows the component tree lifecycle
