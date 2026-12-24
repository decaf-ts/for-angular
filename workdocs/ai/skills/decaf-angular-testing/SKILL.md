---
name: decaf-angular-testing
description: Project rules for unit tests (*.spec.ts) and the end-of-task validation chain. Use when the user says "criar teste", "escrever spec", "testar o componente", "atualizar o teste", "rodar os testes", "validar a tarefa", "quality gate", or when any file under src/lib is created, edited or migrated. Do NOT use for Storybook stories (use decaf-angular-storybook), e2e/Playwright browser tests, or component structure (use decaf-angular-component).
---
# decaf-angular-testing

## Required global skills — invoke before any edit

| Skill | Why |
| --- | --- |
| `angular` | TestBed, signals, zoneless/OnPush behaviour, >85% coverage target |
| `typescript` | Typed fixtures, `I`-prefixed interfaces, `import type`, naming |
| `vitest` | Vitest patterns, mocks, timers and config (`references/angular.md`). Repo commands win: never `vitest run` for Angular specs |

**This skill lists only repo-specific rules and where they override global ones.** Migrating a file: follow Migrate mode of `decaf-angular-component` too.

## Commands — never improvise

| Need | Command |
| --- | --- |
| Whole suite | `npm run test:fast` (library and `tests/**`; same suite as `npm test` / `test:all`, with one worker per 5 GB of free memory, at most 8) and `npm run test:app` (`src/app/**`). Never plain `npm run test:all` (owner rule 2026-12-12) |
| App specs | `npm run test:app -- --include='<glob>'`: `test:all` excludes `src/app/**` |
| Subset | ONE call with every affected spec: `npm run test:fast -- --include='<spec glob relative to src>' --include='<another glob>'` (the runner forwards the arguments to `ng test for-angular-app --watch=false`) or `--filter "<regex>"` (no `-t` here). Never one call per spec: each call boots the test builder again (~1.5 min). A spec under `tests/**` needs the `../tests/` prefix (`--include='../tests/gantt/**/*.spec.ts'`): without it the run silently skips the file, so check the file and test counts. Glob must match spec files only (`**/camera.component.spec.ts`): glob also matching `.md`/`.html` makes builder bundle them and fail (L-101) |
| Type-check specs | `npx tsc -p tsconfig.spec.json --noEmit` (ESLint and app build both skip `*.spec.ts`) |

Never run `npx vitest` directly for Angular specs: bypassing the `@angular/build:unit-test` target skips the Angular Linker, so partially-compiled packages such as Ionic fail with "needs JIT compiler". Read that error as a bypassed builder, not a broken dependency; `npx ng test for-angular-app` stays the only supported way to run Angular specs (`npm run test:tools` and `npm run test:patch-env` are standalone non-Angular Vitest runs). Specs run on shared workers (`isolate: false`); `echarts` is mocked globally in `src/test-setup.ts` and spied per test.

Never build before testing: the test run already compiles what the specs import (owner rule 2026-12-12). During DELEGATED edits run only the scoped specs of what changed, all in ONE call (`npm run test:fast -- --include='**/<name>.spec.ts' --include='**/<other>.spec.ts'`). The full suite (~6 min, ~440 spec files) and `storybook:build` run only at the END of the task, one heavy job at a time — a parallel full suite plus builds got the terminal OOM-killed (2026-12-09).

## Mandatory end-of-task validation

```bash
npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit --sourceMap && npx ng lint for-angular && npx ng test for-angular-app --no-watch && npm run docs
```

Under TS 6.0.3 parity tsconfig (inlineSources, no sourceMap), lib type-check gate requires explicit `--sourceMap` flag (TS5051 otherwise).

Zero errors, zero warnings. Run one full `ng test for-angular-app --no-watch` with no `--include`/`--filter` before declaring test work done: filtered pass proves isolation only, and singletons (`Adapter.current`, injector captured by `provideDecafDbAdapter`) leak between spec files. When change touches a spec or any async component behaviour, or whenever a spec passes in one run and fails in another, run full suite 3 times in a row. Reproduce order-dependent failure with whole suite: passing subset run proves nothing about it (BUG-24-11-2026-04). `npm run docs` runs `npx jsdoc ... -t ./node_modules/better-docs` (package.json). `better-docs` is declared in `devDependencies` as of 2026-10-04. If template cannot be resolved, inspect current installation, do not assume it absent from manifest. Script deletes/recreates `docs/` before generating site. Report failures as failures; do not install dependencies or silently substitute a typecheck for the documentation generator.

## Rules

| Rule | Note |
| --- | --- |
| Spec sits beside file: `foo.service.ts` -> `foo.service.spec.ts`. Changing a file updates its spec in same change. | Stories live in `src/stories/`, specs never do |
| File is not exported from its barrel until it has a spec. | Exporting is a stability promise |
| Cover happy paths, boundaries and error branches, for a new file and a changed one (update or add cases in same commit). | Creation and edition |
| Migration: upstream has a spec -> port and adapt it to Angular 21 / signals / local APIs; upstream has none -> write one from scratch. | Same rule as Migrate mode of `decaf-angular-component` |
| Never author a new `*.spec.ts` for a model under `src/app/models/**` unless user asks. Existing model specs are maintained. | Their absence is deliberate |
| Do not use `toBeDefined` on a class field: a signal input becomes a plain property and still passes. Assert `isSignal(x)` or `componentRef.setInput(...)` and check the DOM. Sweep sibling specs for same pattern. | Tautological assertion |
| Reset module-level state explicitly in `beforeEach`; never rely on declaration order. | `TestBed` reset does not reset module state |
| Seed repository-backed fixtures in `beforeEach` after `TestBed.createComponent()` (guard with a seeded flag), never in `beforeAll` before a component exists. | Injector singleton can still point at previous suite's destroyed injector |
| Never resolve a repository before the component of THIS suite exists. | Passes alone, fails only in full run |
| Guard model-signal writes after `await` with a destroyed flag, or NG0953 warnings appear. | Test seeing NG0953 reports a real lifecycle bug |
| Destroy engine-created host components (`NgxRenderingEngine.destroyHostComponent`) and detached render sessions (`session.destroy()`) in `finally` or `afterEach`. | `attachHost` falls back to `document.body` when `ngx-decaf-shell` and `ion-app` are absent; leaking hosts attached to `ApplicationRef` break later specs (L-244) |
| Wait on asserted condition with `vi.waitFor(...)` (calling `detectChanges()` inside as needed), never fixed `setTimeout` sleeps. | Fixed sleeps flake under load and slow the suite |
| Prove behaviour, not wiring: set an input, trigger the event, assert the rendered result or emitted `*Event`. | Outputs are suffixed `Event` |
| Test theme reaction: toggle `NgxMediaService` and assert the dark class or scheme-dependent output. | Every component reacts to it |
| Ticket moves to `.history/` only after its own verification command passes and its output is pasted in the ticket. | Closing without proof is a protocol deviation |
| Never `querySelector('#' + id)` with a generated id: the uid is digits, `#9...` is an invalid selector, so the spec passes or fails by luck. Use `[id="..."]` or `getElementById`. | Random ids |
| Class-contract specs do not prove layout (messages rendered beside the control passed them). A layout claim needs element geometry read in the browser, or a screenshot. | jsdom has no layout |
| Proof screenshots: one per claim of the task, named after what it proves, listed next to the claim in the report, and opened to confirm. Not generic light/dark shots. | Owner rule 2026-12-12 |
| Theme contract (Decisions): assert every `theme.ts` slot through the DOM with an `expectSlotRendered(classes)` helper — scan `fixture.nativeElement.querySelectorAll('*')` for ONE element whose `classList` contains EVERY token, then assert each token; put slot string in assertion message. Gated slots need their input set first (e.g. label slots gated by `@if (label())`). Also override each slot through `fixture.componentRef.setInput('theme', {...})`: the override renders, siblings of a one-level map override keep their defaults, and `undefined` restores the defaults. | Theme slot without a DOM assertion is not covered |
| Ionic Angular bindings set PROPERTIES, not attributes — `[lines]`, `[value]` etc. make `getAttribute('lines')` return null. Assert rendered classes instead (the list-item's `dcf-lines-*`), or read the property: `(el.querySelector('ion-content') as HTMLElement & { fullscreen?: boolean }).fullscreen` (`page.component.spec.ts`). | Attribute reads on Ionic components lie |
| **Camera specs fake the media stack**: jsdom never decodes a stream, so define `navigator.mediaDevices` (`getUserMedia`, `enumerateDevices`) and stub `HTMLMediaElement.prototype` `readyState` / `play` and `HTMLVideoElement.prototype` `videoWidth` / `videoHeight` with `Object.defineProperty(..., { configurable: true })`; save the original descriptors and restore them in `afterEach` (`src/camera/camera/camera.component.spec.ts`). | A real stream never reaches `ready` in jsdom |
| **Optional third-party packages are stubbed, not installed in the spec path**: `vi.mock('@zxing/ngx-scanner', async () => await import('./testing/zxing-scanner.stub'))` (`src/scanner/scanner/scanner.component.spec.ts`), so the spec does not need `@zxing/browser`. Real decoding, cameras and torch are verified on a device. | The entry's package is a dev dependency only |
| **`SessionRamAdapter.storage` is static state**: a spec that assigns it resets it with `SessionRamAdapter.storage = undefined` in `finally` (back to `localStorage`), as `SessionRamAdapter.spec.ts` does. | Leaks into every later spec on the worker |
| Synthetic `dispatchEvent` does NOT activate CSS `:hover` — hover styles need a real pointer (browser tooling) or are asserted through the class bindings that produce them, never through computed style after a synthetic event. | Mouse state is not event state |
| When class strings may carry double/trailing spaces (concatenated bindings), split tokens with `.filter(Boolean)` before `classList.contains` — an empty token throws. | Concatenated class strings keep separator spaces |
| **A11y contract proofs are born with the component** (saaskit-lib-remediation, 2026-10-04): name/state assertions against the RENDERED DOM — icon-only control has a name; `aria-expanded`/`aria-selected`/`aria-current` flip with the state; error state renders `role="alert"` + the field's `errorDomId()` plus the control's `aria-invalid`/`aria-describedby`, and all of it disappears when the error clears; no element carries both `tabindex="0"` and `aria-hidden="true"`; listbox keyboard model (arrows wrap, Home/End, Escape refocuses, Enter selects exactly once — spy the selection handler). | A component without its a11y proofs is not done; see the Accessibility contract table in `decaf-angular-component` |
| **Every UI change proves WCAG 2.2 AA, no serious/critical axe finding**: run axe on the rendered host (`expectNoAxeViolations` in `src/terminal/components/terminal-emulator/terminal-emulator.component.spec.ts` is the analog) in light and dark; repeated-row components also assert row-specific names, focus target after add/remove and the live-region text. | Rules without a gate regress |
| **Never exclude an axe rule, never weaken an assertion and never skip a spec to make an a11y check pass**: fix the product by the component contract (`decaf-angular-component`), not the test. | A silenced gate hides the defect |
| **No dangling associations**: scan the rendered DOM — every `for`/`aria-describedby`/`aria-labelledby` target id must exist (collect ids into a Set, assert each reference resolves); static ids on repeatable elements asserted absent. | Duplicate/orphan ids break label association silently |
| **Contrast proofs compute, never eyeball**: WCAG relative luminance over the palette hexes (`src/lib/tokens.spec.ts` is the reference) plus an enumeration asserting the templates carry the approved pairing. | Contrast regressions must fail the suite |
| **Prettier can break whitespace-sensitive assertions**: a template reformat turns one-line markup into multi-line and exact-`textContent` specs fail (label required-mark `*`, 2026-10-04). Run the formatter BEFORE the test gate, or guard the markup with a prettier-ignore comment. | Format-then-test ordering |
| **Decorator→engine contracts are proven empirically through `getDecorators`**: render the decorated fixture with `NgxRenderingEngine.instance().getDecorators(model, {})` and assert the definition (tag, props, children placement) BEFORE mounting — this is the ground truth for what the component will receive (`layout.decorator.spec.ts` pattern). | Never assume what a decorator "should" emit |
| **Child models consumed through `@uichild` need class-level ui metadata**: `toFieldDefinition` throws `No ui definitions set for model X` when the class carries NO ui decorator at all (any of `@uimodel`, `@uilayout`, `@uilistmodel`, `@uisteppedmodel` is enough). The empty-tag `@uimodel('', {})` is the established fixture shape for a child. | Fixture trap for nested layouts |
| **Engine/decorator learning specs live in `src/lib/engine/contract/`** and characterize observed behavior (`DIVERGENCE vs upstream` / `QUIRK` in the test name when they pin something that differs from upstream or is surprising; `it.todo` for the missing parity). Re-run them with `npx ng test for-angular-app --watch=false --include='**/engine/contract/*.spec.ts'` after any engine change; the table of what they prove is `decaf-angular-renderer/references/decorators-engine-contract.md`. | Contract specs are the memory of the engine |
| **In page/route specs query dynamic components by CSS** (`By.css('ngx-decaf-list')`), never `By.directive(DcfListComponent)`: when a host still lists the component in `providers` (the legacy eager route/page form), `By.directive` matches the provider token and returns the PAGE element, not the component. | Misleading `componentInstance` |
| **A fieldset opens asynchronously**: its `ngOnInit` awaits translations before `activatePage()` builds the child list synchronously and assigns it ONCE (the old 10 ms timer and second render are gone, BUG-13-10-2026-01). Wait on the rendered condition with `vi.waitFor(...)` (calling `detectChanges()` inside as needed) instead of fixed sleeps, and give the `@uichild` `required: true` so it opens without interaction. | Flaky "nothing rendered" otherwise |
| **Read values from a probe with a thrown error**: the Angular unit-test runner swallows `console.log`; `throw new Error('OUT ' + JSON.stringify(x))` in a temporary spec, grep the run for `OUT`, delete the probe. Strip functions with a `JSON.stringify` replacer. | Debugging technique (L-177) |
| **Handlers and events are resolved by the engine, not by the component**: a spec that creates a component directly (`TestBed.createComponent`) and calls `setInput('handlers', { x: Class })` gets the CLASS back, not the method; pass the resolved function (`Class.prototype.handle`) or render the model through the renderer. The parser contract (class member named like the key, else `handle`; original function kept for inline arrows) is proven in `src/lib/engine/uidecorators/DecafComponent.spec.ts` and `src/lib/engine/contract/render-hook-contract.spec.ts`. | Direct component specs bypass `NgxRenderingEngine.bindRegistries` |
| **Focus-indicator specs pin ONE indicator per control kind** (TICKET-10-12-2026-01/-02): text-like field specs assert the indicator classes (`focus:outline-hidden`, strong border `focus:border-primary-500` / `dark:focus:border-primary-300`, `focus:ring-3`) and keep a tripwire asserting NO second indicator (no other outline utility on the field); button/checkbox/radio specs keep their outline expectation (the outline is those controls' only indicator). Pattern: `form-field.directive.spec.ts`. | Focus regressions must fail the suite |
| **The ESLint a11y rule `label-has-associated-control` reaches option labels rendered in component templates** (e.g. the radio options group) — keep the `id`/`for` pairs on those labels when editing the template or the rule fails lint. | Template-level lint, not a TS rule |

## Route contract specs and gates

- Prove route config with `RouterTestingHarness` against same route table (`views-route-contract.spec.ts`, `route-data-precedence-contract.spec.ts` in `src/lib/engine/contract/`): list shorthand overrides tag/props, `crud.model` reaches the renderer, route `handlers` win per key, a no-operation model resolves CREATE.
- Compare routes structurally (tags + console errors) as the regression net; random Faker list text varies per load, never compare text.
- Use `npm run probe:routes` and `npm run probe:compare` on runs from same tree state; start the server with `setsid`, stop its process group with `kill -TERM -<pgid>`; compare structure only, never text.
- `@hideOn` on a fixture property needs a `@uielement` on the same property.
- Gates before closing: the specs (`npm run test:fast`, scoped or whole) and `npm run storybook:build` (to a temp dir). `npm run build:lib` only when the change is one that only the packaging catches (a new export in a barrel or `public-apis.ts`, a secondary entry point, `ng-package.json`), once, at the end: an internal component or directive change needs no library build, and work outside `src/lib` never builds the library (owner rule 2026-12-12); a delegate that cannot run `ng serve` can still run both.
- `npm run prepare-release` (and `prepare-pr`) chains `lint-fix`, `build:prod` (lint, `build:lib`, `build:app:prod`), `npm test` and `docs`; `npm run release` runs `bin/tag-release.sh`, which publishes `dist/lib`. `build:prod` regenerates `src/assets/icons-sprites.svg` through `build:icons`: review that diff before committing.

## Pre-commit documentation gate

Before any commit, inspect `git diff` for documentation changes and new undocumented code. If JSDoc is missing or out of date, update it or invoke `/dmc-document`, then run the full chain above with no errors.

## Done means

Chain above passes, at least one full-suite run included — three when a spec or async behaviour changed — and the story for a UI component is updated in same change (see `decaf-angular-storybook`).
