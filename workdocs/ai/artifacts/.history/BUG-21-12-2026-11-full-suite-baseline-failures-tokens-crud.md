---
author: claude-code/DeepSeek-V4.1-Flash-2[1m]
session: 370615de-97e4-4c9d-bf8b-3ce449884697
date: 2026-12-21
---

# BUG-21-12-2026-11: Full-suite baseline failures in tokens, crud-field and terminal bundle isolation

## Found while

Reproducing the four pre-existing failures of the full suite (`npm run test:fast`) on branch
`DECAF-26_control-size-tokens` at commit `4f8593907537469f31f1f214b3772640ee31c51a`
(2026-12-21). Governance rule: baseline test failures are owned and fixed, not carried.

## Symptom and evidence

All four reproduce both in the full suite and when their spec file runs alone (no order or
subset dependence):

1. `src/lib/tokens.spec.ts:560` — `control size tokens > C14: replaces fixed font-size text
   declarations with the derived text scale` fails at `src/lib/tokens.spec.ts:587`:
   `expected [ 'src/lib/components/filter/filter.component.scss: font-size: 1.25rem' ] to deeply
   equal [ ..., 'src/assets/theme/utils/math-keyboard.scss: font-size: 1.5rem' ]`.
   Root cause: commit `020f6e09` added `src/assets/theme/utils/math-keyboard.scss` after the
   `control-size-tokens` spec with a fixed `font-size: 1.5rem` on `.dcf-math-keyboard-close`,
   violating C14 ("no fixed font-size text declaration under `src/lib`, `src/terminal` or
   `src/assets/theme` except the `ion-icon` glyph size").

2. `tests/package/bundle-isolation.spec.ts` — `packed bundle isolation (Phase 2) > ./terminal FESM
   imports only its own feature peers plus root/core` fails at
   `tests/package/bundle-isolation.spec.ts:258`: `expected [ '@xterm/addon-fit', '@xterm/xterm' ]
   to deeply equal []`.
   Root cause: the terminal emulator (added in `eca5c181b`, `ee65dcd69`) lazily imports the
   optional peers `@xterm/xterm` and `@xterm/addon-fit` via `import()`; the FESM scanner records
   dynamic imports, but `FEATURE_SPECIFIERS['./terminal']` in the bundle-isolation spec stayed
   empty and `OPTIONAL_PEER_PACKAGES` did not list the xterm peers.

3. `tests/package/bundle-isolation.spec.ts` — `packed bundle isolation (Phase 2) > ./terminal FESM
   imports only its explicitly allowed cross-feature entry points` fails at
   `tests/package/bundle-isolation.spec.ts:269`: `expected [] to deeply equal [
   '@decaf-ts/for-angular/agent' ]`.
   Root cause: commit `b0e8fe14` moved `AgentTranslateFallbackPipe` into the primary library and
   changed the terminal components from `@decaf-ts/for-angular/agent` to
   `@decaf-ts/for-angular`; the spec's `CROSS_ENTRY_SPECIFIERS['./terminal']` still named the old
   agent cross-entry import.

4. `src/lib/components/crud-field/crud-field.component.spec.ts:294` — `DcfCrudFieldComponent >
   forwards the mode input to the dispatched radio field` fails at
   `src/lib/components/crud-field/crud-field.component.spec.ts:311` with `expected undefined to
   be truthy`.
   Root cause: commit `d551c44a` replaced the switcher track's fixed `h-6 w-11` classes with the
   `--dcf-control-height` tokens; the crud-field spec still searched the radio switcher track by
   the removed `w-11` class.

## Reproduction

```
npm run test:fast -- --include='lib/tokens.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts' --include='../tests/package/bundle-isolation.spec.ts'
```

`tests/package/bundle-isolation.spec.ts` needs `dist/lib` present (built at `4f859390`).

## Suggested fix

- `src/assets/theme/utils/math-keyboard.scss`: use the derived scale (`font-size: var(--text-xl)`).
- `tests/package/bundle-isolation.spec.ts`: declare `'./terminal': ['@xterm/addon-fit',
  '@xterm/xterm']` in `FEATURE_SPECIFIERS`, `'./terminal': []` in `CROSS_ENTRY_SPECIFIERS`, and
  add both xterm packages to `OPTIONAL_PEER_PACKAGES`.
- `src/lib/components/crud-field/crud-field.component.spec.ts`: look up the switcher track by the
  token class `h-(--dcf-control-height)` instead of the removed `w-11`.

## Related finding (reported, not fixed here)

A consumer that does not install `@xterm/xterm` and `@xterm/addon-fit` cannot bundle the
`@decaf-ts/for-angular/terminal` entry: the FESM carries bare `import('@xterm/xterm')` /
`import('@xterm/addon-fit')` specifiers and esbuild fails resolution unless those packages are
installed or externalized (`evidence/xterm-consumer-check.txt` in the task folder). Same pattern
as the optional `mathlive` / `@bwip-js/browser` dynamic imports.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.**
