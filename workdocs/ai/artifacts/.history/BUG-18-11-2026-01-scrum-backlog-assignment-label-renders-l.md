---
author: zcode/glm-5.3-flash
session: sess_383b76d2-d4d4-43c4-b3a9-a0c1de89d6cf
date: 2026-11-18
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_383b76d2-d4d4-43c4-b3a9-a0c1de89d6cf"
resolved_at: "2026-11-18"
resolution: "fixed"
resolution_note: "Real cause: lib i18n convention is SINGLE-brace params (I18nParser wraps decaf sf()); the catalog value used {{label}}/{{taskTitle}}. Fixed assignment_name to {label}: {taskTitle} in src/lib/i18n/data en+pt and converted every remaining {{ }} placeholder in both lib catalogs."
---

# BUG-18-11-2026-01 — scrum backlog assignment label renders literal interpolation braces

## Context

Porting the upstream scrum demo page into `src/app/pages/scrum/` (branch `feat/forAngularMergePrepare`, 2026-11-18). The defect was found during visual verification of the live page (`http://localhost:4200/scrum`, playwright-cli screenshot).

## Symptom and evidence

In the scrum backlog component, each task's "assign to sprint" label renders LITERAL single braces around the interpolated parts, e.g. `{Assign to sprint}: {Refine backlog ordering rules}` instead of `Assign to sprint: Refine backlog ordering rules`.

- The i18n key is `component.scrum.backlog.assignment_name` with value `"{{label}}: {{taskTitle}}"` at [src/lib/i18n/data/en.json:731](file:///home/demerson/development/saaskit/angular/src/lib/i18n/data/en.json#L731).
- Catalog coverage (verified by grep on 2026-11-18): the key exists ONLY in [src/lib/i18n/data/en.json:731](file:///home/demerson/development/saaskit/angular/src/lib/i18n/data/en.json#L731) and [src/lib/i18n/data/pt.json:731](file:///home/demerson/development/saaskit/angular/src/lib/i18n/data/pt.json#L731). It is ABSENT from [src/assets/i18n/en.json](file:///home/demerson/development/saaskit/angular/src/assets/i18n/en.json), [src/assets/i18n/pt.json](file:///home/demerson/development/saaskit/angular/src/assets/i18n/pt.json), and all other catalogs searched.
- The binding is at [src/scrum/components/scrum-backlog/scrum-backlog.component.html:48](file:///home/demerson/development/saaskit/angular/src/scrum/components/scrum-backlog/scrum-backlog.component.html#L48):

```html
[label]="'component.scrum.backlog.assignment_name' | translate: { label: (resolvedAssignmentLabel() | translate), taskTitle: titleOf(task) }"
```

Reproduce: serve the app (`npm start`), open `/scrum`, look at any backlog task card's assignment row.

## Suggested fix / starting point

ngx-translate interpolation of `assignment_name` appears not to receive/apply the params: the `{{label}}`/`{{taskTitle}}` placeholders survive as literal text wrapped in single braces. Suspect a double-translation or params mismatch in the translate pipe chain — the inner `resolvedAssignmentLabel() | translate` may already return a translated string, or the component re-translates an already-interpolated string.

Starting points:

1. Compare how sibling components under `src/scrum/components/` pass translate params to `ngx-decaf-select` and other inputs.
2. Check whether the `translate` pipe here is the DcfTranslatePipe (`src/lib/pipes/translate.pipe.ts`) or ngx-translate's own pipe, and whether params propagate through it. Prior related lessons in [workdocs/ai/LESSONS.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md): L-064 (imperative translation resolution freezes at bootstrap language) and the DcfTranslatePipe OnPush raw-key lesson (evidence `src/lib/pipes/translate.pipe.ts`, commit 276347e).
3. Inspect how `ngx-decaf-select` consumes the `label` input — it may interpolate the label itself (`[translatable]="false"` suggests the select does NOT translate internally, so any braces in the passed string are rendered as-is).

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.
