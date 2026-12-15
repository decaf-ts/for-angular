# Wave 5 completion report - harness shell and remaining pure stories II

## Delivered

6 story files and 6 companion specs under `src/stories/harness-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `HarnessCommandPaletteComponent` | `harness-command-palette.stories.ts` | `harness-command-palette.stories.spec.ts` |
| `HarnessMemorySkillsComponent` | `harness-memory-skills.stories.ts` | `harness-memory-skills.stories.spec.ts` |
| `HarnessShellComponent` | `harness-shell.stories.ts` | `harness-shell.stories.spec.ts` |
| `HarnessAgentEditor` | `harness-agent-editor.stories.ts` | `harness-agent-editor.stories.spec.ts` |
| `HarnessCostAttributionPage` | `harness-cost-attribution-page.stories.ts` | `harness-cost-attribution-page.stories.spec.ts` |
| `HarnessUsagePage` | `harness-usage-page.stories.ts` | `harness-usage-page.stories.spec.ts` |

Every story imports its component and types from `@decaf-ts/for-angular/harness-ui`, uses `getStoryMeta` and `darkModeTemplate`, wires every component output with `fn()`, covers the inputs/unions/states named in the Wave 5 table, and closes with a `Dark mode` story that enters in dark and carries the in-canvas theme toggle. Harness data comes from the Wave 3 `src/stories/utils/harness-story-data.ts` presets and `Agents`; no story imports `vitest` or copies the fake API.

## Coverage per component

- **Command Palette:** open overlay, closed state, both `ops` and `hr` command presets with categories/keywords/shortcuts, disabled command, empty result label, label/placeholder/emptyLabel inputs, filtering by keyword via `play`, keyboard navigation and selection (`commandSelected`), Escape dismissal (`dismissed`), `openChange`/`commandSelected`/`dismissed` outputs, dark mode.
- **Memory Skills:** available/unavailable surface, populated skills with evolution opt-out badge, links, settings and history, empty catalogue, busy lockout, error alert, rename preview/apply with link rewrite and `applyRequest`, invalid-name validation blocking apply, merge preview/apply with scope/eval/evolution confirmations and `applyRequest`, settings panel/save (`settingsSave`), history ledger with `historyRequest` and undo (`undoRequest`), discovery refresh (`discoveryRefresh`), dark mode.
- **Shell:** projected rail/topbar/sidebar/main/inspector/dock regions, sidebar/inspector/dock visibility inputs, custom accessible labels and close label, mobile inspector drawer open/close interaction via `play`, dark mode.
- **Agent Editor:** populated published profile form, unpublished draft profile, new-profile state with publish disabled, validation/empty-profile submit boundary, save edit interaction (`save`), publish interaction (`publish`), settings values, dark mode.
- **Cost Attribution Page:** populated rows with totals/trends/breakdowns/drill-down, both `ops` and `hr` presets, budget meter and warning threshold, hard-stop budget state, provider usage limits (warn/fail meters), guardrails enabled and disabled, missing budget/provider limits/guardrails, breakdown scope switching (`month`/`quarter`) via `play`, error alert, empty attribution state, dark mode.
- **Usage Page:** populated rows with per-currency totals and table, catalog-provided usage widgets, explicit raw `usageWidgets` input, both `ops` and `hr` presets, multi-currency aggregation, loading status, error alert, empty state, dark mode.

## Data shape

- Command palette, memory skills, cost attribution and usage stories spread the deterministic `ops`/`hr` presets from `src/stories/utils/harness-story-data.ts`; the agent editor uses the shared `Agents` profiles from the same module (with a settings-bearing derived profile for the settings display).
- `HarnessCostAttributionPage` and `HarnessUsagePage` mount in the helper `page` shell; the shell story projects inline region markup using the component's named content selectors; the command palette uses the `component` shell because it is an overlay.
- All fixtures are deterministic in-memory inputs; no API provider, network, external URLs or host components are used.

## Deviations / flagged decisions

- `HarnessAgentEditor` has no field-error UI or validation input; its `Validation` story covers the new/empty-profile boundary (publish disabled and empty submit) and `Save`/`Publish` cover the outputs.
- `HarnessCommandPaletteComponent`'s `filtered()` is substring matching over label/id/category/keywords (called "fuzzy filter" in the roadmap); the `Filter` story exercises the keyword filter (`chat`).
- Pre-existing lint warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` remain (owned by `TICKET-15-12-2026-06`, unrelated to this wave).

## Documented symbols

- Each story file carries an `@module`/`@description`/`@summary` header listing what it covers.
- No library component or public API was changed.

## Gates

- `npm run test:fast -- --include='stories/harness-ui/harness-command-palette.stories.spec.ts' --include='stories/harness-ui/harness-memory-skills.stories.spec.ts' --include='stories/harness-ui/harness-shell.stories.spec.ts' --include='stories/harness-ui/harness-agent-editor.stories.spec.ts' --include='stories/harness-ui/harness-cost-attribution-page.stories.spec.ts' --include='stories/harness-ui/harness-usage-page.stories.spec.ts' --filter='Storybook contract'` → 6 files, 18 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has entries for all six `Components/Harness/*` story files (command palette, memory skills, shell, agent editor, cost attribution, usage).
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts`.

## Tokens

- implementer: not available
