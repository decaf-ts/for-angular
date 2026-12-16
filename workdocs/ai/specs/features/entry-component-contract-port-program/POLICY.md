# Evidence policy — entry component contract port program

Date: 2026-12-16. Governs every spec of this program, for every roadmap row and every future
spec; from this date forward no port spec requires before/after screenshots.

Owner decision (verbatim): "vamos tirar os prints de cena entao, tmbm".

## Rule

Evidence for a port spec is:

- the mechanical contract gate (`check-<spec>-contract.mjs`, both modes) plus the shared roadmap
  gate (`check-roadmap.mjs`);
- deterministic specs (the unit and story specs each check names);
- the gate commands recorded with their real output in `evidence/index.md`.

Before/after screenshots are NOT required, produced, stored or indexed. No criterion, check, proof,
evidence table or prompt may demand a PNG.

A visual check may be mentioned narratively in `REPORT.md` (e.g. "checked in the Storybook dev
server: light and dark render; add form and removal confirmation reachable"). It stays prose only,
never a file path and never a criterion.

## Forward binding

Every new spec's `plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md` and `REVIEWER-PROMPT.md` must
exclude screenshot criteria and must reference this file as the evidence policy. Planners and
reviewers enforce it; a spec that demands a screenshot is stale and is corrected, not followed.

## Scope

Rows 1-3 (`HarnessFilePreviewComponent`, `HarnessRewindConfirmComponent`,
`HarnessSessionActivitiesComponent`) were delivered with screenshots before this decision. Their
archived specs under `workdocs/ai/specs/.history/` keep their historical content; the PNGs are
git-ignored and kept locally only. Do not edit the archives. The rule applies from row 4 onward and
to every spec created after 2026-12-16.
