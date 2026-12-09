# Runtime, tooling and verification ladder

Compile-green is the middle of the migration, not the end. Each rung below finds a class of
error every previous rung cannot see.

## The ladder

| Rung | Command | Finds |
| --- | --- | --- |
| 1. Types | `npx tsc --noEmit -p tsconfig.app.json` | TS member/type errors in `.ts` only — no templates |
| 2. Templates | `npx ngc -p tsconfig.app.json --noEmit` (strip ANSI before grepping) | template bindings, unknown properties/elements, pipes |
| 3. Bundle | the consumer build | module resolution through the bundler, budgets, static imports |
| 4. Dev server | the consumer serve command | runtime deps missing from `node_modules`, package-major mismatches, vite import-analysis |
| 5. Browser | reload the entry route in a real browser | bootstrap failures, DI errors, zoneless render stalls |

Strip ANSI from ngc output before counting: `… | sed 's/\x1b\[[0-9;]*m//g' | grep -c "error"` —
otherwise counts read as zero.

## Rung 4 — dev-server-only failures (the classic trap)

A production build can pass while the dev server dies, because the dev server resolves every
module-level import of the library FESM individually:

- `Failed to resolve import "X" from .angular/vite-root/...` → the consumer is missing runtime
  dependency X (the symlink does not install the library's dependencies). Install/fix the WHOLE
  list up front (see packaging-wiring §3) instead of iterating one overlay at a time.
- `does not provide an export named 'Y'` → package-major mismatch (e.g. Ionic major): the
  consumer's copy lacks a symbol the library import exposes. Align the major, migrate the
  consumer imports (subpaths may have been removed).

After ANY of: library rebuild, `node_modules` change, dependency install — **restart the dev
server** (the consumer's serve script typically clears the build cache itself) and wait for the
"Application bundle generation complete" line before reloading the browser. A running server
keeps stale chunks in memory and can serve pre-edit bundles after reloads.

## Rung 5 — proving the entry page in the browser

- Judge by the rendered DOM, not HTTP 200: a blank `<app-root>` with a 200 response is the
  signature of a failed zoneless bootstrap.
- If the page renders blank and the console is not at hand, inject a temporary error collector
  into the consumer's `index.html` `<head>`:

```html
<script>
  window.__errs = [];
  window.addEventListener("error", e => window.__errs.push(String(e.message)));
  window.addEventListener("unhandledrejection", e => window.__errs.push("PROMISE: " + String(e.reason)));
</script>
```

  reload, read `window.__errs`, then REMOVE the probe. This converts "blank page" into the exact
  failing import/symbol in one cycle (the vite error overlay also renders into the DOM as generic
  nodes — a blank-looking DOM snapshot may actually contain the failure text).
- Session gotchas: an authenticated browser session redirects the entry page (clear
  `localStorage`/`sessionStorage` to see the logged-out entry screen); a single-page navigation
  to a hash/fragment URL still boots the whole app.

## Diagnostic habits that paid off

- Save every build to a log file and group: `grep -A2 "^✘" log | grep -oE "src/…\.(ts|html)" |
  sort | uniq -c | sort -rn`. The file histogram is the work plan.
- Distinguish REAL errors from cascades before fixing: a page listing 30 errors where 28 are
  "cannot find module" needs one tsconfig/import fix, not 30 edits.
- When an error points at a file, re-read the file before editing if any external process
  (formatter, migration sed, another agent) may have touched it — stale-buffer edits fail or,
  worse, revert.
- tsconfig edits: the file is JSONC (comments allowed) — after scripted edits, strip `//` AND
  `/* */` comments before a `JSON.parse` sanity check; a missing comma after a boolean flag
  produces hundreds of phantom "Cannot find module" errors.
- Concurrency: orchestrator owns all builds; self-checking agents use `ngc --noEmit` only
  (concurrent `ng build` runs corrupt the shared output directory).

## Second-migration additions

- **Dev watch stalls in a failed state**: after "Application bundle generation failed" the watch
  does NOT retry on the next file change — touch any watched file to force a rebuild. Symptom:
  "my fix did not apply" while the source is correct. Check the serve log's last generation line
  before debugging anything.
- **NG8004 after a pipe sweep**: removing `| translate` from a binding elsewhere can leave a
  page using the pipe without importing `TranslatePipe` — add it to that component's `imports`.
- **Login for browser validation**: navigate directly to the backend auth gateway URL (the
  Login button opens a popup, which automation blocks). After a dev server restart the session
  drops — re-login.
- **playwright-cli daemon fragility**: long `run-code` blocks and multi-page scripts crash it —
  keep scripts short, `playwright-cli close` between batches, and prefer single-action CLI
  commands (`snapshot`, `fill`, `click`) over long scripted flows.
- **Prod build for validation**: `ng serve` dev chunks are unhashed and the browser caches them;
  a fresh browser context is the reliable baseline when a fix "does not appear".
