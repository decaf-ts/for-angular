# Addendum — formRegistry / formId analysis (2026-10-06)

Session collection folded into the concluded `ngx-form-service-lean` spec: the form-construction
flow was re-traced while diagnosing TICKET-06-10-2026-03 (dashboard page child crud-forms), and
the question "do we need the formRegistry at all?" was assessed end to end. No code changed —
this document records the findings and the agreed target shape.

## The flow as it stands

1. `NgxRenderingEngine.renderRequest` (src/lib/engine/NgxRenderingEngine.ts:641):
   `formGroup = request.parentForm ?? NgxFormService.createForm(formId, isArray)` — the FormGroup
   object is born here; when a caller supplies `parentForm`, `addRegistry(formId, parentForm)`
   ALIASES the fresh id onto the caller's group.
2. `prepareChildren` (src/lib/engine/NgxRenderingEngine.ts:769) registers every field control
   through `NgxFormService.addControlFromProps(session.formId, child.props, parentProps)` —
   controls are born at the engine level, addressed by the id string.
3. Components resolve the group late and BY ID: `crud-form` (`getOnRegistry` in
   `initialize`/`resolvedFormGroup`) and `crud-field.ngOnInit` (`getOnRegistry(formId)`,
   src/lib/components/crud-field/crud-field.component.ts:170). The `formId` travels down the tree
   as an input (renderer → crud-form → crud-field).
4. `session.destroy()` calls `NgxFormService.removeRegistry(formId)` — the registry is also the
   teardown ledger.

## What the registry is actually for (four roles, each assessed)

| Role | Assessment |
|---|---|
| Bridge between `renderRequest` and `prepareChildren` | Both hold the session; the id is only the parameter shape of static methods. A session-carried `formGroup` reference removes it. |
| Late discovery by components | Substitute for threading the object. The object channel already exists (`parentForm` inputs on renderer/crud-form/crud-field; `result.instance.formGroup` assignment); only the threading is optional instead of total. |
| Alias mechanism (`addRegistry(formId, parentForm)`) | Exists solely so id lookups find the caller's group. No lookups, no aliases. |
| Teardown ledger (`removeRegistry`) | Solves a problem the registry itself creates (a global map holding group references leaks when a destroy is missed). |

## Blast radius of removal

`getOnRegistry`/`createForm`/`addRegistry`/`removeRegistry`/`addControlFromProps` have ZERO
consumers outside `src/lib` engine + components (checked `src/app`, `src/stories`, `tools`,
`public-apis.ts` — `NgxFormService` is not publicly re-exported). The wizard is the only
nontrivial consumer pattern and it already defers: when `formId()` is present it does nothing
(crud-wizard.component.ts:182), and its template-mounted path uses `parentForm` injection.

## Verdict and target shape

The registry is an API-shape artifact (static methods keyed by a string, inherited from
upstream), not a domain need. Target shape:

- The render session carries the **FormGroup reference**; `prepareChildren` receives the group
  directly (no id lookup).
- Components resolve `session.formGroup ?? parentForm`; the registry lookup becomes an internal
  fallback (or dies).
- `formId` survives only as an internal session key (logs/teardown), never a public address.
- Cost: total `parentForm` threading across every materialization path (renderer, layout,
  crud-form, crud-field, wizard) — contained in the lib, no external consumer to break.

This fixes the failure class behind TICKET-06-10-2026-03 at the root (dual source of truth:
object channel vs id channel) instead of patching `publishDecoratedChildren`.

## Related open work (form pipeline, 2026-10-06 inventory)

Leftovers from the archived `engine` spec that live in the same pipeline and belong in the scope
of a future form-service phase:

- `ModelPage` still extends `DcfModelDirective` with local `loading`/`isList` signals — the
  `DcfPageDirective` migration the engine analysis listed as follow-up (§6.5).
- `_data` → `data` rename never landed; with a `filter`, `initialize()` writes an array and the
  CRUD leg writes a record into the same signal (engine analysis §4 inconsistency).
- Upstream `globals.props` / `globals.item` unwrapping on component sources — never implemented.

A validity re-check of the archived engine spec against today's code was deferred by the user
(2026-10-06, "deixa que vejo em outra hora") — when it happens, the items above are the
form-service intersection.
