---
author: claude/sonnet-5.5
session: 015y3dmqoU8zL22ZWdtLH5Uq
date: 2026-10-14
resolved_by: "codex/gpt-6"
resolved_at: "2026-10-14"
resolution: "fixed"
---

# Widen the NgxEventHandler typing so consumer handlers need no casts

1. **What was being done when found (2026-10-14):** building the login for the consumer app `src-angular/` of the repository `/home/demerson/development/saaskit/dsh-angular` (spec `workdocs/ai/specs/angular/harness-api-login/`). The handler is `src-angular/src/app/handlers/LoginHandler.ts`, which extends `NgxEventHandler` from `@decaf-ts/for-angular`. The framework checkout is `/home/demerson/development/saaskit/angular`.

2. **What is missing and what stands in its place** (verified by reading the framework source on 2026-10-14; nothing generic exists today). A consumer handler needs four casts or guards:
   - a. `NgxEventHandler.adapter` (`src/lib/handlers/NgxEventHandler.ts`, a getter that reads `DB_ADAPTER_PROVIDER_TOKEN`) is typed `DecafRepositoryAdapter` (`src/lib/shared/types.ts` line 279: `Adapter<any, C, RawQuery<any>, any> & { client: AxiosInstance }`). A consumer adapter class (e.g. `HarnessAdapter extends AxiosHttpAdapter`) cannot be reached without a double cast: `this.adapter as unknown as HarnessAdapter`. A single `as HarnessAdapter` fails with TS2352 "neither type sufficiently overlaps".
   - b. `ICrudFormEvent` inherits `data?: unknown` from `IBaseCustomEvent` (`src/lib/shared/interfaces.ts` line 584), so the handler writes `(event.data ?? {}) as KeyValue` and then a `typeof x === 'string'` guard per field, even though the form model (e.g. `LoginForm`, bound with `@uihandlers`) is known.
   - c. `NgxEventHandler.handle<T extends DcfBaseDirective>(event: Partial<ICrudFormEvent>, data?: KeyValue, instance?: T, ...args)` carries no model type parameter, so overrides cannot narrow the event to the form's model.
   - d. `getNgxToast().create(options)` returns `Promise<object>` (`src/lib/utils/NgxToast.ts` line 148), so the handler needs `'present' in overlay && typeof overlay['present'] === 'function'` before it can present the toast.

   **Impact:** handlers written by consumers are full of `as`, `unknown` and defensive guards. This hides real type errors and makes the decaf-style adapter hard to use from handlers.

3. **Suggested fix / where to start:**
   - Make the handler generic, e.g. `NgxEventHandler<A extends DecafRepositoryAdapter = DecafRepositoryAdapter, M extends Model = Model>` with `protected get adapter(): A` and `handle(event: Partial<ICrudFormEvent<M>>, ...)`.
   - Make `ICrudFormEvent` generic with `data?: M | Partial<M>`, defaulting to `unknown` to stay backward compatible.
   - Give `NgxToast.create` a typed return (an object with `present(): Promise<void>`).
   - Check how `@uihandlers` / `DecafEventHandler` in `@decaf-ts/ui-decorators` constrain `handle(...args)` before changing the signature.
   - Keep existing handlers compiling (generics with defaults).
   - Add a spec next to `src/lib/handlers/NgxEventHandler.spec.ts`.
   - Update the README and the skill that documents handlers.

4. The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution

Implemented generic `NgxEventHandler<A, M>` and `ICrudFormEvent<M>` types with backward-compatible
defaults. Kept the token-backed adapter getter and `getDbAdapter` helper, typed the toast creation
result as the toast component API, and updated handler/toast guidance and specs.

## Verification

- `npx ng test app --watch=false --include='src/lib/handlers/**/*.spec.ts' --include='src/lib/utils/**/*.spec.ts'` — PASS, 4 files and 45 tests.
- `npx eslint src/lib/handlers/NgxEventHandler.ts src/lib/handlers/NgxTransactionHandler.ts src/lib/shared/interfaces.ts src/lib/shared/providers.ts src/lib/utils/NgxToast.ts` — PASS, clean.
- `npx tsc -p tsconfig.lib.json --noEmit` — PASS, clean.
