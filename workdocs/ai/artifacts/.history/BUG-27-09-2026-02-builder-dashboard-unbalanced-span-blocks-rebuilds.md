---
generated_at: 2026-09-27T00:00:00Z
goal: "Unbalanced </span> in builder-dashboard.component.html breaks ng build lib / ng serve rebuild for every other task"
---

# BUG-27-09-2026-02 — builder-dashboard template has unbalanced closing span, freezing all rebuilds

## What was being done

On 2026-09-27 (evening), while fixing the lang-toggle i18n follow-ups, `ng build lib` was run as the compile gate and live verification was attempted against `ng serve app` on port 4200.

## What is broken

`ng build lib` (and therefore every HMR rebuild of the dev server) fails with:

```
src/lib/components/builders/dashboard/builder-dashboard.component.html:98:13 - error NG5002:
Unexpected closing tag "span".
```

Line 98 closes a `</span>` whose opening tag was already closed. The file is uncommitted work from the parallel dashboard-builder session; per the user's touch-only-your-files rule it was left untouched by this session.

## Impact

- No library or app rebuild succeeds while the tag is unbalanced — every agent's verification gate is blocked.
- The running dev server (4200) keeps serving the last good bundle, so recent source changes are invisible in the browser until the fix lands.

## Suggested starting point

Remove the stray `</span>` at line 98 of `src/lib/components/builders/dashboard/builder-dashboard.component.html` (or restore its missing opening tag if the intent was nesting), then confirm `ng build lib` compiles again.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
