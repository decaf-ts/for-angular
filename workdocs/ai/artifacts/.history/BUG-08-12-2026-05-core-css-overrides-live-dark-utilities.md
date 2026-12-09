---
author: zcode/GLM-5.4 (found) — confirmed by claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
---

# BUG-08-12-2026-05 — prebuilt core.css overrides live Tailwind dark utilities

Found during a WCAG 2.2 AA audit of /features/feature-flags and /models/feature-flags-model (demo app, dark and light), contrast measured on canvas-composited pixels. The full audit is in the session report; app-side workarounds were applied in src/app/pages/feature-flags and src/app/models/FeatureFlagsPageModel.ts.

## Finding

- angular.json styles (around lines 168-169) load `src/tailwind.css` before `src/assets/main.scss`, which pulls the prebuilt `src/assets/core.css`. A `dark:*` utility compiled only in the live build (absent from core.css; the dark variant uses `:where(...)`, zero extra specificity) loses to a base utility such as `.bg-gray-50` that core.css repeats later in the document.
- Symptom: white text on a near-white box in dark mode (1.05:1) on /features/feature-flags with `dark:bg-white/[0.04]`.
- Related: confirmed lesson L-257 in workdocs/ai/LESSONS.md.

## Suggested fix

Load core.css before the live Tailwind output (or exclude the duplicated utilities), then verify a dark-only utility absent from core.css wins; regenerate core.css with `npm run build:lib-css`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
