# TICKET-14-12-2026-06 — planner report

**Base commit:** 20baab2a

Artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-06-crud-form-gaps-block-a-pure-pin-form-model.md`
(owner decisions of 2026-12-14: scope is ONLY points 3, 5a, 5b; points 1, 2, 4 live in
TICKET-14-12-2026-13, TICKET-14-12-2026-11 and TICKET-14-12-2026-05+10).
Evidence: `evidence/INVESTIGATION.md`.

## Playbook: feature

Ticket route (orchestrated flow classification: 4 production files, no data migration, no broken
public contract — under the 10-file spec threshold). Existing TICKET artifact is the source; no
new artifact written.

## Trace

- Class chain: `DcfCrudFormComponent extends DcfFormDirective extends DcfParentComponentDirective
  … extends DcfBaseDirective`. The base declares the `className` input and an `elementClass`
  getter (`base.directive.ts:570-578`); crud-form inherits but never binds `elementClass` in its
  template — the caller class is silently dropped.
- Error chain: `DcfCrudFieldComponent extends DcfFormFieldDirective`; the error text is produced
  only by the directive's `getErrors` (`form-field.directive.ts:686-703`, prefix at `:700`) and
  rendered by crud-field's own template (`crud-field.component.html:205`) or by standalone field
  templates through the same inherited method.

## Still applies

YES — all three points open at base, at HEAD and in the working tree (proof in
`evidence/INVESTIGATION.md`, checked 2026-12-14).

## Data shape

n/a — presentational contract additions (an always-rendered root class binding; a string input
with a default). No data model or persistence change.

## Throughput

- Blocking first steps: slice 1 (point 3) edits `crud-form.component.html`, the file the
  TICKET-14-12-2026-05+10 implementer is editing right now — branch `task/TICKET-14-12-2026-06`
  must be created only AFTER that task's crud-form work has merged (orchestrator ordering).
- Independent workstreams: point 3 (crud-form files) and point 5a (`form-field.directive.ts`)
  touch disjoint production files; they could run in parallel, but see the next line.
- Shared mutable state: none introduced. `form-field.directive.ts` is shared read-wise (every
  field component inherits it), which is why the full suite runs once at the end.
- Smallest safe decomposition: ONE implementer, sequential slices — ~4 production files, two
  red/green commit pairs.

## Decision

- **Point 3 (crud-form `className` root).** Shape is owner-mandated (the D5-R analog), one
  obvious shape — the proposals subagent step is skipped. `CrudFormComponentClass =
  'dcf-crud-form-component'` exported const in `crud-form/theme.ts`;
  `override get elementClass()` returning `` `${CrudFormComponentClass} ${this.className()}`.trim() ``
  in `crud-form.component.ts`; a root `<div [class]="elementClass">` wrapping the whole
  `@if (fullscreen())` block in `crud-form.component.html` (insert as line 1, close after the
  `@else` closing brace — OUTSIDE the container and the card, so the container's `> *` and
  `> :last-child` selectors keep their meaning). Rejected alternative: binding on the existing
  `<form>`/`<section>` — they are branch-exclusive, never always-rendered; binding through the
  card's `className` input would forward a caller class to a child component, against the owner
  decision ("nothing forwarded to child fields").
- **Point 5a (`errorPrefix`).** The input lives on `DcfFormFieldDirective`
  (`src/lib/directives/form-field/form-field.directive.ts`), NOT on crud-field. Reason:
  `getErrors` — the only place the prefix exists — is declared there; crud-field renders its
  error through its own inherited `getErrors`, so a directive-level input covers crud-field AND
  every standalone field with zero forwarding, and the engine's props→inputs materialization
  makes `@uielement('ngx-decaf-crud-field', { errorPrefix: '' })` work as-is. Declaration:
  `` errorPrefix = input<string>('* '); `` matching the neighbouring convention (no `readonly`),
  and `getErrors` composes `` `${this.errorPrefix()}${this.getErrorMessage(errors[0])}` `` —
  default output byte-identical, empty string removes the prefix. Proof lives in
  `form-field.directive.spec.ts` (it already owns the exact-text fixture machinery): default
  case (the existing exact-text tests), plus `errorPrefix: ''` and one custom prefix through
  `setInput`. The decorator→input step is the engine's existing props→inputs contract — no new
  engine proof needed.
- **Point 5b (space-less custom error → `errors.` lookup).** Upstream `master` behaves exactly
  the same (`NgxFormFieldDirective.ts:621-627`, `:664` — see `evidence/INVESTIGATION.md`).
  Per the owner rule "Not done here is not a gap by itself": expected behaviour, NO change.
  Recorded here so the reviewer does not re-open it.

### Instruction-conflict resolution (noted, not flagged)

The batch lesson says screenshots go in the flow folder's `evidence/`; the owner rule
(instructions.md, 2026-12-12) says screenshots are NEVER committed and live under
`workdocs/ai/reports/<task>-shots/` (gitignored there). Resolution: screenshots go to
`workdocs/ai/reports/TICKET-14-12-2026-06-shots/` (never committed, referenced by path from the
evidence notes); non-screenshot evidence stays in this folder's `evidence/`.

## Complexity

- Score: 4
- Justification: 4 production files + 2 spec files + 1 component README, 0 one-way doors
  (additive input with default-preserving behaviour; root div outside every CSS child selector),
  ~7 new checks, regression risk contained (default output byte-identical; shared directive →
  full suite once at the end).

## Tokens

- planner: not available
