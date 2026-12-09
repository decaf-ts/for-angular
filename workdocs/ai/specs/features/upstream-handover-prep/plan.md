# Upstream handover prep

**Approved**: 2026-12-08 - user: "aprovo a spec"

## Problem

This repository (`main`) is about to be copied over the upstream `for-angular` branch `DECAF-26_newForAngular`
(`5630d6f0`, version `1.2.1`). Today, doing that copy loses upstream work and breaks the upstream release:

- 98 files upstream added after our merge of 2026-11-11 do not exist here (`src/agent` 28, `src/diagrams` 55,
  `src/lib` 6, `src/stories` 3, `src/app` 6 - the `src/app` ones are already ported). Overwriting `src/` deletes them.
- 153 files that both repositories have were changed upstream after 2026-11-11 and differ from ours (`src/diagrams` 82,
  `src/app` 19, `src/lib` 19, `src/agent` 14, `src/cron` 10, `src/stories` 6, `src/assets` 2, `src/ng-package.json`).
  Overwriting loses those upstream changes.
- The upstream CI calls `ng build for-angular`, `ng lint for-angular`, `npm run build:prod`, `npm run coverage`,
  `npm run docs` (into `./docs`), `npm run test:graph` and `npm run contract:parity`; our projects are `lib`/`app`
  and we have no `build:prod`, `coverage`, `test:graph` or contract scripts.
- Upstream moved to `@decaf-ts/ui-decorators ^1.4.0`, which stops writing `props.hidden = true`
  and puts the decision in `props.visibility.hidden`; we read `props.hidden` on `1.3.0`. Bumping without changing the
  reader shows fields that must be hidden. Upstream then moved to `^1.5.0` (DECAF-895, `74c693d0`), which also strips
  authored `props.hidden` and `hideSatisfied` from engine output and drops the visibility contract module and suite.
- Upstream suites are Jest (`tests/package`, `tests/gantt|kanban|scrum|security-poc`, specs in
  `src/**`); this repository runs only Vitest (owner decision 2026-12-08: no Jest).
- `tests/playwright` (54 files) targets the upstream demo app pages and port 8110; our app has other routes.

Evidence: `workdocs/ai/analisys/upstream-handover-2026-12-08.md`, `upstream-handover-d2-2026-12-08.md`,
`ui-decorators-variant-b-port-2026-12-08.md`, `INCLUDE-HIDDEN.md`.

When this ships, the owner can copy this repository over `DECAF-26_newForAngular` and nothing upstream built is lost,
the upstream scripts and CI targets exist, and every suite runs under Vitest or Playwright against our app.

## Shape

This reuses the upstream sources as the reference for every port (read from the read-only checkout
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular` at `5630d6f0`) and our existing library, entry points and
Vitest setup (`@angular/build:unit-test`) instead of adding a second test runner. The rules that change an outcome
(visibility resolution, form participation) run in `src/lib` (`resolveDefinitionVisibility`, `NgxRenderingEngine`,
`NgxFormService`), reached by `ng test`.

The work runs as waves of disjoint batches so several agents build in parallel (batch ownership is in `checks.md`):

1. `angular.json` (exists) and `package.json` (exists), wave 0, one agent first - project names, scripts, dependencies,
   the Vitest runner config (door 1), `ng test` include globs reaching `tests/**`; hands a green build on.
2. `src/agent` (exists), `src/diagrams` (exists), `src/stories` (exists), `src/app` (exists), `src/cron` (exists) -
   wave 1, in parallel - receive the upstream files and hunks, Jest specs as Vitest.
3. `src/lib` (exists) - wave 1 - upstream hunks and the `props.visibility.hidden` reader (door 2).
4. `tests` (new) - wave 1 - upstream `tests/package|gantt|kanban|scrum|security-poc|fixtures` under Vitest and
   `tests/playwright` against our routes.
5. `src/assets/i18n` (exists) - wave 2, orchestrator - merges each batch's pending keys, runs the full gates, then the
   Verifier.

```mermaid
flowchart TD
    N1[1. angular.json + package.json] --> N2[2. src/agent, src/diagrams, src/stories, src/app, src/cron]
    N1 --> N3[3. src/lib]
    N1 --> N4[4. tests]
    N2 --> N5[5. src/assets/i18n + full gates]
    N3 --> N5
    N4 --> N5
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `props.hidden` stops being the visibility decision; `props.visibility.hidden` is. Readers: `resolveDefinitionVisibility`, `NgxRenderingEngine`, `NgxFormService`, `layout`, `fieldset`, `table`, `crud-form`, `crud-wizard`, `section`, `crud-field` |
| tooling | Angular project names change: every script, `.storybook/`, docs and skill that says `ng ... lib` / `app` / `lib:storybook` |
| stored data | nothing to migrate |
| readers | the upstream CI workflows (`.github/workflows/*`), which call the new names and scripts |

Data: none - no stored entity is read or written.

## Surface

None - nothing consumed outside changes signature in this repository; the npm package surface is the overlay's
concern and is listed in the analysis (breaking changes, `2.0.0`).

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Test runner config for coverage | `vitest.config.ts` passed as `runnerConfig` to the `for-angular-app:test` target; `coverage.provider: 'v8'`, `coverage.reportsDirectory: 'workdocs/reports/coverage'`, reporters `junit` to `workdocs/reports/junit/junit.xml`; dev dependency `@vitest/coverage-v8` | Keeping Jest for coverage: the owner decided no Jest |
| 2. Visibility reader on `ui-decorators ^1.5.0` | `resolveDefinitionVisibility` reads `props.visibility.hidden === true` only, never `props.hidden` for the hidden decision (single exception, AD-024, a deliberate local divergence: the `@hideOn` operations read from model metadata, when they contain CREATE, mark the field read-only outside CREATE unless its `@uielement` declares `readonly: false`); behaviour stays ours: hidden without `includeHidden` creates nothing | Upstream behaviour (hidden always created): pending the owner's talk with Tiago, path recorded in `INCLUDE-HIDDEN.md` |
| 3. Angular project names | `for-angular` (library), `for-angular-app` (demo app) in `angular.json`; scripts use them | Keeping `lib`/`app`: the upstream CI calls the upstream names |

- Nothing else in this change is hard to reverse

## Criteria

### S1: nothing upstream built is lost (P1)

**Acceptance Criteria**

1. The system SHALL contain, for each of the 98 files listed under "After 11-11, no equivalent here" in
   `workdocs/ai/analisys/upstream-handover-d2-2026-12-08.md`, the same file path adapted to our library, or a ported
   equivalent recorded with its path in `workdocs/ai/specs/features/upstream-handover-prep/port-map.md`.
2. The system SHALL carry, for each of the 153 shared files changed upstream after 2026-11-11, every upstream hunk of
   those commits either applied to our file or recorded in `port-map.md` as `superseded - <our file:line that already
   does it>` or `dropped - <owner decision>`.
3. IF an upstream file is a Jest spec THEN the system SHALL hold it as a Vitest spec that `ng test` runs and that
   passes.
4. The system SHALL keep every new upstream story building under `npm run storybook:build`.

### S2: the upstream CI finds its targets (P1)

**Acceptance Criteria**

5. The system SHALL name the Angular projects `for-angular` and `for-angular-app`, and every script, Storybook target
   and skill reference that named `lib` or `app` SHALL use the new names.
6. WHEN `npm run build:prod` runs THEN the system SHALL produce `dist/lib/package.json` and exit 0.
7. WHEN `npm run coverage` runs THEN the system SHALL run the whole Vitest suite with v8 coverage, write
   `workdocs/reports/coverage/` and `workdocs/reports/junit/junit.xml`, and exit 0.
8. WHEN `npm run docs` runs THEN the system SHALL write the documentation into `./docs` and exit 0.
9. WHEN `npm run test:graph` runs THEN the system SHALL run the specs under `src/diagrams/components/graph` with
   Vitest and exit 0.
10. WHEN `npm run lint` runs THEN the system SHALL lint `for-angular` and exit 0.

### S3: visibility on ui-decorators 1.5.0 with our behaviour (P1)

**Acceptance Criteria**

11. The system SHALL depend on `@decaf-ts/ui-decorators` `^1.5.0`, and `npm ls @decaf-ts/ui-decorators` SHALL resolve
    one version.
12. WHEN a field's `props.visibility.hidden` is `true` and `includeHidden` is not `true` THEN the system SHALL create no
    component, register no control, validate nothing and submit nothing for it.
    - `@hideOn(UPDATE)` on UPDATE → not created; `@hideOn('create')` on UPDATE (`@hideOn` model metadata,
      `visibility.hidden = false`) → created as read-only text (not an editable control), as today (AD-024), unless
      its `@uielement` declares `readonly: false` (then editable with its declared type).
13. WHEN a hidden field has `includeHidden: true` THEN the system SHALL create it with `dcf-hidden`, register,
    validate and submit it (including `0` and `false`), and SHALL NOT run its `render` hook.
14. IF a definition carries `props.hidden === true` and `props.visibility.hidden === false` THEN the system SHALL treat
    the field as visible.

### S4: every upstream suite runs under Vitest or Playwright (P1)

**Acceptance Criteria**

16. The system SHALL run `tests/package`, `tests/gantt`, `tests/kanban`, `tests/scrum`, `tests/security-poc` and
    `tests/fixtures` users as Vitest specs under `ng test`, passing.
17. The system SHALL run `tests/playwright` against our dev server on port 8110 (`npm start`), each spec pointing at
    our route for the same feature (`port-map.md` lists upstream route -> our route); a spec whose feature has no
    route here is recorded in `port-map.md` with the reason and is not deleted silently.

### S5: integration (P1)

**Acceptance Criteria**

18. The system SHALL keep the full gates green at the end: `npm test`, `npm run build:lib`, `npm run build:app`,
    `npm run storybook:build`, `npm run lint`.
19. The system SHALL hold every i18n key a batch needs in `src/assets/i18n/en.json` and `pt.json` after wave 2.

## Out of scope

| Excluded | Why |
| --- | --- |
| The overlay itself (copying this repo onto `DECAF-26_newForAngular`) | Next step, after this spec; analysis step 2-5 |
| Upstream files added before 2026-11-11 that we did not bring (149) | Owner rule 2026-12-08: not brought means not needed or already here under other routes |
| Upstream `src/app/components/**` | Owner decision 2026-12-08: not needed |
| Changing hidden behaviour to upstream's (create hidden fields, run the hook) | Pending the owner's talk with Tiago (`INCLUDE-HIDDEN.md`) |
| Publishing, pushing, tagging `2.0.0` | Rule 8: needs an explicit go-ahead |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Where the work happens | In this repository on `main`, before the overlay | Analysis step 1; owner works on `main` | y |
| Batches and i18n | Batches never edit `src/assets/i18n/*.json`; each writes `src/assets/i18n/pending/<batch>.json` (en and pt), merged in wave 2 | Parallel edits to one JSON file overwrite each other (L-226) | n |
| A shared file where our rewrite already covers the upstream change | Record `superseded` with our file:line instead of re-applying | Upstream fidelity, but our `src/lib` is the source of truth (Decisions, upstream merge 2026-11-11) | n |
| Delegates and models | Wave 1 batches go to separate agents (agy hydrogen, zcode GLM-5.4, Sonnet subagents); W1-lib goes to the strongest available | Codex quota exhausted until 2027-01-06 | n |
| Merge base date | 2026-11-11 (our upstream merge) for "changed upstream after" | Owner analysis D2 used it | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - the product matches the source

## Sources

- `workdocs/ai/analisys/upstream-handover-2026-12-08.md` - binding - blockers B1-B4, decisions D1-D7
- `workdocs/ai/analisys/upstream-handover-d2-2026-12-08.md` - binding - the 98 new files
- `INCLUDE-HIDDEN.md` - binding - our hidden behaviour and the parity path
- Upstream checkout `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` @ `5630d6f0` - binding - every port's source
