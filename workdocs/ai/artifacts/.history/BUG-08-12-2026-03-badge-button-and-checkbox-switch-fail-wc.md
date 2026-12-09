---
author: zcode/GLM-5.4 (found) — confirmed by claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
---

# BUG-08-12-2026-03 — badge, button and checkbox switch variants fail WCAG contrast

Found during a WCAG 2.2 AA audit of /features/feature-flags and /models/feature-flags-model (demo app, dark and light), contrast measured on canvas-composited pixels. The full audit is in the session report; app-side workarounds were applied in src/app/pages/feature-flags and src/app/models/FeatureFlagsPageModel.ts.

## Findings

- src/lib/components/badge/theme.ts:102,104,111-115 — `DcfBadgeComponent` `light.success` 3.31:1 and `light.warning` 2.86:1 in light mode; `solid.success` 2.33:1, `solid.error` 3.81:1, `solid.warning` 1.98:1, `solid.light` 2.60:1 (all need 4.5:1, WCAG 1.4.3). `outline` variants pass (success 6.54/4.63, warning 5.78/5.41, error 5.58/6.81 light/dark). App workaround: `fill="outline"` on the feature-flags page.
- src/lib/components/button/theme.ts:134,136,193,215 — `primary.outline` border `border-primary-500` 2.13:1 on the dark card #171f2e; `default.outline`/`light.outline` `dark:border-gray-700` 1.60:1; `primary.solid` fill boundary 2.13:1 vs dark card (need 3:1, WCAG 1.4.11). App workaround: `color: 'medium'` on the Reset button.
- src/lib/components/form-elements/checkbox/theme.ts:122,127-140 and checkbox.component.html:32-46,77-90 — switch (`switcher`) unchecked track 1.34:1 dark / 1.24:1 light, checked track 2.13:1 vs dark card (WCAG 1.4.11); track lacks `shrink-0` and compresses to 26-37px at 320px (1.4.10); the switch input has no `role="switch"` (4.1.2).

## Suggested fix

Adjust the theme slots to tokens that pass in both palettes; add theme contract assertions; add `shrink-0` and `role="switch"`.

Also note: `DcfBadgeComponent` (badge.component.ts:80) has no `translatable` input, unlike card title/description, so model routes cannot pass i18n keys to badges.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
