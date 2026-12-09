---
author: zcode/GLM-5.4 (found) — confirmed by claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
---

# BUG-08-12-2026-04 — DcfPageComponent nests main inside ion-content

Found during a WCAG 2.2 AA audit of /features/feature-flags and /models/feature-flags-model (demo app, dark and light), contrast measured on canvas-composited pixels. The full audit is in the session report; app-side workarounds were applied in src/app/pages/feature-flags and src/app/models/FeatureFlagsPageModel.ts.

## Finding

- src/lib/components/page/page.component.html:1-2 renders `<main data-testid="decaf-page">` inside `<ion-content>`, which Ionic 9 gives `role="main"`. axe reports `landmark-main-is-top-level`, `landmark-no-duplicate-main`, `landmark-unique` on every model route (WCAG 1.3.1). App pages that also wrap content in `<main>` inside `ion-content` hit the same (the feature-flags page switched to a div).

## Suggested fix

Use a `div` (or drop the inner landmark) in the page component; grep src/app/pages for `<main` inside `ion-content` and fix the same way; add a spec asserting a single main landmark.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
