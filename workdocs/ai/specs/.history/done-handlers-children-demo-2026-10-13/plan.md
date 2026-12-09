# Handlers children demo

## Problem

A `@uichild` child inherits the `@uihandlers` of the model class it links to (owner decision 2026-10-13,
see `workdocs/ai/analisys/uichild-handlers-inheritance-2026-10-13.md`). That behavior is pinned only by
contract specs against `getDecorators`; no route renders it. The 61-route probe cannot catch a regression
because no existing route has a child whose linked model carries a `render` handler, and the route probe
showed identical output before and after the revert. The team will discuss the behavior later, so the
owner needs something to look at in the browser. The source gives no figures.

After this ships, `/handlers/children` shows, with visible toasts, which child runs which handler.

## Flow

Reuses `RenderProbeHandler.show` (toast helper) and the existing handlers menu group instead of a new toast mechanism.

1. route `/handlers/children` -> `AppRoutes.handlers` (exists) - one new child entry with `model: ChildHandlersDemoModel`
2. `NgxRenderingEngine.toFieldDefinition` (exists) - builds the root and each `@uichild` child; each child receives the linked class `@uihandlers` unless its `@uichild` props declare `handlers`
3. `NgxRenderingEngine.bindRegistries` (exists) - runs the `render` hook once per node that has one
4. `ChildHandlersDemoHandlers` (new, no door - placement per conventions) - three handler classes, each toasting a fixed label
5. out: three toasts and the form with three fieldsets

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `ChildHandlersDemoModel` - root demo model with three `@uichild` fieldsets, lives in `src/app/models` |
| domain | existing: `bin/route-probe.mjs` `ROUTES` gains one path; nothing else branches on it |
| stored data | nothing to migrate; the demo model is not persisted by the demo |

## Relations

`None - no stored-data shape change`

## Surface

| Route | In | Out | Status |
| --- | --- | --- | --- |
| `GET /handlers/children` | none | root form, fieldsets `inherited`, `declared`, `nested` (with grandchild) · toasts | `200` |

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| None | - | - |

- Nothing else in this change is hard to reverse

## Criteria

### S1: the route shows which handler each child runs (P1)

Opening `/handlers/children` renders the three children and one labelled toast per handler that should run, except the grandchild, which shows the known double run.

**Acceptance Criteria**

1. WHEN `/handlers/children` opens THEN the system SHALL render the root form with three fieldsets (`inherited`, `declared`, `nested`) and the nested model's own fieldset, with zero console errors
2. WHEN the route renders THEN the system SHALL show the toast `Child render [inherited]` exactly once, run by the child whose `@uichild` declares no handlers and whose linked model class has `@uihandlers({ render })`
3. WHEN the route renders THEN the system SHALL show the toast `Child render [declared]` exactly once and SHALL NOT show the toast of the handler on that child's linked model class, because the declared `@uichild` `handlers` replace it
4. WHEN the route renders THEN the system SHALL show the toast `Child render [nested]` once for the nested child and the toast `Child render [grandchild]` twice for its linked grandchild (KNOWN DEFECT: a node created inside a fieldset runs its render hook twice because `activatePage` replaces the children with fresh objects; the test pins the observed count and flips when the defect is fixed)
5. The system SHALL show no toast from the root model, which declares no `@uihandlers`
6. WHEN the route renders THEN the system SHALL show exactly five render toasts in total: `inherited`, `declared`, `nested` and `grandchild` twice

**Independent test:** open `/handlers/children`, count the five toasts.

### S2: the route is reachable and guarded by the probe (P2)

**Acceptance Criteria**

7. The system SHALL expose the route in the handlers menu group with the label key `menu.handlers.children` translated in `en` and `pt`
8. WHEN `npm run probe:routes` runs THEN the system SHALL include `/handlers/children` in `ROUTES` and record the five toasts and no console error for it

**Independent test:** run the probe with `ONLY=/handlers/children`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Array-valued `@uichild` in the demo | needs loaded `_data` and persistence; the contract spec `ui-decorators-contract.spec.ts` already pins it |
| READ and UPDATE views of the handlers model | not part of the child-handler question |
| Seeds | project rule: never generate seeds unless asked |
| Any engine change | the demo documents current behavior; the team discusses it later |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Demo is permanent | stays in the handlers group | owner has not said it is temporary; it documents a decision pending team discussion | n |
| Root model has no pk and is not submitted | `extends Model` with one `title` text field | the demo is about render hooks, not persistence | n |
| Double grandchild toast | kept visible, not deduplicated | hiding it would erase the evidence of the defect; a BUG is filed | y |
| Toast label format | `Child render [<name>]` fixed per handler class | makes the probe comparison deterministic | n |
| Implementer | Codex gpt-6-luna, reasoning high, isolated worktree | owner said to send it to Codex; standing rule Luna always high | y |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `/handlers/children` | empty, loading, error, unauthorised states | n/a - a static demo form with no data load or guard |
| screen `/handlers/children` | density and ordering | AC 1 |
| screen `/handlers/children` | destructive action confirms | n/a - nothing destructive is rendered |
| menu entry | label and translation | AC 7 |

## Sources

- `workdocs/ai/analisys/uichild-handlers-inheritance-2026-10-13.md` - behavior to demonstrate
- TICKET-10-10-2026-01 item 1 - the probe this route joins
