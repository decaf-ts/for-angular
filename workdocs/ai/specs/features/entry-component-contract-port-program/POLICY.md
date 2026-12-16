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

## Program scope (2026-12-16)

The program covers the secondary entry points EXCEPT `src/diagrams/components/graph/**`. The graph
editor is out of the port program (owner decision, verbatim: "nao pow, nao inclui graph!") and its
37 roadmap rows are `excluded`. It keeps its own rules
(`workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` and the graph skills);
no port spec or contract rewrite applies to it.

## Change detection strategy (2026-12-16)

A ported existing component that lacks `ChangeDetectionStrategy.OnPush` stays without it; the port does not require adding it.

## Scope

Rows 1-3 (`HarnessFilePreviewComponent`, `HarnessRewindConfirmComponent`,
`HarnessSessionActivitiesComponent`) were delivered with screenshots before this decision. Their
archived specs under `workdocs/ai/specs/.history/` keep their historical content; the PNGs are
git-ignored and kept locally only. Do not edit the archives. The rule applies from row 4 onward and
to every spec created after 2026-12-16.

## Archived gates (2026-12-16)

A mechanical gate that closes a roadmap row is archived with its spec and keeps its historical
assertions. It may still resolve a *sibling* spec artifact at run time; when that sibling is
archived too, the gate resolves the path from `workdocs/ai/specs/features/<spec>/<file>` first and
`workdocs/ai/specs/.history/<spec>/<file>` second, so the assertion keeps reading the file it was
written against instead of reporting it missing.

That path resolution is the only edit an archived gate accepts. Every other archived file keeps its
historical content, the rows 1-3 decision above included. A sibling artifact that no longer exists
under either root is not fixable by resolution and is filed as a ticket.
