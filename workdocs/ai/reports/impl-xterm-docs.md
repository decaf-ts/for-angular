# Implementer report: xterm required by terminal entry consumers (docs fix)

## Files changed

- `src/terminal/components/terminal-emulator/README.md` — Install section now states `@xterm/xterm` and `@xterm/addon-fit` are required by any consumer of the `/terminal` entry (optional peers at package level for other entries), keeps the install command, adds the esbuild error symptom (`Could not resolve "@xterm/xterm"` / `Could not resolve "@xterm/addon-fit"`), keeps the true runtime-failure part (translated `agent.terminal.emulator.unavailable` status). Gotcha "Do not statically import" reworded so it no longer calls them optional peers without qualification.
- `src/terminal/components/terminal-emulator/terminal-emulator.component.ts` — class JSDoc `@summary` updated: required by consumers of the `/terminal` entry, optional peers at package level, lazy load unchanged, runtime failure still leaves the host inert.
- `workdocs/4-Description.md` — terminal row in the entry-peers table: required by consumers of this entry, optional peers at package level.
- `workdocs/5-HowToUse.md` — `<ngx-decaf-terminal-emulator>` section: required for consumers of the `/terminal` entry, install command, esbuild error symptom, lazy load and runtime unavailable fallback kept.

`README.md` not edited (generated from `workdocs/*.md`). `package.json` not edited. No source logic, no specs, no `src/terminal/README.md` created.

## Documented symbols

- `TerminalEmulatorComponent` (class JSDoc `@summary`) — updated.

## Gates

- Docs-only change; no code, no specs touched. No test/lint/build run.
- Commit: `5691acab71942331f97979cd511fa583fa6f5470` — `DECAF-26 docs(terminal): state that xterm is required by terminal entry consumers`, body ends `Status: in review`, explicit-path commit, no attribution lines, not pushed.
- No dev server touched.

## Tokens

Implementer: not available

STATUS: DONE
