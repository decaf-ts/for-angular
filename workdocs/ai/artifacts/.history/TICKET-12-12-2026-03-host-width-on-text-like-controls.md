---
author: claude-code/deepseek-v4.1-flash-2
session: 61abe4cb
date: 2026-12-12
resolved_by: "claude/deepseek"
resolved_session: "8b7416c1-57f3-4f60-a80d-a803798f0d44"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# TICKET-12-12-2026-03 — text-like controls do not fill a flex column

Found 2026-12-12 during the fix round for
BUG-12-12-2026-01 (select host width), from the sibling-control audit in
`workdocs/ai/reports/select-width-2026-12-12.md`.

## What is missing

The host contract now applied to `ngx-decaf-select` and `ngx-decaf-multi-select`
(`display: block`; `width: 100%` unless the host `class` contains the `w-` sequence) is missing on
the other text-like controls: `multi-input`, `input`, `password-field`, `date-picker`,
`time-picker`, `text-area` and `range`. Inside a 300 px flex column they shrink-wrap: multi-input
276 px, input/password-field/date-picker/time-picker 252 px, text-area 224 px, range 217.8 px.

`ngx-decaf-checkbox` and `ngx-decaf-radio` are inline by design and are excluded.

Nothing is blocked today: their current usages sit in block containers, where they fill. The gap is
latent for flex rows and toolbars, which render them narrower than their cell.

## Suggested fix

Apply the same per-component host rule (a small `.scss` wired through `styleUrl`, one per
component) with the same `w-`-guarded default, plus a spec case per component. Keep checkbox/radio
untouched. Re-check each component in a narrow flex row before closing.

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution (2026-12-12)

Resolved with ONE global rule in `src/assets/main.no-core.scss` — the shared structural sheet
both consumer paths load — inside `@layer base`, covering the nine text-like hosts
(`display: block` + `width: 100%`; utilities such as `hidden` and `w-*` win by layer order, so no
class-name guard is needed). Checkbox and radio stay out. `select.component.scss` and
`multi-select.component.scss` were deleted with their `styleUrl` lines, and the unlayered
`:host { display: block }` was removed from `multi-input.component.scss`, so all nine share the
same rule. The browser measurements, the sheet/layer rationale and the screenshots are in
`workdocs/ai/reports/host-width-2026-12-12.md`.

Verification:

```text
$ npm run test:fast -- --include='**/select/select.component.spec.ts' --include='**/multi-select/multi-select.component.spec.ts' --include='**/host-width.spec.ts'
 Test Files  3 passed (3)
      Tests  125 passed (125)

$ npm run test:app
 Test Files  58 passed (58)
      Tests  366 passed (366)

$ rtk proxy npm run lint
All files pass linting.
```

STATUS: DONE
