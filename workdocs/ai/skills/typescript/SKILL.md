---
name: typescript
description: Implements advanced TypeScript type systems, creates custom type guards, utility types, and branded types, and configures tRPC for end-to-end type safety. Use when building TypeScript applications requiring advanced generics, conditional or mapped types, discriminated unions, monorepo setup, or full-stack type safety with tRPC. Also covers modern JavaScript (ES2023+, async patterns, ESM/CJS, browser APIs, Node.js essentials) through its references, for TypeScript or plain JavaScript. Do NOT use for framework-specific code (Angular, NestJS, React).
license: MIT
metadata:
  author: Demerson Carvalho
  adapted-from: https://github.com/Jeffallan
  version: "1.1.0"
  domain: language
  triggers: TypeScript, generics, type safety, conditional types, mapped types, tRPC, tsconfig, type guards, discriminated unions, JavaScript, ES2023, async await, Node.js, Web Workers, Fetch API, ESM
  role: specialist
  scope: implementation
  output-format: code
  related-skills: angular, nestjs-expert
---


# TypeScript

Advanced TypeScript type systems: generics, type guards, utility types, branded types, tRPC.

## Procedure

1. Review tsconfig, type coverage, and build performance.
2. Design type-first: branded types, generics, utility types.
3. Implement type guards, discriminated unions, conditional types; run `tsc --noEmit` to catch errors before proceeding.
4. Configure project references, incremental compilation, tree shaking; re-run `tsc --noEmit` to confirm zero errors.
5. Confirm type coverage with a tool like `type-coverage`; validate all public APIs have explicit return types; iterate on steps 3-4 until checks pass.

## Reference Guide

Load detailed guidance based on context:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Advanced Types | `references/advanced-types.md` | Generics, conditional types, mapped types, template literals |
| Type Guards | `references/type-guards.md` | Type narrowing, discriminated unions, assertion functions |
| Utility Types | `references/utility-types.md` | Partial, Pick, Omit, Record, custom utilities |
| Configuration | `references/configuration.md` | tsconfig options, strict mode, project references |
| Patterns | `references/patterns.md` | Builder pattern, factory pattern, type-safe APIs |
| JavaScript Core | `references/javascript-core.md` | Plain JavaScript work: ES2023+ workflow, constraints, key patterns |
| Modern Syntax | `references/modern-syntax.md` | ES2023+ features, optional chaining, private fields |
| Async Patterns | `references/async-patterns.md` | Promises, async/await, error handling, event loop |
| Modules | `references/modules.md` | ESM vs CJS, dynamic imports, package.json exports |
| Browser APIs | `references/browser-apis.md` | Fetch, Web Workers, Storage, IntersectionObserver |
| Node Essentials | `references/node-essentials.md` | fs/promises, streams, EventEmitter, worker threads |

## Code Examples

### Branded Types
```typescript
// Branded type for domain modeling
type Brand<T, B extends string> = T & { readonly __brand: B };
type UserId  = Brand<string, "UserId">;
type OrderId = Brand<number, "OrderId">;

const toUserId  = (id: string): UserId  => id as UserId;
const toOrderId = (id: number): OrderId => id as OrderId;

// Usage — prevents accidental id mix-ups at compile time
function getOrder(userId: UserId, orderId: OrderId) { /* ... */ }
```

### Discriminated Unions & Type Guards
```typescript
type LoadingState = { status: "loading" };
type SuccessState = { status: "success"; data: string[] };
type ErrorState   = { status: "error";   error: Error };
type RequestState = LoadingState | SuccessState | ErrorState;

// Type predicate guard
function isSuccess(state: RequestState): state is SuccessState {
  return state.status === "success";
}

// Exhaustive switch with discriminated union
function renderState(state: RequestState): string {
  switch (state.status) {
    case "loading": return "Loading…";
    case "success": return state.data.join(", ");
    case "error":   return state.error.message;
    default: {
      const _exhaustive: never = state;
      throw new Error(`Unhandled state: ${_exhaustive}`);
    }
  }
}
```

### Custom Utility Types
```typescript
// Deep readonly — immutable nested objects
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

// Require exactly one of a set of keys
type RequireExactlyOne<T, Keys extends keyof T = keyof T> =
  Pick<T, Exclude<keyof T, Keys>> &
  { [K in Keys]-?: Required<Pick<T, K>> & Partial<Record<Exclude<Keys, K>, never>> }[Keys];
```

### Recommended tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "incremental": true,
    "skipLibCheck": false
  }
}
```

## Naming Conventions

| Kind | Convention | Example |
|------|------------|---------|
| Interface | `I` prefix + PascalCase, always, including file-local ones | `IUser`, `IApiService` |
| Type alias | PascalCase, no prefix — the missing `I` is what tells it apart from an interface | `UserId`, `RequestState` |
| Constant (non-object) | `UPPER_SNAKE_CASE` | `MAX_RETRIES`, `API_URL` |
| Constant (object) | camelCase; PascalCase when an `as const` object replaces an enum | `retryPolicy`, `UserRole` |

```typescript
export interface IUser { id: UserId; role: UserRole }   // interface: I prefix
export const MAX_RETRIES = 3;   // non-object constant: UPPER_SNAKE_CASE
export const UserRole = { Admin: "admin", Guest: "guest" } as const;   // enum-like object: PascalCase
export type UserRole = typeof UserRole[keyof typeof UserRole];   // type: no prefix

interface User { ... }   // wrong — unprefixed interface
```

## Imports

Prefer `import type` for anything used only as a type. Keep it in its own statement, never inline `type` modifiers mixed with value imports.

```typescript
import type { IUser } from "./interfaces";
import { UserRole } from "./constants";
```

Exception: a class used as a runtime value (Angular DI token, decorator metadata) needs a regular import.

Always import from the real file, never through an `index` barrel. External packages use their published entry point.

```typescript
import type { IUser } from "../user/interfaces";   // right: the file that declares it
import type { IUser } from "../user";              // wrong: index barrel
```

## File Layout

Never declare types, interfaces or constants in a class file. Put them in a dedicated file in the same folder as the class:

| Declares | File |
|----------|------|
| Interfaces | `interfaces.ts` |
| Types | `types.ts` |
| Constants | `constants.ts` |

If the folder already has such a file, add to it instead of creating another. A file with the same purpose but another name counts (`consts.ts`).

## Formatting

The repository's lint and formatter config wins (ESLint, Prettier, `.editorconfig`). Never restyle code against it.

## Review-Proof Defaults

Write code so the code-reviewer finds nothing to flag.

**Type safety**
- `unknown` over `any`; narrow with `typeof`, `instanceof` or discriminated unions instead of casting
- No `!` non-null assertion, `@ts-ignore` or `eslint-disable` without a one-line justification (prefer `@ts-expect-error` over `@ts-ignore`)
- `interface` for extendable object shapes, `type` for unions and aliases
- `null` = intentional absence, `undefined` = not set; pick one per field and compare with `===`, never `== null` by accident

**Modern syntax**
- `const` by default, `let` only when reassigned, never `var`; `===` always
- `?.` and `??` over manual null guards; `structuredClone()` over hand-rolled deep copy
- Named exports over default exports
- No `console.log` or `debugger` in production code

**Async**
- Every promise is `await`-ed or has `.catch()`; no floating promises
- No `async` callbacks inside `forEach`; use `for...of` or `Promise.all()`
- `Promise.allSettled()` when one failure must not cancel siblings
- Independent awaits run in parallel with `Promise.all()`, not sequentially in a loop

**Errors**
- Type caught errors as `unknown` and narrow before use; never an empty `catch`
- Rethrow with the original as `cause` (`new Error(msg, { cause: e })`); domain errors are `Error` subclasses, never strings or object literals

**Resources and performance**
- Close or destroy streams, DB clients and pools on every path, including errors; clear `setInterval` / `setTimeout` and remove listeners on teardown
- Chained `find` / `filter` / `map` over one array become a single pass; cache DOM queries outside loops

**Security**
- No `eval()` or `new Function()` with dynamic input; no hardcoded keys or tokens
- No `innerHTML`, `outerHTML` or `document.write()` with user data (use `textContent` or a sanitizer); no `dangerouslySetInnerHTML` without a sanitizer
- Verify the JWT signature before trusting a decoded token; cookies get `httpOnly` and `secure`

## Constraints

### MUST DO
- Name every interface with the `I` prefix; type aliases stay unprefixed; non-object constants use `UPPER_SNAKE_CASE`, object constants use camelCase
- Use `import type` for type-only imports, always from the real file, never an `index` barrel
- Keep types, interfaces and constants out of class files; reuse the folder's existing `interfaces.ts` / `types.ts` / `constants.ts`
- Enable strict mode with all compiler flags
- Use type-first API design
- Implement branded types for domain modeling
- Use `satisfies` operator for type validation
- Create discriminated unions for state machines
- Use `Annotated` pattern with type predicates
- Generate declaration files for libraries
- Optimize for type inference

### MUST NOT DO
- Use explicit `any` without justification
- Skip type coverage for public APIs
- Mix type-only and value imports
- Disable strict null checks
- Use `as` assertions without necessity
- Ignore compiler performance warnings
- Skip declaration file generation
- Use enums (prefer const objects with `as const`)

## Output Templates

When implementing TypeScript features, provide:
1. Type definitions (interfaces, types, generics)
2. Implementation with type guards
3. tsconfig configuration if needed
4. Brief explanation of type design decisions

## Knowledge Reference

TypeScript 5.0+, generics, conditional types, mapped types, template literal types, discriminated unions, type guards, branded types, tRPC, project references, incremental compilation, declaration files, const assertions, satisfies operator

