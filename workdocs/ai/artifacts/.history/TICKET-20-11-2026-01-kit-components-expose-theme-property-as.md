---
author: zcode/glm-5.3-flash
session: sess_383b76d2-d4d4-43c4-b3a9-a0c1de89d6cf
date: 2026-11-20
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_383b76d2-d4d4-43c4-b3a9-a0c1de89d6cf"
resolved_at: "2026-11-20"
resolution: "fixed"
resolution_note: "Convention settled: exposing property is always 'theme' (override where the base directive declares the slot); const keeps <x>Theme. Renamed 48 lib/secondary + 32 agent component files, 31 agent templates, switcher consumer; skill contract paragraph updated. Verified: tsc x2 PASS, lint 0 errors, full suite delta vs main baseline = 0 new failing files."
---

# TICKET — kit components expose the theme property as `<x>Theme` instead of the skill-mandated `theme`

## Context

While creating `DcfRangeComponent` (src/lib/components/form-elements/range/, 2026-11-20), the
`decaf-angular-component` skill's theme contract ("The component property that exposes the theme
to the template is always `theme`... Never `mathInputTheme`-style properties (smell S4)")
conflicts with the validated analog: `DcfCheckboxComponent`
(src/lib/components/form-elements/checkbox/checkbox.component.ts#L55) exposes
`protected readonly checkboxTheme: ICheckboxTheme = checkboxTheme`, and the new component
mirrored it with `rangeTheme` (src/lib/components/form-elements/range/range.component.ts#L52).

## What is missing

A kit-wide decision and consistency pass. Either:

1. Rename the exposing property to `theme` (override of the base directive slot) across
   form-elements components and amend any template/spec callers, or
2. Amend the skill's `theme.ts` contract to bless the `<x>Theme` property name (keeping the
   const name rule).

Until then, every new component faces the same ambiguity and half the kit disagrees with the
skill text.

## Suggested fix / starting point

- Inventory the exposing property names across src/lib/components (grep `Theme = ` and
  `Theme;`).
- Pick one convention with the owner.
- Apply mechanically with spec updates in the same change.
- Update the skill paragraph in workdocs/ai/skills/decaf-angular-component/SKILL.md
  accordingly.

## Closing instruction

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same
change that completes it.
