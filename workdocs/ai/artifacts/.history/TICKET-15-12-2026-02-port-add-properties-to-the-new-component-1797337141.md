---
author: claude/claude-sonnet-5-5
session: 0b598fc3-76e5-474b-8b95-6a23ef76988e
date: 2026-12-15
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by 32342996 (completed by 5fc470c9, e7128be6; approved and closed at 90fd2bfc)"
---

# TICKET-15-12-2026-02: Port add-properties to the new component standard

## Context

Found while bringing upstream `origin/master` (6183eb1e) into branch `DECAF-26_mergingMaster`.
By owner decision, `src/lib/components/add-properties/` (`.ts`, `.html`, `.scss`) was brought as is.
Only change: `import ... from "@ionic/angular/standalone"` changed to `"@ionic/angular"`.

State:
- Upstream ships no spec and no story for this component, so both must be written.
- Not exported from any barrel.
- No consumer in this branch yet. The upstream consumer is the upstream model-builder; ours lives in `src/lib/components/builders/model`.
- Checked only with `tsc`. No template type check, no tests, no build.

## Missing (port rules)

Rules: `workdocs/ai/skills/decaf-angular-component/SKILL.md`, plus `decaf-angular-styling`, `decaf-angular-storybook`, `decaf-angular-testing`. Start with the `decaf-angular-component` skill, Migrate mode.

- `theme.ts`, `README.md`, spec, and a story in `src/stories/`.
- Class name `DcfAddPropertiesComponent`, `@Dynamic()`, base directive or `IDecafComponent`, dark mode via `NgxMediaService`.
- Signals API instead of `@Input`/`@Output`/`EventEmitter`/`ngOnChanges`. Output suffixed `Event`. OnPush. Explicit return types. No `any`. JSDoc.
- i18n keys (en and pt): "Prop name", "Prop value", "New Prop name", "New Prop value", and placeholders "property name" / "property value".
- Accessibility: translated `aria-label` on the icon-only buttons. No inline `style` attribute. No static ids.
- Barrel export in `src/lib/components/index.ts` and public API, once it has a spec.
- Decide the final folder (e.g. under `builders/`) and wire it into the model builder if the port needs it.

## Defects in upstream code (verify and fix during the port)

Verified against `add-properties.component.ts` and `.html` on this branch.

1. **Wrong first argument on row edit.** The template calls `modifyProperty($index, inputlistpropName.value, inputlistpropValue.value)`, but the method is `modifyProperty(propName: string, propValue: any)`. Effects:
   - `propName` receives the row index (a number). Index 0 is ignored by `if (!propName) return`.
   - `propValue` receives the name input value; the value input is dropped.
   - The edit writes under a numeric key instead of the row key.
   Fix: call with `key` and the value input only.
2. **Delete ignores inputObject keys.** `deleteProperty` only deletes from `builtObject`. `objectKeys()` merges `inputObject`, so a key that came from `inputObject` stays listed after delete.
3. **Readonly enforced only in the template.** `readonlyProperties` disables buttons in the HTML, but `modifyProperty` and `deleteProperty` have no guard. Enforce the check in the methods.

## Acceptance

- Defects 1 to 3 have a spec that fails before and passes after.
- Spec and story cover every `theme.ts` slot and the i18n keys.
- Verified in the Storybook dev server (live reload), not by build.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
