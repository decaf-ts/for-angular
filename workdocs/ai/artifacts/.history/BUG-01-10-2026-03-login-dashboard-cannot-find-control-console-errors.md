---
author: claude/claude-opus-5-5
session: 970523c8-8f3b-40a4-b1aa-b52162bb82dc
date: 2026-10-01
resolved_by: "claude/opus-5.5"
resolved_session: "e9513be8-b22c-46c9-b21d-0a96e9b4a273"
resolved_at: "2026-10-06"
resolution: "fixed"
---

# BUG — "Cannot find control with name" console errors on the demo login/dashboard screens

## Symptom

Every browser session on the demo app logs, on the dashboard and login screens:

```
ERROR Error: Cannot find control with name: 'id'
ERROR Error: formGroup expects a FormGroup... (variant)
Cannot find control with name: 'username' / 'secret' / 'name' / 'description'
```

Form-control registration errors from `@angular/forms` (`setUpControl` → `_throwError`), repeated
5× per page load. Observed in every Playwright session since at least 2026-09-30, independent of
the routes work (present at HEAD before those changes).

## Repro

`npx ng serve app`, open http://localhost:4200/dashboard or the login screen with the console open.

## Suspected cause (not investigated yet)

Template binds form controls whose names the backing `FormGroup` does not register: the login form
fields (`id`, `username`, `secret`) and the demo model fields (`name`, `description`) are bound in
templates while the resolved `FormGroup` lacks those controls (missing `formBuilder` registration
or a `[formGroup]` pointing at the wrong group).

## Next step

Inspect the login/dashboard templates against their backing form groups; fix the binding or
register the missing controls; add a spec asserting no console errors on those pages.
