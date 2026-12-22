# Planner report — TICKET-21-12-2026-01 (graph editor text fields double focus indicator)

Route: bug/ticket route (open source artifact `workdocs/ai/artifacts/TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in.md`; no spec).
Playbook: bug-fix (fix >4 files, design fork; not tiny-fix/small-fix).
Outcome of own steps: reproduced 4/4 live-reachable field groups at 1280 and 390, light and dark (`REPRO.md`, runs 1-4); root cause confirmed: graph text fields draw the outline ring next to a solid border, or have no token focus rule (UA outline), or use `dcf-focusable` (`outline: none` + 16% glow) — H2/H3 dropped; fix proposals written by the planner's one subagent (`PROPOSALS.md`) and judged.
Decision: P2 (at the boundary: shared graph field-focus tokens + `.gx-field-focus` primitive consumed by all six text-field groups; `.gx-focus-ring` untouched for non-field controls; lifted accent on the always-dark palette popup; headerbar inputs keep the dcf light accent). Flagged: headerbar inputs use dcf light-palette tokens vs the gx dark-aware primitive — headerbar surfaces are hardcoded light, so `#a78bfa` would be ~2.4:1 on white.
Files to change: 12 (4 component scss + 4 html templates, 3 token files, 1 story).
Complexity: 5.
Regression test: required (`graph-design.tokens.spec.ts`, failing-first `test(graph)` commit then fix commit).
Commit shas: none (planner writes no code on the bug-fix route; the implementer commits after dispatch).
Baseline gates at `12f5f5e2`: graph scoped tests 90 files / 1337 tests pass (46.64s); `theme/entry-tokens.spec.ts` 1 file / 24 tests pass (0.74s); `rtk proxy npm run lint` pass (17.8s); dev server 8110 responds 200 (owner-owned, never restarted); Storybook 6006 down; no `typecheck` script in `package.json`.
Flow folder: `workdocs/ai/tasks/TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in/` (`REPORT.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `evidence/{REPRO.md,PROPOSALS.md,before-1280-light-styles.json}`); BEFORE screenshots under `workdocs/ai/reports/ticket-2112-01-shots/` (git-ignored, never committed).
Open owner questions: (1) `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` lives in the umbrella repo outside this repository and needs the graph editor field-focus rule added; this task's scope forbids writes outside the repository, so report instead of write. (2) Storybook (port 6006) is down, so `GraphHeaderbarComponent` and the io-viewer search input cannot be visually verified in this delivery; specs cover them and the four live-reachable groups are verified in the demo app. (3) The flagged headerbar palette decision above.
Status: planner flow prepared; no commits made.

STATUS: DONE
