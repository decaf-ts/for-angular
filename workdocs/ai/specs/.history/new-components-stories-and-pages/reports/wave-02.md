# Wave 2 completion report - harness pure leaf and control stories

## Delivered

12 story files and 12 companion specs under `src/stories/harness-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `HarnessFilePreviewComponent` | `harness-file-preview.stories.ts` | `harness-file-preview.stories.spec.ts` |
| `HarnessDecisionsComponent` | `harness-decisions.stories.ts` | `harness-decisions.stories.spec.ts` |
| `HarnessPlanTableComponent` | `harness-plan-table.stories.ts` | `harness-plan-table.stories.spec.ts` |
| `HarnessRewindConfirmComponent` | `harness-rewind-confirm.stories.ts` | `harness-rewind-confirm.stories.spec.ts` |
| `HarnessSessionActivitiesComponent` | `harness-session-activities.stories.ts` | `harness-session-activities.stories.spec.ts` |
| `HarnessRecoverableGroupComponent` | `harness-recoverable-group.stories.ts` | `harness-recoverable-group.stories.spec.ts` |
| `HarnessBreadcrumbComponent` | `harness-breadcrumb.stories.ts` | `harness-breadcrumb.stories.spec.ts` |
| `HarnessRailComponent` | `harness-rail.stories.ts` | `harness-rail.stories.spec.ts` |
| `HarnessWorkspacePickerComponent` | `harness-workspace-picker.stories.ts` | `harness-workspace-picker.stories.spec.ts` |
| `HarnessBlockPalette` | `harness-block-palette.stories.ts` | `harness-block-palette.stories.spec.ts` |
| `HarnessBlockInspector` | `harness-block-inspector.stories.ts` | `harness-block-inspector.stories.spec.ts` |
| `HarnessRecoveryCardComponent` | `harness-recovery-card.stories.ts` | `harness-recovery-card.stories.spec.ts` |

Every story imports its component and types from `@decaf-ts/for-angular/harness-ui`, uses `getStoryMeta` and `darkModeTemplate`, wires every output with `fn()`, covers the inputs/unions/states/slots named in the Wave 2 table, and closes with a `Dark mode` story that enters in dark and carries the in-canvas toggle.

## Coverage per component

- **File Preview:** `markdown`, `image`, `image` loading (`imageUrl: null`), `text`, `code`, safe links (absolute path, anchor, relative, mailto, unsafe `javascript:` left as text), empty, long code, dark mode.
- **Decisions:** `question` and `approval` kinds, every status (`pending`, `answered`, `approved`, `rejected`, `cancelled`), chosen/decidedBy, empty, long content, `choose`/`discuss` outputs, dark mode.
- **Plan Table:** `completed`/`in_progress`/`pending` steps, empty plan, long plan, dark mode.
- **Rewind Confirm:** open dialog, running turn, busy lockout, error alert, missing preview, closed, custom translation keys/fallbacks, `accept`/`dismiss` outputs, the focus/keyboard contract (initial focus on Cancel, Tab wrapping both ways inside the focus trap, Enter confirming, Escape dismissing) through a `play` interaction, dark mode.
- **Session Activities:** multiple collapsible sections, all seven item statuses, uncounted section, empty and hidden (disabled/empty) sections, collapsed toggle interaction via `play`, dark mode.
- **Recoverable Group:** undecided list, untitled/sessionId fallback, long title, empty state, `openSession` output, dark mode.
- **Breadcrumb:** link and button items, current item, single item, empty trail, long trail, `navigate` output, dark mode.
- **Rail:** icon and letter glyphs, active/disabled states, badges, custom aria label, empty rail, `itemActivated` output, dark mode.
- **Workspace Picker:** registered list, empty registry, selected value, unknown stored id, disabled control, long names via `FormControl` binding, dark mode.
- **Block Palette:** full palette from `BLOCK_PALETTE`, `add` output, dark mode.
- **Block Inspector:** empty state, `llm` block (prompt/model/routing/execution fields), `agent` block with agent select, `command`, `branch`, `human`, `notify`, gallery of all nine block kinds, `change`/`remove` outputs, dark mode.
- **Recovery Card:** every row status (`awaiting-decision`, `queued`, `resuming`, `resumed`, `failed`), crash-loop note and unsettled policy, selection-limit note, earlier runs, busy, error, empty view, all five outputs, dark mode.

## Known i18n keys

The harness components resolve user-visible strings under the `harness.*`, `resume.*` and `rewind.*` namespaces. Keys rendered with `DcfTranslatePipe` exist in `src/lib/i18n/data/{en,pt}.json`; the remaining keys render through the components' own `translateFallback` fallbacks, so no new copy was added to the library catalogs.

## Data shape

- All story fixtures are deterministic, inline plain objects typed with the exported harness-ui interfaces; workspace and agent fixtures use the framework-agnostic builders in `src/harness-ui/testing/harness-fixtures.ts` (`workspaceView`, `agentProfileView`). No vitest or test-only module is imported by any story.
- No component injects `HarnessUiApi` in this wave, so no API provider is needed.

## Deviations / flagged decisions

- None in component code; only story files and companion specs were added.
- `Collapsed` in `harness-session-activities.stories.ts` uses a `play` interaction because `open` is an internal signal, not an input.
- Fix round 1 (review finding B1): the Rewind Confirm `focus/keyboard` state named in the Wave 2 table was missing. Added the `FocusAndKeyboard` story in `harness-rewind-confirm.stories.ts` with a `play` interaction — asserts the dialog opens focused on Cancel, Tab wraps from the last action to the first and Shift+Tab wraps back, Enter fires `accept` and Escape fires `dismiss` — and a matching companion-spec assertion (`harness-rewind-confirm.stories.spec.ts`) that the story, its `play` and its spies exist and that the interaction drives both dialog action ids, `document.activeElement`, `userEvent.tab`, `{Enter}` and `{Escape}`.

## Documented symbols

- Each story file carries an `@module`/`@description`/`@summary` header listing the states it covers.

## Gates

- `npm run test:fast -- --include='stories/harness-ui/*.stories.spec.ts' --filter='Storybook contract'` (12 includes, one call) → 12 files, 35 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has entries for all twelve `Components/Harness/*` titles with every exported story.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (owned by `TICKET-15-12-2026-06`, unrelated to this wave).

## Tokens

- implementer: not available
