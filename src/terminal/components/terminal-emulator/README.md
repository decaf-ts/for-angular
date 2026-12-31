# TerminalEmulatorComponent (`ngx-decaf-terminal-emulator`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Interactive terminal emulator rendered with xterm, ported from the dsh terminal
(`terminal.tsx`, `terminal-theme.ts`, `terminal-cursor.ts`, `terminal-ime.ts`). The component is a
thin Angular adapter with an inputs/outputs boundary: output and state arrive through inputs and
the `write`/`reset` methods; typed data and grid size changes leave through `dataEvent` and
`resizeEvent`; the host wires them to its PTY transport. It owns no backend or HTTP knowledge.
Every visual class comes from [`theme.ts`](./theme.ts) (`terminalEmulatorTheme`) and the host
palette follows `NgxMediaService` (`dcf-palette-dark`).

## Install

`@xterm/xterm` (`^6.0.0`) and `@xterm/addon-fit` (`^0.11.0`) are **required** by any consumer of
the `@decaf-ts/for-angular/terminal` entry point, even though the packages stay optional peers at the
package level so consumers of other entries do not need them. Install them:

```bash
npm install @xterm/xterm@^6.0.0 @xterm/addon-fit@^0.11.0
```

They are loaded lazily on first render and never statically imported at runtime, but the published
FESM keeps the bare dynamic `import()` specifiers, so a consumer of the entry without them fails to
bundle with esbuild errors `Could not resolve "@xterm/xterm"` and
`Could not resolve "@xterm/addon-fit"`. When the packages are installed and the runtime import still
fails (for example a blocked chunk), the component stays mounted, inert, and shows the translated
`agent.terminal.emulator.unavailable` copy (`role="status"`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/terminal`; standalone import works too.

```ts
import { TerminalEmulatorComponent } from '@decaf-ts/for-angular/terminal';
import type { TerminalEmulatorDataEvent, TerminalEmulatorResizeEvent, TerminalEmulatorSnapshot } from '@decaf-ts/for-angular/terminal';
```

```html
<ngx-decaf-terminal-emulator
  #terminal
  [writable]="true"                 <!-- false disables stdin and skips focus; default true -->
  [scrollback]="1000"               <!-- xterm scrollback lines, clamped >= 0; default 1000 -->
  [maxCols]="120"                   <!-- optional fit clamp -->
  [maxRows]="40"                    <!-- optional fit clamp -->
  [ariaLabel]="''"                  <!-- explicit accessible name; default '' -> translated 'Terminal' -->
  [fontFamily]="''"                 <!-- empty -> computed font of the screen node -->
  [fontSize]="undefined"            <!-- undefined -> computed font size of the screen node -->
  (dataEvent)="sendInput($event)"          <!-- TerminalEmulatorDataEvent { data, typed } -->
  (resizeEvent)="resizePty($event)"        <!-- TerminalEmulatorResizeEvent { cols, rows } -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot),
`uid` (`dcf-terminal-emulator-<random>`), `locale` (re-resolves the accessible name),
`refreshing`, `enableDarkMode` (default `true`), `elementClass` and the class-map `theme` property
(no public `theme` input; the approval, question and surface siblings accept a partial theme
override). Registration through the decaf dynamic registry comes from `@Dynamic()`.

Public methods:

- `write(data: string): void` — appends streamed output. Calls before xterm finishes loading are
  buffered and flushed in call order; calls after destroy or with xterm unavailable are no-ops.
- `reset(snapshot?: TerminalEmulatorSnapshot): void` — clears the screen with `xterm.reset()` and,
  when a snapshot `{ screen, cols, rows }` is given, resizes to `cols`/`rows` and writes `screen`.

## Behavior contracts

- **Lazy load**: `@xterm/xterm` and `@xterm/addon-fit` come from dynamic `import()` on first render
  (only `import type` is static); the promise is memoized, cleared on failure and on destroy. A
  failed import sets `unavailable` and leaves the host inert.
- **Data**: user input emits `dataEvent = { data, typed }`. `typed` is `true` when the data follows
  a DOM gesture (`keydown`, `beforeinput`, `paste`, `compositionend`, `drop`, `mousedown`,
  `touchstart`) within 250 ms and is not a focus report (`\x1b[I` / `\x1b[O`).
- **Resize**: a `ResizeObserver` fits the grid with `FitAddon.proposeDimensions()`, clamps to
  `maxCols`/`maxRows` when given, ignores below 2 columns or 1 row, and emits `resizeEvent` only
  when the grid actually changes. Fitting runs in every mode — read-only (`writable: false`)
  included — and only skips when the screen has no size.
- **Keyboard exit and accessible name**: `attachCustomKeyEventHandler` returns `false` for `Tab`
  and `Shift+Tab`, so the browser moves focus out (no trap). The hidden xterm textarea receives
  `aria-label` = explicit `ariaLabel` when non-empty, otherwise the translated
  `agent.terminal.emulator.label` ("Terminal") through `TranslateService`, re-applied when the
  inputs change. When `writable` is false stdin is disabled (`options.disableStdin`) and focus is
  not forced.
- **Palette**: `TerminalTheme` reads the screen node's computed background/foreground into the base
  xterm `ITheme` and layers OSC 4/104 (indexed palette), 10/11/12 (foreground/background/cursor)
  and 110/111/112 (resets) without replacing application entries; refreshed on the media dark
  signal. `observeTerminalCursor` writes the scoped `--terminal-cursor*` custom properties with the
  3:1 cursor / 4.5:1 accent contrast rules. `observeImeCommits` forwards keyCode 229 composition
  commits through `terminal.input(text, true)` when the emulator sent nothing carrying the text.
- **Vendor CSS**: the component uses `ViewEncapsulation.None` and its stylesheet `@use`s
  `@xterm/xterm/css/xterm.css` (xterm builds its DOM outside Angular templates, so emulated
  encapsulation would scope the vendor CSS away from `.xterm*` nodes). Own rules are scoped by the
  `ngx-decaf-terminal-emulator` tag and the `data-terminal-emulator-screen` attribute: host box,
  `.xterm` height, the xterm row font inheritance (overrides the global unlayered `*` font rule)
  and the cursor custom-property rules.

## DOM and selector contract

- Root: `[data-terminal-emulator]` with `elementClass()`.
- Screen: `[data-terminal-emulator-screen]` (xterm opens inside it); xterm's own `.xterm` DOM and
  hidden `.xterm-helper-textarea` live here.
- Unavailable status: `[data-terminal-emulator-unavailable]` (`role="status"`), rendered after the
  screen node and never focusable.
- No project-authored hook or BEM classes; selectors are the data attributes and roles.

## Gotchas

- Do not statically import `@xterm/xterm` or `@xterm/addon-fit` at runtime: they are required by
  consumers of the `/terminal` entry but stay lazy dynamic imports, and optional peers at package
  level for consumers of other entries.
- Do not remove the `Tab`/`Shift+Tab` key handler: it is the keyboard exit.
- Do not hardcode the copy into the template: the `agent.terminal.emulator.*` keys live in
  `src/lib/i18n/data/en.json` and `pt.json`, and `AgentTranslateFallbackPipe` supplies the English
  fallback when no translation backend is registered.
- Do not add a public `theme` input here: this component keeps the class-map `theme` property only,
  while the approval, question and surface siblings expose a partial `theme` input.
- Do not write to xterm after destroy: late calls must stay no-ops.

## Testing

```bash
npm run test:fast -- --include='terminal/components/terminal-emulator/**/*.spec.ts'
```

The spec stubs `@xterm/xterm` and `@xterm/addon-fit` with `testing/xterm.stub.ts` through
`vi.mock` and stubs `ResizeObserver`; it proves the theme slots, `IDecafComponent` surface, lazy
load and options, buffering order, `reset(snapshot)`, destroy no-ops, `dataEvent` typed heuristic,
clamped/deduplicated `resizeEvent`, read-only fitting, `writable` stdin/focus gating, accessible name, Tab release, unavailable
fallback, axe WCAG A/AA in light and dark, and the palette/cursor/IME helpers. Real xterm rendering
is verified in Storybook (`Libraries/Terminal/Emulator`).
