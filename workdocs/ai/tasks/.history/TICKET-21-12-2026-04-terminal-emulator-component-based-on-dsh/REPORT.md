# REPORT — TICKET-21-12-2026-04 terminal emulator component (k4)

**Base commit:** 6e699fec2a0447451a4610d0ba17629575ca545f

The dispatch page pinned base `a09c7185b56064fcb61725533ebc8661c9929f55`; HEAD at planner start is
one commit ahead (`6e699fec DECAF-26 fix(i18n): add errors.type to the library catalogs`, another
task's commit). The base line uses HEAD at planner start so the review diff covers only this task.

## Playbook: feature

Task: add `TerminalEmulatorComponent` (`ngx-decaf-terminal-emulator`) under
`src/terminal/components/terminal-emulator/`, exported by the `terminal` entry, porting the
interaction of the dsh terminal (`/home/demerson/development/saaskit/harness/upstream/packages/client/ui-sidebar-terminal/src/client/`:
`terminal.tsx`, `terminal-theme.ts`, `terminal-cursor.ts`, `terminal-ime.ts`), with xterm as an
optional peer dependency.

## Classification

Route: **ticket** (artifact route). Source artifact is the open
`workdocs/ai/artifacts/TICKET-21-12-2026-04-terminal-emulator-component-based-on-dsh.md`; it is
used as the source, never duplicated or rewritten. No spec exists for this task.

Mechanical check: feature touching 10 production files (not more than 10, so `TICKET-*.md`, not
`spec-fast`). Production files expected to be created/changed, excluding tests, documentation and
generated files:

1. `src/terminal/components/terminal-emulator/terminal-emulator.component.ts`
2. `src/terminal/components/terminal-emulator/terminal-emulator.component.html`
3. `src/terminal/components/terminal-emulator/terminal-emulator.component.scss`
4. `src/terminal/components/terminal-emulator/theme.ts`
5. `src/terminal/components/terminal-emulator/terminal-theme.ts`
6. `src/terminal/components/terminal-emulator/terminal-cursor.ts`
7. `src/terminal/components/terminal-emulator/terminal-ime.ts`
8. `src/terminal/types.ts`
9. `src/terminal/index.ts`
10. `package.json`

Excluded as tests / documentation / generated: `terminal-emulator.component.spec.ts`,
`testing/xterm.stub.ts`, `README.md`, `src/stories/terminal/terminal-emulator.stories.ts`,
`src/stories/terminal/terminal-emulator.stories.spec.ts`, `package-lock.json`.

Evidence: `evidence/TRACE.md` (subsystem trace, dsh reference, repo contract facts, data shape) and
`evidence/PROPOSALS.md` (the three proposals, written by the one planner subagent).

## Data shape

Owner-fixed boundary: **inputs and outputs only** — no service, no HTTP, no backend knowledge.

- Public types in `src/terminal/types.ts` (already re-exported through `src/terminal/index.ts`):
  `TerminalEmulatorDataEvent { data: string; typed: boolean }`,
  `TerminalEmulatorResizeEvent { cols: number; rows: number }`,
  `TerminalEmulatorSnapshot { screen: string; cols: number; rows: number }`.
- Inbound (host → component): signal inputs `writable` (default `true`), `scrollback` (default
  `1000`), `maxCols`, `maxRows`, `ariaLabel`, `fontFamily`, `fontSize` (optional limits/labels),
  plus the `IDecafComponent` members (`className`, `uid`, `locale`, `refreshing`,
  `enableDarkMode`, `elementClass`); public methods `write(data: string)` (appends streamed
  output) and `reset(snapshot?: TerminalEmulatorSnapshot)` (clears, then optionally resizes and
  writes the snapshot screen).
- Outbound (component → host): `dataEvent` (`TerminalEmulatorDataEvent`) and `resizeEvent`
  (`TerminalEmulatorResizeEvent`), emitted only for user-typed data and real grid size changes.
- Theme: xterm `ITheme` base derived from the resolved theme tokens of the screen node in light
  and dark, plus the OSC observer and cursor contrast observer ported from dsh.

## Hypotheses

n/a: feature task (no bug to reproduce). The shape forks were settled by the proposals below.

## Decision

Chosen shape: **P2's boundary contract with the dsh helpers kept separate, plus P1/P3's individual
signal inputs and the sibling class-map `theme` property**.

Rubric judgment of `evidence/PROPOSALS.md`:

- **Right boundary.** Public event payloads and the reset snapshot are named types exported from
  `src/terminal/types.ts` (the entry's shared types file, alongside the interaction shapes), and
  the component stays a thin Angular adapter. The three dsh behaviors (palette + OSC observer,
  cursor contrast, IME commit forwarding) live in their own files in the component folder, as in
  the reference the ticket names — testable without mounting Angular. Rejected P3's
  session/loader/keyboard abstractions: one component, no second consumer, and the repo already has
  a spec stub precedent for optional packages; the extra layers are disproportionate.
- **Smallest diff.** Rejected P1's monolith: folding the palette, OSC parser, cursor contrast and
  IME forwarding into the component file makes a ~450-line component and blocks helper-level tests,
  while the ticket explicitly names those reference files. Rejected P2's single `state` object
  input: individual signal inputs bind directly in Angular templates, need no object-identity
  re-application, and match how the harness will drive `writable`/limits/label; the state object
  stays out of the public API.
- **Testability.** Component spec stubs `@xterm/xterm` and `@xterm/addon-fit` through `vi.mock`
  + `testing/xterm.stub.ts` (scanner precedent, `src/scanner/scanner/scanner.component.spec.ts:14`)
  and stubs `ResizeObserver` (`src/diagrams/components/graph/components/graph-renderer/graph-renderer-canvas-controls.spec.ts:16-24`);
  real xterm rendering is verified in the Storybook/browser scenario. Helper behavior (OSC,
  cursor, IME) is covered by the component/helper specs against the stub terminal.

Concrete choices for the implementer (binding):

1. **Inputs/outputs/methods.** `writable = input(true)`, `scrollback = input(1000)`, `maxCols =
   input<number | undefined>(undefined)`, `maxRows = input<number | undefined>(undefined)`,
   `ariaLabel = input('')`, `fontFamily = input('')`, `fontSize = input<number | undefined>(undefined)`.
   `write(data: string): void` appends output; `reset(snapshot?: TerminalEmulatorSnapshot): void`
   clears the screen (`xterm.reset()`) and, when a snapshot is given, resizes to its `cols`/`rows`
   and writes its `screen`. Calls made before xterm has finished loading are buffered and flushed
   in call order on open; calls after destroy are no-ops; with xterm unavailable they are no-ops.
   `dataEvent = output<TerminalEmulatorDataEvent>()`; `resizeEvent =
   output<TerminalEmulatorResizeEvent>()`. `typed` uses the dsh 250 ms gesture window
   (`terminal.tsx:90-93`) and excludes the focus-report strings `\x1b[I`/`\x1b[O`. Resize is
   computed with `FitAddon.proposeDimensions()`, clamped to `maxCols`/`maxRows` when given,
   ignored below 2 cols / 1 row, and emitted only when the grid actually changes.
2. **xterm loading and CSS.** Lazy `await import('@xterm/xterm')` and `await
   import('@xterm/addon-fit')` on first render, with only `import type` for static typing; the
   import promise is memoized and cleared on failure and on destroy (math-input precedent,
   `src/math/components/math-input/math-input.component.ts:137,384-400`). A missing package or
   failed import never throws: the host renders translated `agent.terminal.emulator.unavailable`
   copy through `AgentTranslateFallbackPipe` and stays inert. `@xterm/xterm/css/xterm.css` is
   imported from `terminal-emulator.component.scss` following the repo's vendor CSS precedents
   (`src/math/components/math-input/math-input.component.scss:1` `@import
   url("mathlive/fonts.css");`, `src/gantt/components/gantt/gantt.component.scss:1` `@use
   "@worktile/gantt/styles/index";`) — the implementer uses the form that the lib build resolves.
   Specs `vi.mock` both package specifiers to `./testing/xterm.stub.ts`.
3. **Palette and dsh helpers.** Port `terminal-theme.ts`, `terminal-cursor.ts` and
   `terminal-ime.ts` as separate files in the component folder (DOM/React-free, adapted to
   `import type` from `@xterm/xterm`, with the full JSDoc preserved). Base `ITheme` background,
   foreground, cursor, cursorAccent and selection values come from the screen node's computed
   styles driven by the `theme.ts` Tailwind classes using repository tokens with `dark:`
   counterparts (light and dark); refresh on the `NgxMediaService` dark signal and on theme input
   changes. OSC 4/104, 10/11/12 and 110/111/112 overrides are applied on top without replacing
   application-defined entries; the cursor observer writes its scoped cursor custom properties;
   the IME helper forwards commits on the keyCode 229 path through `terminal.input(text, true)`.
   `fontFamily`/`fontSize` fall back to the screen node's computed font when their input is empty.
4. **Keyboard exit, accessible name, DOM contract.** The xterm hidden textarea receives
   `aria-label` = explicit `ariaLabel` input when non-empty, otherwise the translated fallback
   key `agent.terminal.emulator.label` ("Terminal"). `attachCustomKeyEventHandler` returns
   `false` for `Tab` and `Shift+Tab` so the browser default moves focus out of the terminal (no
   focus trap); when `writable` is false `xterm.options.disableStdin` is true and the component
   does not force focus. DOM order: screen container (`[data-terminal-emulator]`) first,
   non-focusable status/unavailable text after it. A11y proofs belong to the spec (accessible
   name on the textarea, Tab/Shift+Tab handler returning false, no focusable aria-hidden element,
   `expectNoAxeViolations` on the host in light and dark).
5. **`theme.ts` shape.** Sibling entry convention: `readonly theme: ITerminalEmulatorTheme =
   terminalEmulatorTheme` (class-map property), no public `theme` input and no `resolvedTheme`
   (`IDecafComponent.theme` is optional for exactly this: `src/lib/shared/interfaces.ts:219-228`;
   the primary-lib theme-contract spec scans only `src/lib/public-apis.ts`). Slots are Tailwind
   utilities only, no new BEM hooks, with `dark:` counterparts in the same string; the
   stylesheet keeps only `:host` + the vendor xterm CSS import + the cursor custom-property rules
   (the cursor rules are the one place the xterm DOM outside Angular template needs CSS).
6. **i18n.** No catalog edits: the `agent.terminal.*` keys are not in
   `src/lib/i18n/data/{en,pt}.json`; the entry uses `AgentTranslateFallbackPipe`
   (`src/agent/i18n/agent-translate-fallback.pipe.ts:26-33`) with English fallbacks, as documented
   in `src/terminal/components/terminal-question/README.md` ("Gotchas"). Another implementer is
   concurrently editing `src/lib/i18n`.
7. **Optional peer dependency declaration** (exact versions and ranges):
   - `peerDependencies`: `"@xterm/addon-fit": "^0.11.0"`, `"@xterm/xterm": "^6.0.0"`
   - `peerDependenciesMeta`: `"@xterm/addon-fit": { "optional": true }`,
     `"@xterm/xterm": { "optional": true }`
   - `devDependencies`: `"@xterm/addon-fit": "^0.11.0"`, `"@xterm/xterm": "^6.0.0"`
   - `package-lock.json` updated by the install.
   Same layout as `@bwip-js/browser` (`package.json:111,167,295`) and `mathlive`
   (`package.json:147,212,386`). **Install command for the owner/orchestrator (installs are
   forbidden to the implementer):** `npm install --save-dev '@xterm/xterm@^6.0.0'
   '@xterm/addon-fit@^0.11.0'`. The implementer adds the `peerDependencies` and
   `peerDependenciesMeta` entries (and verifies the `devDependencies` ranges after the install).

DECISION FLAGGED FOR REVIEW: xterm install required before code compiles vs proceeding without
xterm — `@xterm/xterm` `^6.0.0` and `@xterm/addon-fit` `^0.11.0` are not installed in this
checkout (`node_modules/@xterm` absent), and the task scope forbids installs. The orchestrator must
ask the owner to run the install command above before the implementer starts (or the implementer
stops at the blocked gate and reports it).

DECISION FLAGGED FOR REVIEW: class-map `theme` property (sibling entry convention) vs public
`theme` input + `resolvedTheme` through `mergeTheme` (library skill contract) — chose the sibling
convention, sanctioned by `IDecafComponent.theme`'s optionality for secondary entries and used by
all three terminal siblings; the skill's theme-input contract targets primary-lib components.

DECISION FLAGGED FOR REVIEW: `scrollback` default `1000` (xterm's own default) vs dsh's `0` —
chose `1000` so the component has usable scrollback when mounted standalone in a story; the host
passes `[scrollback]="0"` when the server owns the screen.

DECISION FLAGGED FOR REVIEW: the source artifact stays in `workdocs/ai/artifacts/` during the
implementation; its own text says the resolving agent moves it to `.history/`, but the orchestrated
flow gives that move to the orchestrator's closing commit after `APPROVED`.

## Throughput

- **Blocking first steps:** owner approval and install of `@xterm/xterm@^6.0.0` and
  `@xterm/addon-fit@^0.11.0` as dev dependencies (writes `package.json` devDependencies and
  `package-lock.json`). Nothing compiles or passes `tsc` before it.
- **Independent workstreams:** none — one component folder and three sequential shared files
  (`src/terminal/types.ts`, `src/terminal/index.ts`, `package.json`); one implementer runs
  everything in sequence.
- **Shared mutable state:** `src/terminal/types.ts`, `src/terminal/index.ts`, `package.json`;
  each edited once (types first, export last, peer metadata once), no concurrency invariant.
- **Smallest safe decomposition:** one implementer, five ordered slices: (1) types + peer
  metadata; (2) `terminal-theme.ts`, `terminal-cursor.ts`, `terminal-ime.ts`; (3)
  `terminal-emulator.component.{(ts,html,scss)}` + `theme.ts`; (4) entry export in
  `src/terminal/index.ts`; (5) spec + `testing/xterm.stub.ts` + `README.md` + story + story spec
  (the regression test lands with the first code slice's contract, per `## Regression test`).

## Live scenario

Storybook story `Libraries/Terminal/Emulator` (`Default`, id
`libraries-terminal-emulator--default`), opened through the Storybook dev server (`npm run
storybook`; reuse a server already running, never a second one). Pass predicate:

1. After the lazy chunk resolves, `.xterm` renders inside `[data-terminal-emulator]`; the xterm
   hidden textarea carries the accessible name ("Terminal" or the bound `ariaLabel`).
2. Typing in the terminal emits `dataEvent` with `{ data, typed: true }` (visible through the
   story's `fn()` spy/Actions).
3. A `write()` call renders the text; resizing the story frame emits `resizeEvent` `{ cols, rows }`
   clamped to `maxCols`/`maxRows` and only when the grid changes.
4. Flipping the in-canvas theme toggle to dark repaints the xterm background/foreground from the
   dark palette tokens (screenshot confirms the surface is dark).
5. Keyboard walk: focus enters the terminal textarea; `Tab` moves focus to the next tabbable
   control outside the component and `Shift+Tab` to the previous one (no trap).
6. A stubbed import failure (spec proof) leaves the host inert with the translated
   `agent.terminal.emulator.unavailable` copy.

A new component has no BEFORE shot; AFTER screenshots (wide and 390 px, light and dark) are saved
under this task folder's `evidence/` (git-ignored; never committed).

## Baseline gates

Recorded as commands only — **no measured baseline**: the planner was instructed to run no
tests, builds or installs because another implementer is concurrently editing `src/lib/i18n`,
`src/agent`, `src/diagrams`, `src/files` and `src/terminal` specs/components.

- Scoped specs (ONE call):
  `npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts' --include='stories/terminal/terminal-emulator.stories.spec.ts'`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit`
- Library typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
- Lint: `rtk proxy npm run lint` (if `rtk` is installed; owner rule TICKET-14-12-2026-02)
- Packaging (once, at the end — new export in the entry index and a new optional peer external):
  `npm run build:lib`
- Not allowed for this task: full suite (`npm test` / `npm run test:all`), `npm start`,
  `npm run storybook:build`, `npm run docs`, any install. A gate failing only because of a
  neighbouring lane's half-done code is rerun after that lane finishes.

## Complexity
- Score: 6
- Justification: 10 production files plus spec/stub/README/story, one one-way door (new public
  entry export and optional peer dependency contract in `package.json`), new isolated surface with
  no existing consumers; fits one builder's budget comfortably.

## Regression test

required: `src/terminal/components/terminal-emulator/terminal-emulator.component.spec.ts` (new)
guards the new public contract — lazy xterm load through a stub, `write()`/`reset(snapshot)`
rendering and pre-ready buffering, `dataEvent` `{ data, typed }` and clamped/deduplicated
`resizeEvent`, `writable` gating, accessible name on the xterm textarea, `Tab`/`Shift+Tab`
returning false for keyboard exit, the inert `agent.terminal.emulator.unavailable` fallback, and
the theme slots/dark reaction; the existing entry specs (`terminal-surface`, `terminal-question`,
`terminal-approval`) stay unchanged and are rerun in the same scoped call as proof the new entry
export breaks nothing.

## Tokens

- planner: not available
- implementer: not available

## Flags for the orchestrator

1. **Install required** — `npm install --save-dev '@xterm/xterm@^6.0.0' '@xterm/addon-fit@^0.11.0'`
   before the implementer runs (see `DECISION FLAGGED FOR REVIEW` above).
2. **Artifact archive** — orchestrator moves
   `workdocs/ai/artifacts/TICKET-21-12-2026-04-terminal-emulator-component-based-on-dsh.md` to
   `.history/` with the task folder after `APPROVED`.
3. **No code commit from the planner** — this planner wrote only under
   `workdocs/ai/tasks/TICKET-21-12-2026-04-terminal-emulator-component-based-on-dsh/` (uncommitted,
   like prior flow folders; `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md` and `evidence/` are
   git-ignored).

## Implementer report (k7)

### Task 1 — terminal emulator (completed after the orchestrator ran the install)

The first k7 run was blocked when auto mode denied `npm install --save-dev '@xterm/xterm@^6.0.0'
'@xterm/addon-fit@^0.11.0'`; the orchestrator then ran the install (xterm 6.0.0, addon-fit 0.11.0
in `node_modules`, `package.json` devDependencies and `package-lock.json`) and the implementer
resumed. Task 1 commits: `eca5c18`, `f15a10d`, `ee65dcd`, `d555422`, `87e2c58`.

**What was built** (`TICKET-21-12-2026-04`, feature route, per `## Decision`):

- `src/terminal/types.ts`: `TerminalEmulatorDataEvent`, `TerminalEmulatorResizeEvent`,
  `TerminalEmulatorSnapshot`.
- `src/terminal/components/terminal-emulator/terminal-theme.ts`, `terminal-cursor.ts`,
  `terminal-ime.ts`: dsh `TerminalTheme` (OSC 4/104, 10/11/12, 110/111/112 on top of the base
  `ITheme`), `observeTerminalCursor` (3:1 cursor / 4.5:1 accent, scoped custom properties),
  `observeImeCommits` (keyCode 229 commit forwarding), ported with their JSDoc and only `import
  type` from `@xterm/xterm`.
- `theme.ts`: `ITerminalEmulatorTheme` + `terminalEmulatorTheme` (`root`, `screen`, `unavailable`)
  and the component constants (`TYPED_INPUT_WINDOW_MS` 250, `INPUT_GESTURES`, `FOCUS_REPORTS`,
  `TERMINAL_FONT_STACK`, `DEFAULT_FONT_SIZE`, `TERMINAL_LABEL_KEY`, `TERMINAL_LABEL_FALLBACK`,
  `ITerminalEmulatorInputState`, `TerminalEmulatorCall`).
- `terminal-emulator.component.ts/.html/.scss`: `ngx-decaf-terminal-emulator` implementing
  `IDecafComponent` (`writable`, `scrollback`, `maxCols`, `maxRows`, `ariaLabel`, `fontFamily`,
  `fontSize`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, class-map `theme`),
  outputs `dataEvent`/`resizeEvent`, methods `write(data)`/`reset(snapshot?)`, lazy memoized
  `import('@xterm/xterm')` + `import('@xterm/addon-fit')` wrapped in `PendingTasks`, pre-ready call
  buffering, `unavailable` fallback with `agent.terminal.emulator.unavailable` via
  `AgentTranslateFallbackPipe`, Tab/Shift+Tab released by `attachCustomKeyEventHandler`, named
  hidden textarea, dark palette reaction.
- `src/terminal/index.ts`: exports the component.
- `package.json`/`package-lock.json`: `@xterm/xterm ^6.0.0` and `@xterm/addon-fit ^0.11.0` as
  optional `peerDependencies` (+ `peerDependenciesMeta.optional`) and matching `devDependencies`.
- `terminal-emulator.component.spec.ts` (19 tests), `testing/xterm.stub.ts`,
  `README.md`, `src/stories/terminal/terminal-emulator.stories.ts` and
  `terminal-emulator.stories.spec.ts`.

**Reference Map (files/lines opened this run):**

- ANALOG: `src/terminal/components/terminal-surface/terminal-surface.component.ts:44-52,52-92,133-142`,
  `src/terminal/components/terminal-surface/theme.ts:44-99`,
  `src/terminal/components/terminal-surface/terminal-surface.component.scss:1-4`,
  `src/terminal/components/terminal-surface/terminal-surface.component.spec.ts:100-106,124-144,241-266`,
  `src/stories/terminal/terminal.stories.ts:1-155`, `src/stories/terminal/terminal.stories.spec.ts:1-43`.
- Lazy optional dep precedent: `src/math/components/math-input/math-input.component.ts:137,383-401`,
  `src/barcode/components/barcode/barcode.component.ts:125,147`; vendor CSS:
  `src/gantt/components/gantt/gantt.component.scss:1` + `gantt.component.ts:221`
  (`ViewEncapsulation.None` precedent), `src/storyboard/.../storyboard-tutorial.component.ts:90`;
  stub: `src/scanner/scanner/scanner.component.spec.ts:14`,
  `src/scanner/scanner/testing/zxing-scanner.stub.ts:1-35`; ResizeObserver stub:
  `src/diagrams/components/graph/components/graph-renderer/graph-renderer-canvas-controls.spec.ts:16-24`.
- Copy/a11y: `src/lib/i18n/agent-translate-fallback.pipe.ts:26-33`,
  `src/diagrams/components/graph/i18n/graph-translate.service.ts:18-31`,
  `src/harness-ui/testing/harness-ui-testing.ts:254-279`.
- Peer metadata pattern: `package.json:135-140,220-228,361-364`.
- Behavioural source (read-only, never modified):
  `/home/demerson/development/saaskit/harness/upstream/packages/client/ui-sidebar-terminal/src/client/{terminal.tsx,terminal-theme.ts,terminal-cursor.ts,terminal-ime.ts,terminal.module.css}`.
- Rules applied: `decaf-angular-component` (theme.ts, `@Dynamic`, `IDecafComponent`, README,
  lazy third-party, a11y contract), `decaf-angular-styling` (Tailwind tokens, `dark:` pairs,
  no new BEM hooks, reduced motion global), `decaf-angular-testing` (theme slots, axe, stubs,
  scoped command), `decaf-angular-storybook` (meta helper, Dark mode closing story, story spec).

**Deviations from the analog and flagged decisions:**

1. DECISION FLAGGED FOR REVIEW: `ViewEncapsulation.None` with tag/data-attribute scoping vs
   emulated baseline + `:host ::ng-deep` — the imported `@xterm/xterm/css/xterm.css` is scoped by
   Angular's emulated encapsulation and never matched xterm's dynamically created DOM (`.xterm`
   textarea rendered visible and the grid broke). Precedent: `gantt`, `code-editor`,
   `graph-renderer`, `storyboard-tutorial` all use `ViewEncapsulation.None` for third-party DOM.
   Own rules are scoped under `ngx-decaf-terminal-emulator` / `[data-terminal-emulator-screen]`.
2. DECISION FLAGGED FOR REVIEW: screen slot `font-mono!` (important utility) plus
   `[data-terminal-emulator-screen] .xterm, ... .xterm * { font-family: inherit; }` vs plain
   `font-mono` — `src/assets/theme/variables.scss` has an unlayered
   `html, body, * { font-family: var(--dcf-default-dynamic-font); }` that beats layered utilities and
   hit every xterm row element (cells rendered Inter, not monospace, with wrong metrics).
3. DECISION FLAGGED FOR REVIEW: accessible name resolved in TS through optional `TranslateService`
   with the same `translated === key ? fallback : translated` rule as `AgentTranslateFallbackPipe`
   (the pipe can't be invoked from TS; the template still uses the pipe for the unavailable copy,
   and `locale` is read to re-resolve on language change).
4. DECISION FLAGGED FOR REVIEW: `@use "@xterm/xterm/css/xterm.css";` in the component SCSS (the
   gantt `@use` form) instead of `@import url(...)` (math-input form); verified in `build:lib` and
   Storybook, xterm.css lands in the terminal entry bundle.
5. DECISION FLAGGED FOR REVIEW: `StreamedOutput` story appends a "Following control" button after
   the terminal so the keyboard-exit walk can show focus leaving the component to the next control.
6. Rejected as in `## Decision`: state object input, public `theme` input, session/loader
   abstractions. `scrollback` default 1000 kept as decided.

**Live scenario (Storybook dev server `npm run storybook`, port 6006, started for this check and
stopped by PID afterwards; stories `libraries-terminal-emulator--default|read-only|custom-limits|streamed-output|dark-mode`):**

1. Default (1280 px, light): `.xterm` renders inside `[data-terminal-emulator]` (screen 1246×286,
   18 rows, cell font `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, ...`); xterm hidden
   textarea carries `aria-label="Terminal"` (`Build shell` in `CustomLimits`/`StreamedOutput`/
   `Dark mode`). PASS.
2. Typing: the `Default` play types `hello` into the textarea and waits for `dataEvent` spy call —
   play passed, no error overlay (payload `{ data, typed: true }` proven by the spec's gesture
   test). PASS.
3. `write()` / `reset(snapshot)`: `StreamedOutput` play clicked "Write output" and rows show
   `$ npm run test:fast` / `12 passed`; clicking "Restore snapshot" rendered `restored screen`.
   Grid fit on viewport resize: xterm width 1230 → 340 px at 390 px viewport; `CustomLimits`
   clamped the grid to 80 cols (xterm-screen 1133 px in a 1230 px container) and fontSize 15 px.
   `resizeEvent` emission/dedupe/clamp proven by spec. PASS.
4. Dark mode: `libraries-terminal-emulator--dark-mode&globals=colorScheme:dark` has
   `dcf-palette-dark` on root, screen background `oklch(0.21 0.034 264.665)` (gray-900) and text
   `oklch(0.967 ...)`, xterm `.xterm-scrollable-element` background set to the same dark value;
   screenshot confirms dark surface. PASS.
5. Keyboard walk (`StreamedOutput`, 1280 px): Tab from body → "Write output" → "Restore snapshot" →
   terminal textarea (`Build shell`); next Tab moves to "Following control" outside the component;
   Shift+Tab returns to the textarea. PASS.
6. Unavailable fallback: proven by the spec (`importXterm` rejected → `unavailable` signal,
   `role="status"` copy "Terminal emulator unavailable.", no textarea, write/reset inert). PASS.
7. Read-only: `libraries-terminal-emulator--read-only` keeps focus on body, label "Terminal", no
   focus forced. PASS.

Screenshots (git-ignored task `evidence/`): `after-default-desktop-light.png`,
`after-default-390-light.png`, `after-default-desktop-dark.png`, `after-default-390-dark.png`
(dark confirmed: `dcf-palette-dark` + dark background), `after-streamed-output-desktop-light.png`
(`$ npm run test:fast` rendered). A new component has no BEFORE shot. 390 px: no horizontal
overflow (`scrollWidth === clientWidth === 390`).

**Frontend quality checklist (Task 1):** no reflex decoration (verified, plain surface);
states covered: default, read-only, custom limits, streamed output, unavailable fallback, dark
palette (verified); accessibility: accessible name on the hidden textarea verified live and in
spec, Tab/Shift+Tab exit verified live and in spec, axe WCAG A/AA light + dark in spec, focus
visible via xterm's own helper textarea focus handling, 24×24 targets n/a (no custom buttons),
reduced motion global guard applies to the cursor blink (not separately toggled). Kit findings:
`font-mono` utility is defeated repo-wide by the unlayered `*` rule in `variables.scss` (existing
`terminal-approval` also uses `font-mono`); not filed as a ticket in this run.

**Gates (Task 1, foreground, one at a time):**

- `npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts' --include='stories/terminal/terminal-emulator.stories.spec.ts' --include='terminal/components/terminal-surface/**/*.spec.ts' --include='terminal/components/terminal-question/**/*.spec.ts' --include='terminal/components/terminal-approval/**/*.spec.ts'` —
  5 files, 61 tests passed (emulator 19, surface 14, question 13, approval 12, story contract 3);
  `Duration 5.38s (transform 12.86s, setup 1.14s, import 16.98s, tests 1.42s, environment 1.49s)`,
  wall 29.1 s.
- `npx tsc -p tsconfig.spec.json --noEmit` — exit 0, 11.8 s.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0, 5.2 s.
- `rtk proxy npm run lint` — "All files pass linting." (after fixing one `array-type` error in the
  stub), 12.0 s.
- `SKIP_LIB_CSS=1 npm run build:lib` — Built Angular Package incl. `@decaf-ts/for-angular/terminal`
  with `@xterm/xterm` / `@xterm/addon-fit` kept as external dynamic imports and xterm CSS in the
  bundle; 36.1 s. `SKIP_LIB_CSS=1` used so the owner's uncommitted `src/assets/core.css` is not
  overwritten.
- Not run per task rules: full suite, `storybook:build`, `docs`, `build:prod`.

DECISION FLAGGED FOR REVIEW: `src/assets/core.css` not regenerated (owner's uncommitted file):
`npm run check:lib-css` fails on the fresh build; the owner must run `npm run build:lib-css` to fold
the new emulator/checkbox utilities (`font-mono!`, `w-[calc(2*var(--dcf-control-height)-0.5rem)]`,
`size-[calc(var(--dcf-control-height)-0.5rem)]`, etc.) into `core.css`.

**Task 1 changed files:** `package.json`, `package-lock.json`, `src/terminal/types.ts`,
`src/terminal/index.ts`, `src/terminal/components/terminal-emulator/{theme.ts,terminal-theme.ts,terminal-cursor.ts,terminal-ime.ts,terminal-emulator.component.ts,terminal-emulator.component.html,terminal-emulator.component.scss,terminal-emulator.component.spec.ts,README.md}`,
`src/terminal/components/terminal-emulator/testing/xterm.stub.ts`,
`src/stories/terminal/terminal-emulator.stories.ts`,
`src/stories/terminal/terminal-emulator.stories.spec.ts`.

**Documented symbols (Task 1):** `TerminalEmulatorDataEvent`, `TerminalEmulatorResizeEvent`,
`TerminalEmulatorSnapshot`, `TerminalTheme` (+ `update`, `cursor`, `dispose`),
`observeTerminalCursor`, `observeImeCommits`, `ITerminalEmulatorTheme`, `terminalEmulatorTheme`,
`ITerminalEmulatorInputState`, `TerminalEmulatorCall`, `TYPED_INPUT_WINDOW_MS`, `INPUT_GESTURES`,
`FOCUS_REPORTS`, `TERMINAL_FONT_STACK`, `DEFAULT_FONT_SIZE`, `TERMINAL_LABEL_KEY`,
`TERMINAL_LABEL_FALLBACK`, `TerminalEmulatorComponent` (+ inputs, outputs, `unavailable`,
`elementClass`, `write`, `reset`).

### Task 2 — Switch size fix (commit `d551c44`, done in the first k7 run)

**Problem.** In switch mode the checkbox track was a fixed `h-6 w-11` pill (24×44 px, knob 20×20 px,
inset 2 px) while inputs/buttons now follow `--dcf-control-height` (36 px desktop, 44 px narrow or
coarse pointer). The switch ignored the control-size tokens.

**Change** (`src/lib/components/form-elements/checkbox/theme.ts`, `checkboxTheme.switch`):

- `trackBase`: `h-6 w-11` → `h-(--dcf-control-height) w-[calc(2*var(--dcf-control-height)-0.5rem)]`
- `knobBase`: `left-0.5 top-0.5 h-5 w-5` → `left-1 top-1 size-[calc(var(--dcf-control-height)-0.5rem)]`
- label text stays `text-sm` (derived from `--dcf-font-size` by `variables.scss`).
- Geometry: knob = H − 0.5rem, inset = 0.25rem, track width = 2·knob + 2·inset = 2H − 0.5rem, so
  `translate-x-full` (100 % of the knob) seats the knob with equal 0.25rem gaps at both token values:
  desktop 36×64 track / 28 knob; narrow 44×80 track / 36 knob.
- `radio` switcher mode reuses `checkboxTheme.switch.*`, so it inherits the fix (radio spec rerun).
- `checkbox.component.spec.ts`: replaced the stale `.h-6.w-11` selector with `input.nextElementSibling`
  and added a token contract test (track/knob classes read `--dcf-control-height`, no fixed `h-6`/
  `w-11`/`h-5`/`w-5` pins, label `text-sm`).
- `README.md`: documented the token-derived switch sizing.

DECISION FLAGGED FOR REVIEW: track height = `--dcf-control-height` (36/44 px, matching the input box)
vs scaling proportionally (track `calc(var(--dcf-control-height) - 0.75rem)` = 24 px desktop, 32 px
narrow) — chose the full control-height box because the owner report says the switch is "misaligned
in size with the new control height of inputs" and the styling rule forbids fixed control heights;
it also makes the 44 px track the touch target on coarse pointers.

DECISION FLAGGED FOR REVIEW: `src/assets/core.css` was not regenerated — the file is the owner's
uncommitted change (page rule: never edit, stage or commit it). `npm run check:lib-css` therefore
fails on the fresh build containing the two new utilities:

```
FAIL src/assets/core.css (committed 231881 bytes, fresh 232118 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css

Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
```

The owner must run `npm run build:lib-css` (it will fold their pending change and these utilities
into `src/assets/core.css`).

**Gates (task 2, foreground, one at a time):**

- `npm run test:fast -- --include='**/checkbox.component.spec.ts' --include='**/radio.component.spec.ts'`
  — 2 files, 92 tests passed, 2.29 s (`Duration 2.29s (transform 1.64s, setup 312ms, import 2.63s, tests 690ms, environment 575ms)`); checkbox 43 tests, radio 49 tests.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0, 5.1 s.
- `npx tsc -p tsconfig.spec.json --noEmit` — exit 0, 11.5 s.
- `rtk proxy npm run lint` — "All files pass linting.", 12.7 s.

**Live verification (Storybook dev server `npm run storybook`, port 6006, started for this check and
stopped by PID afterwards; story `for-angular-form-elements-checkbox--switches`,
`For Angular/Form Elements/Checkbox` → `Switches`):**

Measured in the browser (`getBoundingClientRect` + computed styles):

| State | `--dcf-control-height` | Track | Knob | Gaps (off / on) |
| --- | --- | --- | --- | --- |
| Desktop 1280 px, light | 2.25rem (36 px) | 64×36 px | 28×28 px | 4 / 32 px, on 32 / 4 px |
| Desktop 1280 px, dark | 2.25rem | 64×36 px | 28×28 px | same, dark palette confirmed (`dcf-palette-dark` on root) |
| Narrow 390 px, light | 2.75rem (44 px) | 80×44 px | 36×36 px | 4 / 40 px, on 40 / 4 px; `scrollWidth === clientWidth === 390` |
| Narrow 390 px, dark | 2.75rem | 80×44 px | 36×36 px | same, dark palette confirmed |

Keyboard walk (desktop, light): `Tab` from the body focuses the first hidden `input[role="switch"]`
("Blue off"); its visible track shows the `peer-focus-visible:outline-2` outline (2 px solid
`rgb(76, 37, 184)`, 2 px offset).

Screenshots (git-ignored, never committed) under `workdocs/ai/reports/k7-shots/`:

- `before-emulated-switch-desktop-light.png` — BEFORE was missed (the fix was already in the working
  tree when the verification ran); the BEFORE shot was taken by restoring the old fixed classes on
  the live DOM (44×24 track, 20×20 knob, 2 px inset, measured before the shot), never by discarding
  work.
- `after-switch-desktop-light.png`
- `after-switch-desktop-dark.png`
- `after-switch-390-light.png`
- `after-switch-390-dark.png`
- `after-switch-focus-desktop-light.png`

Frontend quality checklist (task 2): no new decoration (unchanged), states unchanged (off/on/disabled/
focus all verified in the screenshots), accessibility: focus outline verified on the track, 44 px
track/36 px knob on coarse/narrow keeps the touch target on the control-height token, contrast
palettes unchanged.

### Fix round 1 (review k8 — refusing finding)

Finding: read-only mode never fit the grid nor emitted `resizeEvent` (`terminal-emulator.component.ts`,
`if (!this.writable() || ...) return;`).

Fix: `fitScreen()` no longer checks `writable` — it fits whenever the screen has a size and emits
`resizeEvent` on real grid changes; `applyWritable()` always refits after toggling stdin. `writable`
now only disables stdin (`options.disableStdin`) and skips forced focus. README updated (Resize
contract + Testing line). Spec: new case "fits the grid and emits resizeEvent in read-only mode
(writable false)" (fails before the fix: observer trigger emitted nothing) plus toggling writable
false after an interactive mount still fits; removed the stale writable-false no-emit block from the
clamp test.

Gates: `npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts'
--include='stories/terminal/terminal-emulator.stories.spec.ts'` -> 2 files, 23 tests passed
(emulator 20, story contract 3; 5.28 s); `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0;
`rtk proxy npm run lint` "All files pass linting."; `build:lib` not run (not needed per dispatch).
