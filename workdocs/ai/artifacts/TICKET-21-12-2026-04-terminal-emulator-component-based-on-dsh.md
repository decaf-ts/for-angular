---
author: claude-code/sonnet-5.5
session: 8cd09092-e091-4a95-b2a6-1a56ed8906b5
date: 2026-12-21
---

# TICKET: add a terminal emulator component to the `terminal` entry, based on dsh

## Found while

Owner review of the harness right panel on 2026-12-21: its "Terminal" entry is a placeholder, and
the `terminal` entry here only has `terminal-surface`, `terminal-approval` and `terminal-question`
(pending questions and approvals). No component renders a shell.

## What is missing

A component under `src/terminal/components/terminal-emulator` that renders an interactive terminal
with xterm, exported by `src/terminal/public-api.ts`.

## Reference to port: dsh

Use the dsh terminal (read-only, never modify):
`/home/demerson/development/saaskit/harness/upstream/packages/client/ui-sidebar-terminal/src/client/`

- `terminal.tsx`: `Terminal` plus `FitAddon`, input via `onData`.
- `terminal-theme.ts`, `terminal-cursor.ts`, `terminal-ime.ts`: palette, cursor and IME handling.
- Versions there: `@xterm/xterm` `^6.0.0`, `@xterm/addon-fit` `^0.11.0`.

Server-side screen state in dsh (`@xterm/headless`, `@xterm/addon-serialize`,
`packages/api/terminal-controller/src/screen.ts`) is a backend concern, not part of this component.

## Expected shape

- No backend knowledge in the library: output and state come in as inputs or a transport
  interface; typed data and size changes go out as outputs.
- Follows the component contract of this repository (`theme.ts`, `@Dynamic`, README, spec, story).
- Colours from the theme tokens, light and dark.
- xterm declared as an optional peer dependency.
- Keyboard users can leave the terminal; it has an accessible name.

## Consumer

The harness wires it to its existing PTY routes (`/terminal/pty/sessions`, `TerminalPtyService` in
`plugins/terminal`) and replaces the "Terminal" placeholder of the right panel. That wiring is a
harness task, after this component is built.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
