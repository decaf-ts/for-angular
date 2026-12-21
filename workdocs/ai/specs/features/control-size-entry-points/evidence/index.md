# Evidence index — control sizes in the secondary entry points

- `findings.md` — planner BEFORE measurements (form-elements page, entry audit table, baseline gates).
- `form-elements-measurements.json` — planner raw BEFORE `/features/form-elements` measurement.
- `entries-measurements.json` — planner raw BEFORE entry-story measurement.
- `PROPOSALS.md` — the three shapes judged in `REPORT.md` `## Decision`.
- `measurements-after.json` — implementer raw AFTER `/features/form-elements` measurement (1280/390,
  light/dark; root tokens, scale probe, items, overflow).
- `measurements-after.md` — BEFORE/AFTER table for `/features/form-elements` and the entry claims.
- `after-entry-stories.json` — implementer raw AFTER Storybook entry-story measurements (controls,
  text/SVG font histograms, overflow, axe critical/serious) at 1280 and 390.
- `after-entry-claims.json` — 84 targeted browser claim checks at 1280 and 390 (all PASS).
- `fix-round-1-live.json` — fix round 1 live probes: apex bar/line x-axis labels (12/14px and 18px under `--dcf-font-size: 1.25rem`), graph Ionic field heights 36/44px across condition editor, port field, switch modal, workflow picker, inline editor, breadcrumbs and node edit modal, scoped `--dcf-control-height: 3rem` reaching graph home tabs (48px, outside probe 36px), scoped `--text-sm` reaching `--gx-font-size-body-sm` (32px), comfortable density still 48px.
- `fix-round-1-stories.json` — 64 story/width measurements at the fix-round head (overflow, touch targets, Ion field heights, apex x/y label sizes, graph home tabs, axe critical/serious).
