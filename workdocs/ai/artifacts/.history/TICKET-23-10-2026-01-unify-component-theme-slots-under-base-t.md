---
author: zcode/GLM-5.3-Flash
session: zcode-session-2026-10-23-multi-input
date: 2026-10-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "01RD8YPreMfyY964Z6X3XH6J"
resolved_at: "2026-12-02"
resolution: "fixed"
resolution_note: "theme slot is uniform across lib components (commit cfda870c)"
---

# TICKET-23-10-2026-01 — Unify component theme slots under base `theme` property

## What was being done

While creating the new `DcfMultiInputComponent` (`src/lib/components/form-elements/multi-input/`) in the @decaf-ts/for-angular repository on 2026-10-23, the user directed a convention change: the per-component theme class slot should be a UNIFORM `theme` property on `DcfBaseDirective`, not a differently-named property per component (`inputFieldTheme`, `fieldsetTheme`, `multiInputTheme`, ...).

## What is missing / current state

The base slot ALREADY exists now (added in this change): `protected theme: unknown = {}` in `src/lib/directives/base/base.directive.ts`, and `DcfMultiInputComponent` already uses the new convention (`protected override theme: IMultiInputTheme = multiInputTheme;`, template reads `theme.<slot>`).

What is MISSING is migrating the ~30 existing library components to the same convention: each still declares its own named slot (e.g. `protected readonly inputFieldTheme: IInputFieldTheme = inputFieldTheme;`) and its template references that per-component name.

## Suggested migration

Per component:

1. Rename the class slot to `protected override theme: I<Name>Theme = <name>Theme;` (keep the `theme.ts` constant and interface names unchanged).
2. Mechanically replace `<name>Theme.` with `theme.` in the component's `.html`.
3. Update the spec if it references the old slot name (specs usually reference the theme CONSTANT, which is unchanged).

Do NOT mass-edit files carrying uncommitted parallel work — at the time of writing `src/lib/components/layout/layout.component.html`, `src/lib/components/modal/modal.component.ts`, `src/app/AppRoutes.ts` and `src/lib/directives/base/base.directive.ts` had uncommitted changes from another session; coordinate first.

Also update the `decaf-angular-component` skill (`workdocs/ai/skills/decaf-angular-component/SKILL.md`) theme.ts contract section so new components use the uniform `theme` slot instead of a per-component-named one.

## Blocked / validation

Nothing is blocked functionally — this is a consistency/ergonomics sweep.

Validation chain per component touched:

- `npx tsc -p tsconfig.lib.json --noEmit`
- `npx tsc -p tsconfig.spec.json --noEmit`
- `npx ng lint lib`
- targeted `ng test` for the touched spec
- `npm run docs`

## Resolution

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.
