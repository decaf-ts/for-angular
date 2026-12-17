# Review evidence — SKIP_LIB_CSS flag (commit a51c09d2)

Reviewer run of 2026-12-16, working tree at `a51c09d2` (base `4c0ad61a`, branch `newForAngularMigrations`), clean tree. All commands run from the repo root through `package.json` scripts. Task page: ai-memory `prompts/pdm-skip-lib-css-reviewer-2026-12-16.md` (page_id `01a28151-b30c-71a3-9d07-40f101daba3a`, not truncated).

## Diff under review

`git diff 4c0ad61a..HEAD` = `git show a51c09d2`: 3 files, 33 insertions, 1 deletion, nothing uncommitted.

- `bin/build-lib-css.mjs` — new 31-line ESM runner (JSDoc header documents both skip forms and the icons/copy guarantee).
- `package.json` — `build:lib-css` replaced by `node bin/build-lib-css.mjs`; `prebuild` / `prebuild:lib` / `build:prod` untouched.
- `workdocs/5-HowToUse.md` — one Development Scripts bullet.

## Required evidence (task page, all rerun at HEAD)

### 1. `npm run build:lib-css` regenerates identical bytes

```
> node bin/build-lib-css.mjs
≈ tailwindcss v4.3.5
Done in 4s
EXIT=0
--- git status --short src/assets ---
(empty)
```

### 2. Skip forms: one line, exit 0, assets untouched

`SKIP_LIB_CSS=1 npm run build:lib-css`:

```
> node bin/build-lib-css.mjs
skip: SKIP_LIB_CSS=1 — shipped CSS not regenerated
EXIT=0
```

`npm run build:lib-css -- --skip-lib-css`:

```
> node bin/build-lib-css.mjs --skip-lib-css
skip: --skip-lib-css — shipped CSS not regenerated
EXIT=0
```

`git status --short src/assets` empty after both. Negative forms (must NOT skip) also verified — both ran the real Tailwind step ("Done in 4s", no skip line, exit 0):

- `SKIP_LIB_CSS=false npm run build:lib-css` → ran tailwind.
- `SKIP_LIB_CSS=0 npm run build:lib-css` → ran tailwind.

### 3. `npm run check:lib-css` — three `ok` lines

```
> node bin/check-lib-css.mjs
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
EXIT=0
```

### 4. Owner intent — icons and package-root copy still run under skip

`SKIP_LIB_CSS=1 npm run prebuild:lib` (chain `build:icons && build:lib-css && lib-package-root.js copy`):

```
> npm run build:icons && npm run build:lib-css && node ./bin/lib-package-root.js copy
> node ./bin/build-icons-sprites.mjs
icons-sprites.svg synced (full outline set).
> node bin/build-lib-css.mjs
skip: SKIP_LIB_CSS=1 — shipped CSS not regenerated
EXIT=0
```

Icons ran, Tailwind skipped, `&&` chain completed (exit 0) so the package-root copy ran after the skip line. Working tree clean afterwards.

## Judgement checks (task page item 4)

- **Skip path covers owner intent**: yes — `prebuild:lib` (line 18 of `package.json`) is untouched and runs icons and `lib-package-root.js copy` around `build:lib-css`; proven above with the full chain.
- **Flag check robust**: env values are trimmed and lowercased; any non-empty value other than `0`/`false` skips; empty, `0` and `false` run the step. `process.argv.includes('--skip-lib-css')` is order-independent and never forwarded to `execFileSync`. npm requires `--` to forward the flag, which is the documented form.
- **Reuse, no duplication**: `LIBRARY_ENTRY` is imported from `bin/tailwind-consumer-entry.mjs` (the same source `check:lib-css` derives its expected bytes from); the Tailwind invocation `-i LIBRARY_ENTRY -o src/assets/core.css --minify` is byte-identical in intent to the old inline `package.json` command; `bin/build-consumer-tailwind.mjs` is invoked unchanged; the win32 `.cmd` binary pattern matches `bin/check-lib-css.mjs`.
- **Docs bullet accurate**: verified against behaviour — `SKIP_LIB_CSS=1 npm run build:lib` reaches the skip through the unchanged `prebuild:lib` (proven), the `-- --skip-lib-css` form works, and the `check:lib-css` sentence matches the script's output.

## code-reviewer skill (universal + typescript checklists)

No blocking finding. Walked the diff: no secrets, no interpolation into `execFileSync` (fixed args; the flag string never reaches exec), synchronous-by-design build script with correct nonzero-exit propagation through `execFileSync`, no floating promises, no swallowed errors, `const`/`??` idioms, no `any`/`var`/`==`. Doc comments match the new behaviour (reviewer focus rule satisfied).

## Notes (non-blocking)

1. The `SKIP_LIB_CSS=0`/`=false` escape hatch is implemented but undocumented in the JSDoc/docs bullet (both only mention `=1` / `--skip-lib-css`).
2. `bin/*.mjs` is outside the ESLint config scope (`files: ['**/*.ts']`, no `bin` block) — base-wide condition shared with `check-lib-css.mjs` / `build-consumer-tailwind.mjs`, pre-classified as a note by the task page.
3. The HowToUse bullet names `build:lib` only; `build:prod` (via `prebuild`) and `do-install` honour the flag equally — completeness nit.
