# Analysis — porting `@decaf-ts/for-angular` to `for-react`

Date: 2026-09-24. Status: analysis only, no code changed.

## Context

The goal is to structure this library so it can be ported to React. `for-react` already exists at
`/home/demerson/development/pdm/decaf/decaf-ts/for-react` (same root as the upstream `for-angular`).

## State of `for-react`

| Aspect     | Finding                                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Size       | About 53 files in `src/lib`, `Rgx` prefix: `RgxRenderingEngine`, `ComponentRegistry`, `RgxFormService`, `RgxMediaService`, converted directives |
| Components | 10 only: card, icon, searchbar, empty-state, layout, pagination, crud-form, crud-field, model-renderer, component-renderer                      |
| Stack      | React 19 on `react-scripts`; the engine extends `RenderingEngine` from `@decaf-ts/ui-decorators`, the same base the Angular engine uses         |
| Styling    | One plain `.css` per component with `dcf-*` classes (for example `dcf-card-bordered`); no Tailwind, no Ionic                                    |
| Types      | Declared inside the component file (for example `RgxCardType`); no separate theme or types file                                                 |
| Provenance | Ported from the old `for-angular`, before this repository's refactor. It is stale relative to `@decaf-ts/for-angular`, which is now the reference     |

## What ports almost for free

- Each component's `theme.ts`, if it is plain TypeScript. Tailwind classes, including `dark:`, are framework-agnostic.
- `src/lib/shared` types, interfaces and constants that do not depend on Angular.
- The Decaf metadata layer (`@decaf-ts/*`), already framework-agnostic.
- Storybook stories: args and variants act as the component contract.

## What must be rewritten (contract already clear)

- Component logic: `input()`, `output()`, `computed`, `effect` become props, callbacks and hooks.
- Templates: Angular control flow becomes JSX.
- DI services (`NgxMediaService`, router service) become context or hooks.
- Directives (`list.directive`, `repository.directive`) become hooks.
- `NgxRenderingEngine`: the heaviest piece, since the dynamic component registry depends on Angular.

## Mismatch with the current direction

- `for-react` styles through per-component CSS; this repository moves class maps into `theme.ts` (Tailwind 4). Theme files only help React if it also adopts Tailwind 4 and the same tokens (`src/theme/variables.scss`, `src/tailwind.css`).
- No Ionic in `for-react`. Ionic has a React flavour, but events and Shadow DOM behave differently.

## Recommendations

1. Purity rule: a `theme.ts` never imports `@angular/*`, Ionic, or a `shared` module that depends on them. Enforce with a lint rule. `button/theme.ts` already complies (imports only `type` from `shared/types`).
2. Do not extract a shared package yet. Wait for the first React component built from the new theme and see what actually repeats (avoid speculative abstraction).
3. Per-component contract: spec and story already describe inputs, outputs and variants; keep them complete because they are the porting input, like `porting-rules.md` is for the upstream.
4. Re-port `for-react` from this repository, not from the old `for-angular`; reuse the engine skeleton already built on `ui-decorators`.

## Open decision (owner: user)

Should `theme.ts` be shared between both repositories (synced copy or package), or be only a model to rewrite in React? This decides whether the purity rule and the token alignment are worth doing now.

## Risks

- A `theme.ts` coupled to Ionic or Angular types loses the portability gain.
- Ionic React differs in events and Shadow DOM handling.
