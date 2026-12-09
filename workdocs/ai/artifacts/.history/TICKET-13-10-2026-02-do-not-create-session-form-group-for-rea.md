---
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
date: 2026-10-13
resolved_by: "claude/sonnet-5.5"
resolved_session: "019gU7beaPL21K2vpAUm7LzS"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "isFormOperation predicate in shared/helpers; engine creates no session/result form group in READ/DELETE (explicit parentForm respected); DcfFormFieldDirective.activeFormGroup tolerates absence; route probe 62 routes clean after repeats"
---

# TICKET-13-10-2026-02 - Do not create a session form group for READ and DELETE

## Context

Found on 2026-10-13 while fixing BUG-13-10-2026-02 (READ render hook fires twice).

Owner rule: READ and DELETE are not forms and have no form groups, for any component.

## What is missing and what stands in its place

The rule is enforced late and in one place only:

- `DcfFormDirective.initialize` sets `formGroup = undefined` for READ and DELETE, but only after the session has already been built ([form.directive.ts:117](file:///home/demerson/development/saaskit/angular/src/lib/directives/form/form.directive.ts#L117)).

The engine still creates a form group for every root render, regardless of operation:

- `NgxRenderingEngine.renderRequest`: `session.formGroup = request.parentForm ?? new FormGroup/FormArray`, and `result.formGroup` ([NgxRenderingEngine.ts:647-648](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L647-L648), [:659](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L659)).
- `materializeDefinition`: `session.formGroup = new FormGroup({})` when the node has children ([NgxRenderingEngine.ts:706](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L706)).

Components read `session.formGroup` before the directive clears it:

- [crud-form.component.ts:133-150](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts#L133-L150) (`resolvedFormGroup`) and [:262](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts#L262).
- [crud-wizard.component.ts:108](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-wizard/crud-wizard.component.ts#L108).
- [fieldset.component.ts:492-506](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts#L492-L506).

BUG-13-10-2026-02 fixes the symptom with a shared predicate on `DcfFormDirective` (option A). This ticket is the root fix (option B).

Blocked or at risk without it: any component that reads `session.formGroup` during READ or DELETE can still bind to a control-less group.

## Starting point

- Do not create `session.formGroup` (nor `result.formGroup`) when the resolved operation is READ or DELETE.
- Reuse the predicate introduced by BUG-13-10-2026-02 so the rule has one definition.
- Risk NOT yet verified: `crud-field`, `fieldset`, `crud-wizard` and other children may assume a session group always exists. Probe before changing:
  - `npm run probe:routes` against two commits, then `npm run probe:compare` (see [LESSONS.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md), L-228).
  - Contract specs in `src/lib/engine/contract/`.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
