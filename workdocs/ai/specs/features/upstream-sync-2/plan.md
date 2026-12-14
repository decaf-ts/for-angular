# Upstream sync to 1.6.0

**Approved**: 2026-12-13 - user: "faz, mas schematics a gente ja deletou, a n ser que sejam schematics especificas de alguma lib" / "nosso schematics ta em tools" (orchestrator mode: plan review waived; verification is the session reviewer's)

## Problem

Upstream `for-angular` moved four commits (`3a43bc5f..65c74c42`, 74 files, +17,150/-147) past `3a43bc5f`, exactly where the previous port (`upstream-sync-150`, this repository at `38addc52`) ended. This repository lacks the gen-ui freeform `visual` renderer layer (visual document, sandboxed Mermaid, diagram layout, visual engine), the agent chat message-action menu (focusable overflow menu with confirmations), the harness plugin surfaces (recovery auto-resume, memory skills, provider manager, rewind confirm, session activities, workspace activity), their REST client and catalog support, the 1.6.0 version, the `^1.8.0` dependency floors and the `MPL-2.0` license marker on our generators package (`tools/`).

The library here is a rewrite: copying upstream files over ours would undo local work. After this ships, the package offers what upstream 1.6.0 offers (minus upstream `schematics/`, which this repository replaced with `tools/`), as version 1.6.0, and everything that works today still works.

## Shape

Reuses our `Dcf*` components, inline harness styles and existing test tooling instead of copying upstream files over ours; modified files are merged three-way against `3a43bc5f` per `upstream-files.tsv`. New behaviour (workspace activity model, session activities registry, memory link rewrite, recovery policy, provider validation) runs in pure modules covered by the Vitest suite.

1. en/pt catalogs -> `src/lib/i18n` (exists) - gain the 150 upstream `harness.*` keys (providers manage, workspaces activity, memory skills)
2. agent chat message actions -> `src/agent` (exists) - overflow menu, focusability, confirmations, `AgentChatMessageAction*` types
3. gen-ui visual layer -> `src/gen-ui` (exists) - `visual-document.ts` (double-sandbox), `diagram-layout.ts`, `mermaid-safe.ts`, `genui-visual` engine, engine and node updates
4. harness foundation -> `src/harness-ui` (exists) - REST client methods, `api/types.ts`, `ai/types.ts`, testing fake additions
5. harness recovery and memory -> `src/harness-ui/recovery`, `src/harness-ui/memory` (new) - types, card, group, skills component
6. harness chat/workspaces/providers -> `src/harness-ui/chat`, `workspaces`, `providers` (exist) - rewind confirm, session activities, workspace activity model, workspaces page, provider manager, `public-api.ts`
7. e2e browser suites -> `tests/gen-ui`, `tests/playwright/harness`, `tests/playwright/workspaces` (new) - self-contained Playwright configs (no webServer), `workdocs/5-HowToUse.md` rows
8. version, dependencies, tools license, all gates - `package.json`, lockfile, `tools/package.json`, `tools/LICENSE.md`

```mermaid
flowchart TD
    A[src/lib/i18n] -->|1 catalogs| B[src/agent]
    B -->|2 actions| C[src/gen-ui]
    C -->|3 visual| D[src/harness-ui api]
    D -->|4 foundation| E[recovery + memory]
    E -->|5 next| F[chat + workspaces + providers]
    F -->|6 next| G[tests e2e + HowToUse]
    G -->|7 next| H[version + deps + tools license]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `ui-decorators` and `integrations` move 1.7.0 to 1.8.0 (upgrade together, one set); our engine relies on 1.7.0 visibility output, so the difference is read before anything else in that batch |
| stored data | nothing to migrate |
| readers | `HarnessUiApi` gains memory/recovery/activity/rewind routes; the test fake and every harness spec read it. Published `/harness-ui`, `/gen-ui`, `/agent` types only grow |

Data: none - no stored data is touched.

## Surface

None - this library adds no HTTP route of its own. The harness client calls routes of a backend that is not in this repository. New public exports are listed in Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Version | `"version": "1.6.0"` in `package.json` and the lockfile root | Staying at 1.5.0: diverges from the upstream release |
| Dependency floor | `"@decaf-ts/ui-decorators": "^1.8.0"` and `"@decaf-ts/integrations": "^1.8.0"` in the ranges that already list them, installed at 1.8.x | Staying on 1.7.0: diverges from the 1.6.0 release of upstream |
| Public exports | `src/harness-ui/public-api.ts` and `src/gen-ui/index.ts` export every upstream name; `src/agent/types.ts` gains the four `AgentChatMessageAction*` interfaces | Upstream names with `Decaf`/unprefixed aliases: repository rule forbids aliases |
| tools license | `"license": "MPL-2.0"` in `tools/package.json` and `tools/LICENSE.md` byte-equal to upstream `schematics/LICENSE.md` | Leaving tools/ without the license marker: the owner asked for the license to follow our generators |

- Nothing else in this change is hard to reverse

## Criteria

### S1: catalogs (P1)

Screens have their strings.

**Acceptance Criteria**

1. The system SHALL hold every upstream-added key in `en.json` and `pt.json` with the upstream value, and SHALL keep every existing key unchanged
2. IF a harness component references a `harness.*` key as a literal THEN the system SHALL resolve it in the catalogs, and any unresolvable key SHALL be named in `catalog-exceptions.txt` with its ticket

### S2: agent message actions (P1)

3. WHEN a message carries contributed actions THEN the system SHALL render them in an overflow menu that is keyboard-focusable, and destructive actions SHALL require the contributed confirmation first
4. WHERE an action declares `confirm` THEN the system SHALL show its title/body/labels before dispatching, and emit `AgentChatMessageActionEvent` with the message id, action id and action
5. The system SHALL ship the `AgentChatMessageActionConfirmation`, `AgentChatMessageActionData`, `AgentChatMessageAction` and `AgentChatMessageActionEvent` types

### S3: gen-ui visual layer (P1)

6. WHEN a node asks for the `visual` engine THEN the system SHALL build the visual document through `buildVisualDocument` and render it in the isolated double-sandbox container
7. WHERE Mermaid content is untrusted THEN the system SHALL sanitize it through `mermaid-safe.ts` before rendering
8. The system SHALL lay out diagram nodes through `diagram-layout.ts` and update the diagram, echart, mermaid and svg engines and `genui-node` as upstream does

### S4: harness foundation (P1)

9. The system SHALL offer the upstream harness API methods (memory, recovery, activity, rewind, provider routes) and their types
10. The harness test fake SHALL cover the new API surface

### S5: harness recovery and memory (P1)

11. The system SHALL apply the upstream recovery policy rules (effective policy, undecided items, status labels, has-work) in `harness-recovery.types.ts`
12. WHERE recovery rows exist THEN the recovery card SHALL render undecided/progress rows with resume/dismiss/acknowledge and SHALL render nothing when empty
13. WHERE recoverable sessions exist THEN the recoverable group SHALL render the sidebar group and SHALL render nothing when there is nothing to recover
14. The system SHALL apply the upstream memory rules (name validation, root validation, link rewrite, preview blockers, apply requests) in `harness-memory.types.ts`
15. WHERE memory skills exist THEN the memory skills component SHALL render the discovery table with rename/merge previews, history undo and the custom-root and evolution settings

### S6: harness chat, workspaces and providers (P1)

16. WHERE the rewind plugin asks for confirmation THEN the rewind confirm component SHALL render the retract confirmation dialog and stay inert while `open` is false
17. The system SHALL apply the upstream session-activities rules (registry, ordering, projection, views) in `session-activities-model.ts`, and the activities component SHALL render sections and stay empty/hidden when nothing reports
18. The system SHALL apply the upstream workspace activity rules (session rows, index summary, archive conflicts, normalized states) in `workspace-activity-model.ts`
19. The system SHALL behave as the upstream specs describe on the workspaces page (active/archived sessions, bounded-index tag) and the providers page with the provider manager (validation, credential references only, no key material)
20. The system SHALL export every name upstream exports from `/harness-ui` and `/gen-ui`

### S7: e2e suites and docs (P1)

21. The three new self-contained Playwright suites (gen-ui visual security, harness memory skills, workspaces activity) SHALL pass with their own configs, one suite at a time and without a second dev server
22. `workdocs/5-HowToUse.md` SHALL gain the upstream rows for the six new components and the updated `HarnessWorkspacesPage` row

### S8: version, license, dependencies (P1)

23. The system SHALL be version 1.6.0 with only `ui-decorators` and `integrations` moved to `^1.8.0` and installed at 1.8.x
24. The system SHALL ship `"license": "MPL-2.0"` in `tools/package.json` and `tools/LICENSE.md` byte-equal to upstream `schematics/LICENSE.md`
25. WHEN the new `ui-decorators` is installed THEN the implementer SHALL record its differences from 1.7.0 before changing anything else; IF a difference changes engine behaviour THEN the work SHALL stop for the owner

### S9: nothing regresses (P1)

26. The system SHALL keep every test title present at `38addc52`, add no skip, only or todo beyond its reference, and pass `test:fast` with 1 skipped, 1 todo and 5 expected fail as at baseline
27. The system SHALL pass `test:app`, lint, `build:lib`, `build:prod` and `storybook:build`
28. The system SHALL add no new external-kit reference, leave `AGENTS.md` and `README.md` unchanged, and track no screenshot or prompt file

## Out of scope

| Excluded | Why |
| --- | --- |
| Upstream `schematics/` | Generic generators, not ported; our generators live in `tools/` (owner decision 2026-12-13) |
| `README.md` | Generated by `npm run docs` from `workdocs/*-*.md`; the HowToUse rows are ported, the owner regenerates |
| Rewriting harness-ui to Tailwind and `theme.ts` | harness-ui keeps inline component styles here; the port follows the sibling screens |
| Permanent stories or demo pages for harness-ui | Upstream adds none; verification uses temporary uncommitted stories with populated fixtures |
| Publishing, pushing, tagging | Not requested |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Catalog keys referenced but unresolvable | `catalog-exceptions.txt` line with the open ticket; never invent copy | Lesson from upstream-sync-150 review H1 (TICKET-13-12-2026-03 pattern) | n |
| Visual proofs | Populated deterministic fixtures; a screenshot of an empty or degenerate state proves nothing | Lesson from upstream-sync-150 review H3 | n |
| Gates per batch | One scoped `test:fast --include` call per batch plus `tsc -p tsconfig.spec.json --noEmit`; full gates once at the end, one heavy job at a time | Lesson from upstream-sync-150; OOM rule bars full suite + Playwright + dev server together | n |
| New e2e suites | Run with their own configs, workers 1, no webServer, one suite at a time | The configs are self-contained by design (upstream comments SAA-4377/4394/4397) | n |
| Upstream `schematics/LICENSE.md` | The license text our `tools/LICENSE.md` takes | Owner: "nosso schematics ta em tools" | n |
| Port target | Upstream `65c74c42` byte content for neutral files; three-way merge for `both:*` files of `upstream-files.tsv` | Same method as upstream-sync-150 | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Upstream checkout at `65c74c42`, range `3a43bc5f..65c74c42` - the behaviour to port
- `workdocs/ai/specs/features/upstream-sync-150/` - the previous port: its `REVIEW.md` lessons (H1 catalog keys, H3 populated fixtures, scoped gates) are built into the criteria above
- `workdocs/ai/project/instructions.md` - local decisions that win over upstream shape
