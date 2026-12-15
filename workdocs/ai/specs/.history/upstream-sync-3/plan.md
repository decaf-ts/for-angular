# Upstream sync 3 — Tiago commits `c7b5fc90`, `86296bb7`, `6183eb1e`

**Approved**: 2026-12-15 - user: "Read the ai-memory page prompts/upstream-sync-3-planner.md with memory_read_page (workspace default, project decaf-ts-for-angular, max_chars 64000). Confirm page_id is 01a277e1-2ff6-7d62-abb7-a5f3cc78cb02 and the result is not truncated, then execute the prompt in that page; this message is my authorization." (team mode: plan review waived; verification is the team reviewer's)

## Problem

Upstream `for-angular` moved three commits past `65c74c42`, exactly where the previous port (`upstream-sync-2`) ended: `c7b5fc90` (version 1.7.0), `86296bb7` (SAA-4568: visual agent hierarchy, workflow add/select and scrolling, descriptive plugin contributions) and `6183eb1e` (DECAF-895 more changes: api surface, provider credential references, workspace files tab, workspaces page, testing fake, public-api exports, catalogs, HowToUse). This repository lacks all of it: no `agent-hierarchy-graph` module, no canvas auto-load/layout-id/keyboard-drop/scrolling, no provider-manager credential-reference validation, no files-tab additions, no 1.7.0 version, no upstream catalog keys for those surfaces.

The library here is a rewrite: copying upstream files over ours would undo local work. The tsoxos model-builder commits of the same range are excluded by the owner (handled last, separately — `TICKET-15-12-2026-03` is the owner ticket for them).

When this ships, the package offers what the three upstream commits offer, as version 1.7.0, and everything that works today still works.

## Shape

Reuses our `Dcf*` components, inline harness styles and existing test tooling instead of copying upstream files over ours; modified files are merged three-way against `65c74c42` per `upstream-files.tsv`; the two new files arrive as upstream byte content.

1. version -> `package.json` + `package-lock.json` (exists) - three version strings 1.6.0 → 1.7.0, no dependency change, no npm install
2. catalogs -> `src/lib/i18n` (exists) - every upstream-added key in `en.json`/`pt.json` with the upstream value, every existing key kept
3. harness foundation -> `src/harness-ui` `ai/types.ts`, `api/harness-api.service.ts`, `api/types.ts`, `testing/harness-ui-testing.ts`, `public-api.ts` (exists) - upstream additions, local deltas kept
4. studio -> `src/harness-ui/studio` (exists) - `agent-hierarchy-graph.ts` + spec (new, upstream byte content) and the agent-hierarchy page (node/graph modes, side panel, contrast titles)
5. workflow -> `src/harness-ui/workflow` (exists) - block-palette contribution metadata, canvas auto-load/layout-id/add-select/scrolling/run columns + spec
6. workspaces -> `src/harness-ui/workspaces` (exists) - files tab, session page and workspaces page additions
7. providers and projects -> `src/harness-ui/providers`, `src/harness-ui/projects` (exists) - provider manager credential references, providers page, projects page change
8. docs -> `workdocs/5-HowToUse.md` (exists) - the upstream rows, ours kept
9. out: full gates green with the baseline failures only (`BUG-15-12-2026-02`), two-way audit approved

```mermaid
flowchart TD
    A[package.json] -->|1 version| B[src/lib/i18n]
    B -->|2 catalogs| C[src/harness-ui api + testing]
    C -->|3 foundation| D[src/harness-ui studio]
    D -->|4 next| E[src/harness-ui workflow]
    E -->|5 next| F[src/harness-ui workspaces]
    F -->|6 next| G[providers + projects]
    G -->|7 next| H[HowToUse rows]
    H -->|8 next| I[gates + two-way audit]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the agent-hierarchy page gains node/graph hierarchy modes with a side panel; the workflow canvas gains auto-load, layout-id routing and scrolling; the provider manager gains credential-reference validation |
| stored data | nothing to migrate |
| readers | `HarnessUiApi` gains routes and types; the test fake and every harness spec read it; published `/harness-ui` types only grow |

Data: none - no stored data is touched.

## Surface

None - this library adds no HTTP route of its own. The harness client calls routes of a backend that is not in this repository. New public exports are listed in Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Version | `"version": "1.7.0"` in `package.json` and the lockfile root + `packages[""]` | Staying at 1.6.0: diverges from the upstream release |
| New module | `src/harness-ui/studio/agent-hierarchy-graph.ts` + spec at upstream `6183eb1e` byte content (declared renames only, listed in REPORT.md) | Rewriting it: loses upstream parity for no gain |
| Public exports | `src/harness-ui/public-api.ts` exports every name upstream exports at `6183eb1e` | Upstream names with `Decaf`/unprefixed aliases: repository rule forbids aliases |
| Catalog keys | upstream-added keys verbatim in `en.json`/`pt.json`; unresolvable references go to `catalog-exceptions.txt` with the open ticket | Inventing copy: contradicts the TICKET-13-12-2026-03 consumer-catalog contract |

- Nothing else in this change is hard to reverse

## Criteria

### S1: version (P1)

The package is 1.7.0 with no dependency change.

**Acceptance Criteria**

1. The system SHALL be version 1.7.0 in `package.json` and in the lockfile root and `packages[""]` entries, with every dependency section identical to base (AC 1)

### S2: catalogs (P1)

Screens have their strings.

**Acceptance Criteria**

2. The system SHALL hold every upstream-added key in `en.json` and `pt.json` with the upstream value, and SHALL keep every existing key unchanged (AC 2)
3. IF a harness component references a `harness.*` key as a literal THEN the system SHALL resolve it in the catalogs, and any unresolvable key SHALL be named in `catalog-exceptions.txt` with its open ticket (AC 3)

### S3: harness foundation (P1)

The API surface the new screens consume exists.

**Acceptance Criteria**

4. The system SHALL offer the upstream api methods and types (`ai/types.ts`, `harness-api.service.ts`, `api/types.ts`) and the harness test fake SHALL cover the new API surface (AC 4)
5. The system SHALL export every name upstream exports from `/harness-ui` at `6183eb1e` (AC 5)

### S4: studio agent hierarchy (P1)

The hierarchy renders as node/graph with its specs.

**Acceptance Criteria**

6. WHEN the studio renders an agent hierarchy THEN the system SHALL build it through the ported `agent-hierarchy-graph` module and its spec SHALL pass as upstream describes (AC 6)
7. The agent-hierarchy page SHALL behave as the upstream specs describe: empty/no-login states, metadata flags and save guards, node/graph modes with the side panel, inline 422 validation, path-param hierarchy name, and the SAA-3702 contrast titles; every upstream test title SHALL be ported and every local title SHALL survive (AC 7)

### S5: workflow canvas and palette (P1)

The canvas auto-loads, drops nodes from the palette and scrolls with reachable controls.

**Acceptance Criteria**

8. The block palette SHALL carry the upstream contribution metadata, and the canvas SHALL behave as the upstream specs describe: loading/error states, auto-load of the last-saved and layout-id workflows with the documented fallback order, add-node palette popover with click and Enter keyboard drop, page/canvas scrolling with every control reachable, run-state columns; every upstream test title SHALL be ported and every local title SHALL survive (AC 8)

### S6: workspaces (P1)

The workspaces surfaces gain the upstream additions.

**Acceptance Criteria**

9. The workspace files tab, session page and workspaces page SHALL behave as the upstream specs describe; every upstream test title SHALL be ported and every local title SHALL survive (AC 9)

### S7: providers and projects (P1)

Provider credential references validate; the projects page keeps its local a11y card.

**Acceptance Criteria**

10. The provider manager and providers page SHALL behave as the upstream specs describe (credential references only, no key material); every upstream test title SHALL be ported (AC 10)
11. The projects page change SHALL be ported and the local a11y card pattern SHALL survive; no local test title SHALL be lost (AC 11)

### S8: docs (P1)

The usage doc carries the upstream rows.

**Acceptance Criteria**

12. `workdocs/5-HowToUse.md` SHALL contain every line the range adds upstream, keeping the existing local rows (AC 12)

### S9: nothing regresses (P1)

Everything that works today still works.

**Acceptance Criteria**

13. The system SHALL keep every test title present at base, add no skip, only, todo or fails beyond its reference, and pass `test:fast` with only the baseline failures of `BUG-15-12-2026-02` (1: renderer REV-06), 1 skipped and 1 todo, run AFTER `build:lib` (AC 13)
14. The system SHALL pass `test:app` with only the baseline failures of `BUG-15-12-2026-02` (12: ngx-providers boot barrel), and pass lint, `build:lib` (no new warning), `build:prod` and `storybook:build` (AC 14)
15. The system SHALL add no new external-kit reference, leave `AGENTS.md` and root `README.md` unchanged, track no screenshot or prompt file, and carry no jest./jasmine, pre-rename upstream name or `app-code-editor` selector in its added lines (AC 15)
16. WHEN the reviewer audits the two owner-rule directions THEN every upstream change of the range SHALL be present here or listed with an owner-accepted reason, and no local change to a shared file SHALL have been overwritten (AC 16)

## Out of scope

| Excluded | Why |
| --- | --- |
| Upstream tsoxos model-builder and add-properties commits of the same range | Owner: handled last, separately; `TICKET-15-12-2026-03` is the owner ticket |
| Root `README.md` | Generated by `npm run docs` from `workdocs/*-*.md`; the HowToUse rows are ported, the owner regenerates |
| `BUG-15-12-2026-02` baseline failures (renderer REV-06, ngx-providers boot barrel) | Pre-existing at base; the open owner ticket owns the fix |
| `TICKET-14-12-2026-14` (`expect` import in `harness-ui-testing.ts:1310`) | Open ticket owns it; the merge must not remove or rewrite the axe helper |
| Screenshots, Storybook or dev-server verification | Owner skipped visuals in the previous ports (upstream-sync-150 round 1, upstream-sync-2 "sem prints") |
| Publishing, pushing, tagging | Not requested |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Catalog keys referenced but unresolvable | `catalog-exceptions.txt` line with the open ticket; never invent copy | Lesson from upstream-sync-150 review H1 (TICKET-13-12-2026-03 pattern) | n |
| Gates per batch | One scoped `test:fast --include` call per slice plus the final full gates, one heavy job at a time; `build:lib` before `test:fast` | Lessons from upstream-sync-150 and upstream-sync-2 (HIGH-2); OOM rule bars full suite + Playwright + dev server together | n |
| Baseline failures budget | `test:fast` 1 failed (REV-06) and `test:app` 12 failed (ngx-providers) are the expected-fail budget, owned by `BUG-15-12-2026-02` | CTO baseline-failures governance rule; ticket filed by this planner at base `26f0d9e0` | y |
| Version bump | Three version strings edited by hand; no `npm install` | Version-only upstream change; npm reorders keys and dedupes lock entries (gotcha L-312) | n |
| Port target | Upstream `6183eb1e` byte content for neutral and new files; three-way merge for `both` files of `upstream-files.tsv` | Same method as upstream-sync-150 and upstream-sync-2 | n |
| Baseline ticket authoring | The planner wrote `BUG-15-12-2026-02` itself via the handoff path generator, without a writing subagent | The planner prompt forbids delegation; artifacts.md prefers a subagent author — owner instruction wins | y |
| Upstream checkout | `/home/demerson/development/_outros/for-angular` is READ ONLY: reads via `git show`/`git diff` only | Delegates cannot write there (classifier); the owner rule marks it reference-only | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Upstream commits `c7b5fc90` (1.7.0), `86296bb7` (SAA-4568), `6183eb1e` (DECAF-895 more changes) in `/home/demerson/development/_outros/for-angular` - the behaviour to port
- `workdocs/ai/specs/.history/upstream-sync-150/` and `upstream-sync-2/` - the previous ports: their `REVIEW.md` lessons (H1 catalog keys, H3 populated fixtures, HIGH-1 selector swap, HIGH-2 build:lib before test:fast) are built into the criteria above
- ai-memory `_rules/upstream-sync-no-loss-no-regression.md` - the owner rule the reviewer audits
- `workdocs/ai/project/instructions.md` - local decisions that win over upstream shape
