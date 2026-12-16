---
author: claude/glm-5.3-flash
session: TICKET-15-12-2026-03 implementer run
date: 2026-12-15
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by dd3c0d35: documented [hidden] trap and [attr.hidden] pattern in skill and 17 READMEs; reviewer APPROVED"
---

# TICKET-15-12-2026-04 — plain `[hidden]` binding is swallowed by the form-field `hidden` model input

## Found while

TICKET-15-12-2026-03 (model builder parity with upstream tsoxos), slice 4 (blacklist input),
2026-12-15. The builder's new blacklist gates first used `[hidden]` on `ngx-decaf-checkbox`
hosts and the DOM never hid them.

## Symptom and evidence

`[hidden]="cond"` on a `ngx-decaf-*` form control host (checkbox, input, select — anything
extending `DcfFormFieldDirective`) sets the directive's `hidden` **model input**
(`src/lib/directives/form-field/form-field.directive.ts:367`,
`override hidden = model<boolean | CrudOperationKeys[]>(false)`) instead of reaching the
DOM. The element stays visible; a spec asserting `querySelectorAll('[hidden]')` or
`el.hidden` sees nothing (`model-builder.component.spec.ts` M3 failed exactly this way
before switching to `[attr.hidden]`).

Plain `<div [hidden]>` is unaffected (native property binding).

## Suggested fix or starting point

Two non-exclusive options, decided by the kit owner:

1. Rename the form-field `hidden` input (breaking, aligns the kit with the native attribute
   semantics) or alias it under an unambiguous name and deprecate the current one.
2. Document the trap kit-wide (`decaf-angular-component` skill gotchas + component READMEs)
   and keep `[attr.hidden]="cond ? '' : null"` as the host-hiding pattern; the model-builder
   README already records it ("Hide sections with `[attr.hidden]`, never `[hidden]`") and its
   template carries the working pattern.

## What is blocked

Nothing; the model-builder uses the working `[attr.hidden]` pattern and its specs prove the
hiding. The ticket tracks the kit-level decision so every future consumer does not rediscover
the trap per component.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the
same change that completes it; in a team-mode session the orchestrator's closing commit does
it, after the reviewer approves.
