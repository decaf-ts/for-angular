# MCP Setup — Angular CLI and ESLint

Commands to register the two MCP servers this skill's pre-flight check offers,
using Claude Code's own CLI (`claude mcp add`, stdio transport). Run from the
target repo root so the server's working directory matches the project.

## Angular CLI MCP

Ships with `@angular/cli` itself — no separate package to install, `npx`
fetches it on demand.

```bash
claude mcp add angular-cli -- npx -y @angular/cli mcp
```

Verify: `claude mcp list` should show `angular-cli` connected.

Tools exposed (subset): `get_best_practices`, `list_projects`, `search_documentation`,
`onpush_zoneless_migration`, `run_target`, `devserver.start/stop/wait_for_build`,
`ai_tutor`. Flags: `--read-only` (no mutating tools), `--local-only` (no
internet-dependent tools) — append to the `args` array after `mcp` if the user
wants a restricted server.

Source: <https://angular.dev/ai/mcp> and the upstream skill note at
`<global-ai>/boosters/saaskit/skills/angular/skills/angular-developer/references/mcp.md`.

## ESLint MCP

```bash
claude mcp add eslint -- npx @eslint/mcp@latest
```

Verify: `claude mcp list` should show `eslint` connected.

If the project's ESLint config is TypeScript (`eslint.config.ts`) rather than
`.mjs`/`.js`, `jiti` must be present as a dependency for the flat config loader;
install it alongside if that's the case: `npm install -D jiti`.

Source: <https://eslint.org/docs/latest/use/mcp> (official ESLint docs).
