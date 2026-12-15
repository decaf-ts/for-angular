## Wave 1 completion report

**Slice:** 1 of 14 — S1 Agent leaf and DSW shell stories
**Branch:** `DECAF-26_newForAngular` (in place)

### What was built

Six Storybook story files and six companion specs in `src/stories/agent/`, all importing from `@decaf-ts/for-angular/agent`, using `getStoryMeta` + `darkModeTemplate`, the canonical story set and the closing `Dark mode` story:

- `chat-reference-text.stories.ts` + `.spec.ts` — `DcfChatReferenceTextComponent`: default mixed references, `Reference chips` gallery (file/folder/skill), plain text, long content, empty text, dark mode.
- `chat-skill-row.stories.ts` + `.spec.ts` — `DcfChatSkillRowComponent`: collapsed default, `Statuses` gallery (queued/running/succeeded/failed), expanded, error, no output, long content, `toggle` output wired with `fn()`, dark mode.
- `dsw-composer-shell.stories.ts` + `.spec.ts` — `DcfDswComposerShellComponent`: draft, running, disabled, permissions inactive/active, plain notice, i18n-key notice, `ComposedContent` with all four slots (dock, accessory, tools, footer), long content, every output wired with `fn()`, dark mode.
- `dsw-session-header.stories.ts` + `.spec.ts` — `DcfDswSessionHeaderComponent`: default, `Statuses` gallery (idle/running/done/error), hidden status, hidden menu, i18n keys, fallback title, `ComposedContent` with leading/actions slots, long content, `menu` output wired with `fn()`, dark mode.
- `dsw-settings-drawer.stories.ts` + `.spec.ts` — `DcfDswSettingsDrawerComponent`: drawer/panel variants with a renderer-backed local settings model, empty state, closed state with reopen trigger, open/close/Escape interaction via controlled `open` signal, projected content, custom labels/fallbacks, `openChange`/`dismiss` wired with `fn()`, dark mode (panel variant).
- `dsw-sidebar.stories.ts` + `.spec.ts` — `DcfDswSidebarComponent`: default, collapsed, non-collapsible, new session disabled, `Plugin states` gallery (active/inactive/error), no plugins, hidden plugin status, fallback title, long title, `ComposedContent` with brand/sessions/footer slots, every output wired with `fn()`, dark mode.

Data shape: deterministic in-memory args only (no network, no seeds, no host components). The settings drawer story defines a local `DswWorkspaceSettingsModel` fixture; all other stories use plain args and projected inline templates.

### Flagged decision for review

- **`DECISION FLAGGED FOR REVIEW` — `src/lib/i18n/data/en.json`, `src/lib/i18n/data/pt.json`:** added the missing `agent.chat.skill.*`, `agent.dsw.composer.*`, `agent.dsw.session.*`, `agent.dsw.settings.*` (including local settings model field labels) and `agent.dsw.sidebar.*` keys used by the Wave 1 components (the components referenced them through `translateFallback` but the catalogs lacked them). No component code changed.

### Deviations

- Completion report written to `reports/wave-01.md` instead of appending to `REPORT.md` (parallel-wave collision avoidance, per the working prompt).
- `dsw-settings-drawer.stories.ts` uses a controlled signal for `open` so the close button, scrim click and Escape can be exercised in the story and the dialog reopened from a trigger.

### Scenario and gate results

- Scoped companion specs: `npm run test:fast -- ... --filter='Storybook contract'` — 6 files, 18 tests passed.
- Typechecks: `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` exit 0; `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` exit 0.
- Lint: `rtk proxy npm run lint` exit 0 (2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts`, tracked by `TICKET-15-12-2026-06`).
- Storybook build: `npm run storybook:build` exit 0; `dist/storybook/for-angular/index.json` contains the six new story titles (`Components/Agent/Chat Reference Text`, `Chat Skill Row`, `DSW Composer Shell`, `DSW Session Header`, `DSW Settings Drawer`, `DSW Sidebar`) with all exported stories.
- Live probe of the static Storybook build (headless browser over the new story entries): every visited story rendered a host component, with zero console errors (ignoring the expected `/favicon.ico` 404).

### Documented symbols

- Story modules: `stories/agent/chat-reference-text`, `stories/agent/chat-skill-row`, `stories/agent/dsw-composer-shell`, `stories/agent/dsw-session-header`, `stories/agent/dsw-settings-drawer`, `stories/agent/dsw-sidebar` (each with `@module`, `@description`, `@summary`).
- Story fixtures/helpers: `DswWorkspaceSettingsModel`, `controlledRender` in the settings drawer story; `INSTRUCTIONS`, `PLUGINS`, `ACTIVE_PLUGINS`, `INACTIVE_PLUGINS`, `ERROR_PLUGINS`, `SETTINGS_MODEL` constants.

### Tokens

- implementer: not available
