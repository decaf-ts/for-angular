---
author: zcode/GLM-5.4 (found) — confirmed by claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
---

# BUG-08-12-2026-02 — crud-wizard step titles and descriptions are not translated

## Symptom

src/lib/components/crud-wizard/crud-wizard.component.html renders `{{ title.title }}`, `{{ title.description }}` and `{{ pageTitle(currentPage()).title }}` / `.description` without `| translate` (around lines 35-60), so i18n keys such as `stepped-form.step1.title` and `user-request.step1.title` show raw. The upstream `stepped-form.component.html` pipes them through translate. Other labels in the same template (e.g. `locale() + '.previous' | translate`) are translated.

## Suggested fix

Add `| translate` to the step title/description bindings; add a spec asserting a translated step title. Check the theme contract spec still passes.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
