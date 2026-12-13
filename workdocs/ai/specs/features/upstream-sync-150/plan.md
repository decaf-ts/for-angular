# Upstream sync to 1.5.0

**Approved**: 2026-12-13 - user: "sim começa, a licença vc precisa trazer. a versao pode subir pra do pacote de main. tem que trazer sem regredir nada aqui" (orchestrator mode: plan review waived; verification is the session reviewer's)

## Problem

Upstream `for-angular` moved six commits (`dc0af142..3a43bc5f`, 120 files) past the point this repository forked from. This repository lacks the new harness-ui screens and contracts, the slash-command and storyboard additions, two terminal/files fixes, the current license text and the 1.5.0 version. Consumers of this package get an older product under an outdated license file. The library here is a rewrite, so copying upstream files over ours would undo local work.

After this ships, the package offers what upstream 1.5.0 offers, as version 1.5.0 under plain MPL-2.0, and everything that works today still works.

## Shape

Reuses our `Dcf*` components, `theme.ts` hook classes and existing test tooling instead of copying upstream files over ours; new behaviour is merged three-way against `dc0af142`. Outcome rules (scoping validation, live-run folding, workflow stage, session grouping, destinations) run in pure modules covered by the Vitest suite.

1. en/pt catalogs -> `src/lib/i18n` (exists) - gain the 669 upstream `harness.*` keys and the tutorial hint keys
2. harness tokens -> `_tokens.scss` (exists) - taken byte for byte from upstream
3. terminal, files and agent changes -> `src/agent` (exists), `src/files` (exists), `src/terminal` (exists) - ported by hand into our templates and themes
4. storyboard spotlight and callout -> `src/storyboard` (exists) - new strategies, hook classes in our `theme.ts`
5. harness REST client, types, pure modules and test helper -> `src/harness-ui` (exists) - foundation for the screens
6. harness screens -> `src/harness-ui` (exists) - clean files copied, new files adapted to `Dcf*` names, diverged files merged
7. out: `package.json`, lockfile, `LICENSE.md`, `NOTICE`, workdocs footer - version, two dependency ranges, license

```mermaid
flowchart TD
    A[src/lib/i18n] -->|1 catalogs| B[_tokens.scss]
    B -->|2 tokens| C[src/agent]
    C -->|3 agent| D[src/files]
    D -->|3 files| E[src/terminal]
    E -->|4 next| F[src/storyboard]
    F -->|5 next| G[src/harness-ui]
    G -->|6 screens| H[package.json]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `ui-decorators` moves 1.5.0 to 1.7.0; our engine relies on 1.5.0 visibility output (`isLegacyReadonly`), so the difference is read before anything else in that batch |
| stored data | nothing to migrate |
| readers | `HarnessUiApi` gains methods; the test fake and every harness spec read it. Published `/harness-ui`, `/storyboard`, `/agent`, `/files` types only grow |

Data: none - no stored data is touched.

## Surface

None - nothing consumed outside changes as a route: this library adds no HTTP route of its own. The harness client calls routes of a backend that is not in this repository; new public exports are listed in Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| License | `LICENSE.md`, `NOTICE` and `workdocs/99-Footer.md` equal upstream `3a43bc5f`; `package.json` stays `"license": "MPL-2.0"` | Keep the Fair Usage Addendum: the owner asked for the upstream license |
| Version | `"version": "1.5.0"` in `package.json` and the lockfile root | `1.3.x` patch bump: the owner asked for upstream's number |
| Dependency floor | `"@decaf-ts/ui-decorators": "^1.7.0"` and `"@decaf-ts/integrations": "^1.7.0"` in the dev and peer ranges that already list them | Stay on 1.5.0: diverges from the 1.5.0 release of upstream |
| Public exports | `src/harness-ui/public-api.ts` exports at least every upstream name; `AgentChatSlashCommand` gains `id`, `pluginId`, `builtin`; `AtFileComposer` gains `slashQuery`; `<ng-content select="[agentChatTrailing]">`; `StoryboardTutorialStep.action` | Upstream names with `Decaf`/unprefixed aliases: repository rule forbids aliases |

- Nothing else in this change is hard to reverse

## Criteria

### S1: catalogs and tokens (P1)

Screens have their strings and tokens.

**Acceptance Criteria**

1. The system SHALL hold every upstream-added key in `en.json` and `pt.json` with the upstream value, and SHALL keep every existing key unchanged
2. The system SHALL ship `src/harness-ui/theme/_tokens.scss` byte-identical to upstream

### S2: agent, files, terminal (P1)

**Acceptance Criteria**

3. IF the terminal surface receives a non-array `interactions` value THEN the system SHALL render the empty state with a pending count of 0
4. WHEN the at-file composer detects a slash query THEN the system SHALL emit `slashQuery` with the text after `/`, or `null` when the query ends
5. WHEN a slash command carries `pluginId` THEN the system SHALL show the plugin id as an owner badge on that option and expose `data-testid="chat-slash-command-<name>"`
6. WHERE content is projected with `agentChatTrailing` the system SHALL render it inside the conversation after the thinking indicator
7. WHILE the composer input inside the composer shell has keyboard focus the system SHALL show a 2px focus indicator

### S3: storyboard (P1)

**Acceptance Criteria**

8. WHEN a step declares `action` and no `completion.action` THEN the system SHALL detect `action`; `completion.action` SHALL win when both exist
9. WHERE the `spotlight` strategy is selected the system SHALL draw an outline, a numbered badge, an arrow and a hint for each visible target, and remove them on clear
10. WHERE the `callout` strategy is selected the system SHALL prepend the step number and the action hint to the bubble
11. The system SHALL render spotlight and callout styled and readable in light and dark
12. The system SHALL resolve the hint texts from the en/pt catalogs, with English fallback

### S4: harness foundation (P1)

**Acceptance Criteria**

13. The system SHALL offer the upstream harness API methods, SSE reader and error messages
14. The system SHALL apply the upstream scoping-validation, session-grouping, destination, workflow-stage, live-run, agentic-model, agentic-SSE and workspace-session rules

### S5: harness screens (P1)

**Acceptance Criteria**

15. The system SHALL behave as the upstream specs describe on projects, project settings, scoped credentials, scoped integrations, workspace picker, workspaces, workspace session, integrations, providers and runners
16. The system SHALL behave as the upstream specs describe on board, workflow, graph, studio, shell, chat decisions, plan table, evals and cost attribution
17. The system SHALL export every name upstream exports from `/harness-ui`
18. The system SHALL contain no `jest.` or `jasmine` call and no pre-rename upstream name in added `src` lines
19. The system SHALL render the harness screens with our components and tokens, without clipped or overlapping content at 1440px and 390px
20. The system SHALL document the new harness exports in `workdocs/5-HowToUse.md`

### S6: version, license, dependencies (P1)

**Acceptance Criteria**

21. The system SHALL ship the upstream `LICENSE.md`, `NOTICE` and footer
22. The system SHALL be version 1.5.0 with only `ui-decorators` and `integrations` moved to `^1.7.0` and installed at 1.7.x
23. WHEN the new `ui-decorators` is installed THEN the implementer SHALL record its differences from 1.5.0 before changing anything else; IF a difference changes engine behaviour THEN the work SHALL stop for the owner

### S7: nothing regresses (P1)

**Acceptance Criteria**

24. The system SHALL keep every test title present at `7481adc7`, add no skip, only or todo, and pass `test:fast` with 1 skipped and 1 todo as at baseline
25. The system SHALL pass `test:app`, lint, `build:lib`, `build:prod` and `storybook:build`
26. The system SHALL add no new external-kit reference, leave `AGENTS.md` and `README.md` unchanged, and track no screenshot or prompt file

## Out of scope

| Excluded | Why |
| --- | --- |
| `schematics/` license and package files | This repository has no `schematics/` directory |
| Rewriting harness-ui to Tailwind and `theme.ts` | harness-ui keeps inline component styles here today; the port follows the sibling screens |
| Permanent stories or demo pages for harness-ui | Upstream adds none; verification uses temporary uncommitted stories |
| Publishing, pushing, tagging | Not requested |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Styling of new harness screens | Keep upstream inline styles, renamed to our elements and tokens | Matches our existing harness screens | n |
| Board column widths | `flex: 0 0 16.5rem; min-width: 15rem; max-width: 18rem` on `ngx-decaf-kanban-column` above 640px | Our kanban dropped the width variables; same values as upstream | n |
| Tutorial hint strings | Translated through `component.storyboard_tutorial.hint_*`, English fallback | AD-005 covers user-visible English defaults | n |
| Plain composer focus ring | Not added; the root already shows focus-within border and ring | One indicator per control kind | n |
| Upstream slash empty-state markup | Keep `ngx-decaf-empty-state`, add the test id to our status element | Do not undo local work | n |
| crud-field unique ids | No code change | `form-field.directive.spec.ts` already renders two same-named radio and checkbox crud-fields with no repeated id | n |
| Replaced upstream test | `runs the workflow, renders per-block costs, and resumes the gate` is replaced by upstream's live-run tests | Upstream removed it with the synchronous run flow | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Upstream checkout at `3a43bc5f`, range `dc0af142..3a43bc5f` - the behaviour to port
- `workdocs/ai/project/instructions.md` - local decisions that win over upstream shape
