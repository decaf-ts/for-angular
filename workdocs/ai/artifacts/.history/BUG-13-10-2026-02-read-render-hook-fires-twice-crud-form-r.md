---
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
date: 2026-10-13
resolved_by: "claude/sonnet-5.5"
resolved_session: "019gU7beaPL21K2vpAUm7LzS"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "DcfFormDirective.isFormOperation shared predicate; crud-form publishes raw children in READ/DELETE and binds no parentForm; engine session group split to TICKET-13-10-2026-02"
---

# BUG-13-10-2026-02 - READ render hook fires twice on a `@uichild` fieldset (crud-form publishes raw children after initialize)

## 1. Context

- **Found:** 2026-10-13, while investigating why a `@uionrender` hook on the `@uichild` fieldset property `category` of `FieldSetModel` (demo route `/demos/fieldset`) fires 2 times on READ and 1 time on UPDATE.
- **HEAD:** `465e2f3`, branch `refs1_renderOnce`.
- **Not a regression of** `c11856b` (BUG-13-10-2026-01, fieldset `activatePage` single render). That fix removed the timer-driven second render inside the fieldset; the extra READ firing comes from a different path.

## 2. Symptom and evidence

- Verified with a throwaway spec in an isolated worktree (not committed). The fixture was a model with `@oneToMany` plus a `@uichild` fieldset plus a `@uionrender` probe, rendered through `ngx-decaf-renderer` with the crud-form.
- Hook count: **READ = 2, UPDATE = 1**.
- Both READ firings come from two **distinct** fieldset definitions materialized by the renderer:
  - `DcfRendererComponent.renderSources` ([renderer.component.ts:147](../../../src/lib/components/renderer/renderer.component.ts)) -> `renderNode` -> `materializeDefinition` -> `bindRegistries` ([NgxRenderingEngine.ts:1354](../../../src/lib/engine/NgxRenderingEngine.ts)).
  - Only one root `renderRequest` runs.
- Instrumenting `DcfCrudFormComponent.publishDecoratedChildren` ([crud-form.component.ts:199](../../../src/lib/components/crud-form/crud-form.component.ts)) showed three publishes for READ:
  1. `ngOnChanges`, with `formGroup` set: publishes **clones** with `parentForm`.
  2. `ngOnInit` line 271, with `formGroup` set: publishes **clones** with `parentForm`.
  3. `ngOnInit` line 273, after `await this.initialize()`: `formGroup` is now **unset** (the session form still exists), so it publishes the **raw** children list.
- The new definition makes the child renderer's effect ([renderer.component.ts:91](../../../src/lib/components/renderer/renderer.component.ts) / [97](../../../src/lib/components/renderer/renderer.component.ts)) re-materialize the fieldset, so the render hook runs again.
- UPDATE publishes clones all three times, so the hook fires once.

## 3. Root cause

- `DcfFormDirective.initialize` ([form.directive.ts:117](../../../src/lib/directives/form/form.directive.ts)) sets `this.formGroup = undefined` for READ and DELETE, but only **after** initialization.
- `publishDecoratedChildren` reads `formGroup` both before and after that point, so the published shape flips from clones to raw children between passes.
- This behavior was invented locally. The upstream `for-angular` crud-form has no `decoratedChildren` / `publishDecoratedChildren`. Upstream `NgxFormDirective.ts:213` also clears the group in READ, but does not publish children derived from it.
- Related: the READ template passes `[parentForm]="resolvedFormGroup"` ([crud-form.component.html:76](../../../src/lib/components/crud-form/crud-form.component.html)). The getter `resolvedFormGroup` ([crud-form.component.ts:133](../../../src/lib/components/crud-form/crud-form.component.ts)) creates an empty fallback `FormGroup` and stores it in `this.formGroup` even in READ and DELETE, which are not forms.

## 4. Owner rule and chosen fix

**Owner rule (2026-10-13):** READ and DELETE are not forms and have no form groups. This applies to any component.

**Chosen fix (option A):**

1. Add one shared predicate on `DcfFormDirective` ("does this operation have a form?") and use it in every inheriting component.
2. The crud-form publishes the **raw children** list, with a stable reference, in READ and DELETE.
3. `resolvedFormGroup` must not create or store a fallback group in READ and DELETE.

**Spec first:**

- `crud-form.component.spec.ts`: READ and DELETE children carry no `parentForm` and keep the same reference after `initialize`.
- `render-hook-contract.spec.ts`: READ = 1 and UPDATE = 1.

**Likely affected specs:** `crud-form.component.spec.ts`, `render-hook-contract.spec.ts`, `child-model-contract.spec.ts`.

**Out of scope:** the engine-level follow-up (session form group in READ and DELETE) is tracked as TICKET-13-10-2026-02.

## 5. Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
