---
author: claude-code/deepseek-v4.1-flash-2
session: 61abe4cb
date: 2026-12-12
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
