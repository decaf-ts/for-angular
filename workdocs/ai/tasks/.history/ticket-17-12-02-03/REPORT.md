# Small fix — TICKET-17-12-2026-02 + TICKET-17-12-2026-03

**Base commit:** 6d93fa6c07793ba69437b5aeb0914cb879423928

## Playbook

small-fix, as prescribed by the dispatch page (`prompts/smallfix-tickets-02-03.md`): both tickets
are defects whose cause is evident from the artifacts and the code, and both are fixed in this run.

## Hypotheses

None: no competing hypothesis in either ticket.

- Ticket 02: the meta of `src/stories/files/at-file-settings.stories.ts` declared no
  `excludeStories`, so Storybook indexes every named export — the stub included.
- Ticket 03: `package.json` listed `apexcharts` and `gridstack` under `dependencies` while only the
  `charts` and `builders` FESMs import them (already encoded per entry in `FEATURE_SPECIFIERS` of
  `tests/package/bundle-isolation.spec.ts`), and the repository's shape for entry-only runtime
  packages is an optional peer plus a matching dev entry.

## Decision

- Ticket 02, narrowest layer: the story meta. Storybook decides "is this export a story?" from the
  meta, so the exclusion belongs there (`excludeStories`, the shape already used at
  `src/stories/diagrams/graph-node-configs.stories.ts:3502`). The stub export itself stays — the
  story spec imports it.
- Ticket 03, narrowest layer: `package.json` (the manifest shape `cronstrue`, `codemirror`,
  `echarts` and `mathlive` already use), plus the packed-manifest assertions that pin the contract
  and the `/charts` README line that claimed `apexcharts` was a package dependency.

## Files to change

- `src/stories/files/at-file-settings.stories.ts`
- `src/stories/files/at-file-settings.stories.spec.ts`
- `package.json`
- `package-lock.json`
- `tests/package/bundle-isolation.spec.ts`
- `src/charts/README.md`

## Baseline gates

Not re-run before the change: both causes are evident in the artifacts and the code (the playbook's
skip condition), and the "before" state of the packed manifest was read from the pre-change
`dist/lib/package.json` (both packages under `dependencies`, quoted under Proof). Post-change gates,
all at this checkout:

| Gate | Command | Result |
| --- | --- | --- |
| Library build | `npm run build:lib` | success (43.3s, `Build at: 2026-12-17T10:23:47.712Z`) |
| Package + story specs | `npm run test:fast -- --include='../tests/package/bundle-isolation.spec.ts' --include='../tests/package/bare-host-install-hygiene.spec.ts' --include='stories/files/at-file-settings.stories.spec.ts'` | 3 files, 70 tests, all passed |
| Storybook build | `npm run storybook:build` | success (`dist/storybook/for-angular`) |
| Lint | `npm run lint` | All files pass linting |

Lockfile: regenerated with `npm install --package-lock-only`; the diff touches only the root
`packages[""].` section (13 insertions, 2 deletions), no transitive resolution changed.

## Resolution

- Ticket 02: added `excludeStories: ['atFileServiceStub']` to the `at-file-settings` meta (after the
  `...getStoryMeta()` spread — `excludeStories` is not one of the keys the helper owns, so nothing
  is overwritten) and pinned it in `at-file-settings.stories.spec.ts` with
  `expect((stories as { excludeStories?: string[] }).excludeStories).toContain('atFileServiceStub')`.
- Ticket 03: `apexcharts ^8.9.1` and `gridstack ^14.0.0` moved from `dependencies` to
  `peerDependencies`, each marked optional in `peerDependenciesMeta`, each also added to
  `devDependencies` with the same range so `npm ci` still installs them. `flatpickr` stays a
  dependency. `bundle-isolation.spec.ts` gained both packages in `OPTIONAL_PEER_PACKAGES` and a
  dedicated `keeps apexcharts and gridstack as optional entry peers only` test (peer version,
  optional flag, absent from `dependencies`, `flatpickr` still a dependency). `src/charts/README.md`
  now documents `apexcharts` as an optional peer in the install line, the prose and the
  compatibility table.

Proof (no before-run for ticket 02: the cause is evident in the meta and the ticket documents the
resulting index id; the before state of ticket 03 is the pre-change packed manifest read at the
base commit):

```text
# ticket 03 — before (dist/lib/package.json at the base commit)
"deps": { ..., "apexcharts": "^8.9.1", "flatpickr": "^4.6.13", "gridstack": "^14.0.0", ... }

# ticket 03 — after (rebuilt dist/lib/package.json)
"deps": { "@angular-devkit/architect": "^0.2102.31", "@tabler/icons-sprite": "^3.47.0",
          "flatpickr": "^4.6.13", "tslib": "^2.3.0", "twitter-text": "3.1.0" }
"apexPeer": "^8.9.1", "gridPeer": "^14.0.0",
"apexOpt": { "optional": true }, "gridOpt": { "optional": true }

# ticket 03 — tests
Test Files  3 passed (3)
     Tests  70 passed (70)

# ticket 02 — built index probe (dist/storybook/for-angular/index.json)
total entries: 2271
stub ids: []
settings ids: ["libraries-files-at-file-settings--docs",
               "libraries-files-at-file-settings--default",
               "libraries-files-at-file-settings--workspace",
               "libraries-files-at-file-settings--dark-mode"]
```

## Deviations

- The ticket 03 "Suggested fix" also asked to document the peer requirement in the `charts` and
  `builders` entry docs. `src/builders` ships no README (only the `charts` entry has one), so only
  `src/charts/README.md` was updated.
- `REVIEWER-PROMPT.md` sits next to this report on disk but is git-ignored by `.gitignore:301`
  (`workdocs/ai/**/REVIEWER-PROMPT.md`), so it is not part of the commits.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: the dispatch puts both tickets under `small-fix`, but the combined
  change touches 6 source files (the playbook's ceiling is 4 per fix, each ticket is 2-3 on its
  own) and the peer move is a packaging-contract change: a consumer importing `/charts` must now
  install `apexcharts` itself, and `/builders` likewise for `gridstack`. Applied as the dispatch
  explicitly prescribes; the alternative was escalating to `bug-fix` / `spec-fast`, which the
  dispatch rules out. The repo already publishes the same shape for `echarts`, `mathlive` and
  `cronstrue`, so the change follows an established, accepted contract.
- DECISION FLAGGED FOR REVIEW: `npm install --package-lock-only` also printed audit notices
  (pre-existing advisories); they were not acted on — out of scope.

## Complexity

Score: 2/10 — two mechanical metadata fixes plus one built-index probe; no runtime code touched and
existing contract tests pin the new shape.

## Tokens

- planner (this session): not available — the harness exposes no token counters for this run.
- implementer: n/a — the planner fixed it in the same run (`small-fix`).

## Commits

1. `DECAF-26 fix(stories): stop indexing the settings story stub`
2. `DECAF-26 chore(package): declare apexcharts and gridstack as optional peers`
