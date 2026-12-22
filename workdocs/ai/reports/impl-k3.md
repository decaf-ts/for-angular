# impl-k3 — two small fixes (BUG-21-12-2026-05, TICKET-18-12-2026-02)

Base commit: `a09c7185b56064fcb61725533ebc8661c9929f55` (branch `DECAF-26_control-size-tokens`).

## Commits

| Slice | Commit | Summary |
| --- | --- | --- |
| 1 | `6e699fec2a0447451a4610d0ba17629575ca545f` | `DECAF-26 fix(i18n): add errors.type to the library catalogs` |
| 2 | `b0e8fe141c3526992e77ee68f76487d4f387d993` | `DECAF-26 fix(i18n): serve the translate fallback pipe from the primary library` |

## Slice 1 — BUG-21-12-2026-05

### Changes

- `src/lib/i18n/data/en.json`: added `errors.type` = `"This value has an invalid type."` (same wording as `src/assets/i18n/en.json`).
- `src/lib/i18n/data/pt.json`: added `errors.type` = `"Este valor tem um tipo inválido."` (same wording as `src/assets/i18n/pt.json`).
- `src/lib/i18n/Loader.spec.ts`: added one parity test (`library i18n catalogs > define errors.type in en and pt with matching error key sets`) asserting identical `errors` key sets and both `type` values.

### Gate results

- `npm run test:fast -- --include='lib/i18n/Loader.spec.ts'`: `Test Files 1 passed (1)` / `Tests 16 passed (16)`.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap`: exit 0.
- `rtk proxy npm run lint`: `All files pass linting.`
- No barrel/public-api change, so `build:lib` was not run for slice 1.

## Slice 2 — TICKET-18-12-2026-02

### Reproduction before fix

Command: `npm run test:fast --` with the six affected specs (`files/components/at-file-composer`, `at-file-dock`, `at-file-picker`, `terminal/components/terminal-approval`, `terminal-question`, `terminal-surface`) plus every `src/agent/**/*.spec.ts` (59 includes, 65 specs total).

```text
 Test Files  6 failed | 59 passed (65)
      Tests  79 failed | 1189 passed (1268)
TypeError: Cannot read properties of undefined (reading 'ɵcmp')
```

Narrowed trigger: adding `src/agent/components/agent-chat/agent-chat.component.spec.ts` to the six specs (`7` specs total) reproduced all six failures; each pair alone passed. (Test counts differ from the ticket's 76/1265 because tests were added since 2026-12-18.)

### Root cause (confirmed from dumped bundle)

The Angular unit-test builder produces split esbuild chunks. With `dumpVirtualFiles` (temporary local option, reverted) the failing bundle showed:

- `chunk-G5DXX6AG.js` held `AgentTranslateFallbackPipe` inside a lazy `__esm` wrapper (`init_agent_translate_fallback_pipe`); its definition only runs when that initializer is called.
- The agent barrel init calls (including `init_agent_translate_fallback_pipe()`) were emitted in a different chunk (`chunk-YGDN73A6.js`).
- The component chunks (`chunk-HZV3ZNLT.js`, `chunk-4PVDEQWV.js`, `chunk-F2LGMFS7.js`, `chunk-QX6PQQQE.js`) imported `AgentTranslateFallbackPipe` directly from `chunk-G5DXX6AG.js` but only called `init_public_apis()`; they never called `init_agent_translate_fallback_pipe()`, and the spec entry evaluated the component chunk before `chunk-YGDN73A6.js`. The component decorator therefore captured `undefined` in its `imports` array, producing `Cannot read properties of undefined (reading 'ɵcmp')` in TestBed.

The culprit is the re-export chain `@decaf-ts/for-angular/agent` → `public-api.ts` → `index.ts` → pipe module crossing lazy shared chunks; direct module import in a component fixed it experimentally.

### Changes

- `src/lib/i18n/agent-translate-fallback.pipe.ts` (new): moved `AgentTranslateFallbackPipe` into the primary library i18n entry. It now injects `TranslateService` optionally and resolves `instant(key)` with the same fallback rule (`missing key` or `translated === key` → fallback), removing the `/diagrams` dependency (`GraphTranslateService`) from the pipe.
- `src/lib/i18n/index.ts`: exports the pipe and updates the barrel `@summary` doc.
- `src/lib/i18n/agent-translate-fallback.pipe.spec.ts` (renamed/replaced from `src/agent/i18n/agent-translate-fallback.pipe.spec.ts`): tests resolve, fallback, undefined key, impure reactivity and missing `TranslateService` with a `TranslateService` stub.
- `src/agent/i18n/agent-translate-fallback.pipe.ts`: compatibility re-export from `@decaf-ts/for-angular`; agent barrel export is unchanged.
- Imports switched to `@decaf-ts/for-angular` in:
  - `src/agent/components/{agent-chat,chat-header,chat-message-actions,chat-skill-row,dsw-composer-shell,dsw-session-header,dsw-settings-drawer,dsw-sidebar}/…component.ts`
  - `src/files/components/{at-file-composer,at-file-dock,at-file-picker,at-file-settings}/…component.ts`
  - `src/terminal/components/{terminal-approval,terminal-question,terminal-surface}/…component.ts`
- Removed `src/agent/i18n/agent-translate-fallback.pipe.spec.ts` (moved beside the new file per the testing skill rule).
- Documented symbols: `AgentTranslateFallbackPipe` (new lib module JSDoc + class/method JSDoc), `src/agent/i18n/agent-translate-fallback.pipe.ts` compatibility module JSDoc, `src/lib/i18n/index.ts` module JSDoc updated.

### Reproduction after fix

Same 65-spec command (six specs + all 58 remaining agent specs + `lib/i18n/agent-translate-fallback.pipe.spec.ts`):

```text
 Test Files  65 passed (65)
      Tests  1268 passed (1268)
```

### Gate results

- 67-spec scoped bundle (six + `at-file-settings`, `lib/i18n/Loader.spec.ts`, new pipe spec, all agent specs): `Test Files 67 passed (67)` / `Tests 1301 passed (1301)`.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap`: exit 0.
- `rtk proxy npm run lint`: `All files pass linting.`
- `npm run build:lib`: exit 0 (`Built Angular Package` from `src` to `dist/lib`).
- `prettier --check` on touched files: clean except pre-existing long-line warnings in `at-file-dock`, `at-file-picker`, `at-file-settings` (untouched lines; diff is one import line each).
- Note: `npx tsc` resolved a global TypeScript 5.8.3 that rejects `ignoreDeprecations: "6.0"`; project-local `./node_modules/.bin/tsc` (6.0.3) was used.

## Flagged decisions

- **DECISION FLAGGED FOR REVIEW:** moved `AgentTranslateFallbackPipe` to `src/lib/i18n` injecting `TranslateService` directly vs keeping it in `/agent` using `GraphTranslateService` — the primary library cannot import the `/diagrams` secondary entry (circular build), and the pipe's observable behavior (optional translate service, `instant`, `translated === key` fallback) is unchanged. Consequence: consumers overriding `GraphTranslateService` no longer affect `translateFallback`; only the pipe spec used that override.
- **DECISION FLAGGED FOR REVIEW:** changed imports in agent-internal components and `at-file-settings` (beyond the six failing components) vs only the six — prevents any future shared-bundle trigger through the same barrel re-export path. `/agent` still re-exports the pipe so public API is unchanged.
- **DECISION FLAGGED FOR REVIEW:** `src/harness-ui/**` still imports `AgentTranslateFallbackPipe` from `@decaf-ts/for-angular/agent` (outside the task scope); left untouched, compatibility re-export keeps it working.

## Notes / difficulties

- A concurrent session is modifying the same working tree (`src/app/AppRoutes.ts`, page deletions, `src/assets/core.css`, `workdocs/ai/reports/impl-k5.md`). Those changes were left untouched and were not committed by this task.
- The artifact files `workdocs/ai/artifacts/BUG-21-12-2026-05-…` and `TICKET-18-12-2026-02-…` were not moved (orchestrator archives them).
- `angular.json` was temporarily edited to dump the test bundle for root-cause inspection; it was restored and is not part of any commit.

## Tokens

- implementer: not available
