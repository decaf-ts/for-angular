# Verification — terminal surface and slot outlet contract port

Reviewer run 2026-12-17. Worktree `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/wave5`,
branch `spec/wave5`, base `abba34bc`, head `fab34ea1` (lane commits `60c0085b` S1, `fab34ea1` S2).
Read-only on code: this file is the only artifact written.

## Lane boundary

- Only `60c0085b` and `fab34ea1` touch lane paths (`git log --oneline abba34bc..HEAD -- src/terminal src/slots src/stories/terminal src/stories/slots`).
- `terminal-approval/**`, `terminal-question/**`, `src/terminal/index.ts`, `src/slots/README.md`
  and every sibling entry are unchanged (`git diff abba34bc..HEAD -- ...` prints nothing).
- The delivery does not edit `roadmap.md` or `evidence/inventory.tsv`; the working-tree edits of
  both are orchestrator state, and rows 100/129 read `in spec entry-component-contract-port-terminal-surface-slot-outlet`.
- The old flat `src/slots/slot-outlet.component.ts` is deleted in `fab34ea1` and the class lives at
  `src/slots/slot-outlet/slot-outlet.component.ts`; `src/slots/public-api.ts` points at the new path
  with the same export name.

## Gates rerun at the reviewed head

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts' --include='**/terminal.stories.spec.ts' --include='**/slot-outlet.component.spec.ts' --include='**/slot-outlet.stories.spec.ts'` | `4 passed` files, `30 passed` tests, 3.38s (surface 14, outlet 10, story specs 3+3) | 0 |
| Lint | `rtk proxy npm run lint` (rtk not on PATH: `npm run lint`) | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` (spec types exit 0) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` (lib types exit 0) | 0 |
| Contract gate, default | `node workdocs/.../check-terminal-surface-slot-outlet-contract.mjs` | `rows 100,129 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `rows 100,129 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` (Vite built in 24.09s) | 0 |
| Lib CSS parity | `npm run check:lib-css` | `ok src/assets/core.css`, `ok src/assets/tailwind.consumer.css`, `ok src/assets/tailwind.theme.css`, `All committed generated CSS matches its sources.` | 0 |

## Checks (C1-C23)

All 23 checks pass at the head. Evidence per family:

- C1, C11: `terminal-surface.component.ts` renders through `templateUrl`/`styleUrl` (singular), no
  inline `template:`/`styles:`/`host`; the `.scss` is exactly `:host { display: block; min-width: 0; }`.
- C2, C4, C5: `theme.ts` has `ITerminalSurfaceTheme` + `terminalSurfaceTheme` (`as const satisfies`)
  with the 19 slots of the plan; all 19 hook classes ride inside the strings; `countValue`,
  `itemActive`, `itemKind`/`itemLabel` repeat their base members; the template binds
  `elementClass()` on the root and one `theme.*` slot per element; the rail item binds ONE
  `[class]` expression choosing `theme.itemActive`/`theme.item`; the three `data-terminal-surface*`
  attributes render, no `[class.*]` binding and no static id remain; the palette/geometry map
  matches AC 4 rule by rule against the removed 185-line stylesheet (720px block as
  `max-[720px]:*`, reduced motion as `motion-reduce:transition-none`); the contract gate's
  off-palette scan is green.
- C3, C6, C7: selector, four inputs, three outputs, five computeds and five methods unchanged (the
  surface diff adds only imports, `@Dynamic()`, `styleUrl`, the `IDecafComponent` members, `theme`,
  `elementClass` and the media effect); the four DECAF-895 tests survive byte-identical; the spec
  proves pending filter, active resolution, label fallbacks, `select`/`answer`/`cancel`, the
  disabled guard, all 19 slots through the DOM from the theme constant (item slots with pending
  rows, empty slots in the empty state), the `IDecafComponent` surface via `isSignal` plus DOM, and
  dark on/off by toggling the media signal.
- C8, C9: `Libraries/Terminal/Surface` keeps title and exports, builds meta through `getStoryMeta`,
  wires `select`/`answer`/`cancel` with `fn()`, adds `Default` with a rail-select play, moves
  `DarkMode` onto `enterDarkMode()` + `darkModeTemplate`; the story spec asserts meta, component,
  every story and args; the README carries the five sections and the scoped include;
  `src/terminal/index.ts` unchanged.
- C12-C17: the outlet move is real, the folder carries theme/html/scss/README/spec, the class
  implements `IDecafComponent` with `classes`, signal inputs `name`/`theme`/`scope`, the
  `effect` replacing `ngOnChanges` (re-subscribe on `name`, render on `theme`/`scope`), kept
  `OnPush`, `@Dynamic()`, dark effect inside `untracked`; the `.html` is exactly the fallback
  `<div>` and the `.scss` exactly the host block plus the `[hidden]` guard.
- C18-C20: the outlet spec uses the real `SlotRegistry` and proves fallback visibility, entry
  mount, per-input data forwarding, scope/theme stamping and overrides, ledger-mutation render,
  re-subscription, teardown, root slot and dark on/off; the story keeps title/exports and closes
  with `enterDarkMode()`; README and the entry README are accurate.
- C21-C23: `evidence/index.md` records every gate with its real output (confirmed against this
  run); roadmap/inventory untouched by the delivery; the scoped run, lint, both typechecks,
  both contract modes, roadmap and `storybook:build` are green; the registry contracts, tokens and
  theme-isolation helpers are untouched.

## Flagged deviations

- `APPROVAL` story `id: 'i-3'` — accepted. Two pending rows both defaulting to `i-1` would make
  `@for (track interaction.id)` collide and break `QueueSelection`; the change is fixture-only.
- `ProjectedFallback` selects the unregistered name `chat.composer.empty` instead of a fresh
  registry through an `applicationConfig` decorator — accepted: same visible fallback, no value
  import of a Storybook decorator into a module the Vitest story spec imports.
- `itemKind`/`itemLabel` repeat only the rail item's TEXT baseline (`font-[inherit]` + palette) and
  replace their own typography — accepted: repeating the whole `item` slot would inject button
  padding/box layout inside the spans.
- Outlet class map exposed as `classes` because `theme` is the public input — as the planner
  decided; documented in the README gotchas.

## Code-reviewer (skill process) findings

No blocking finding. Notes only:

1. Visual check not performed: no Storybook dev server ran from this worktree (the one on port 6006
   serves another checkout; a second server was not started). `storybook:build` compiled both
   story files and the story specs assert the story contract.
2. The outlet `DarkMode` story renders `darkModeTemplate`'s `ngx-decaf-theme-toggle-button` without
   adding `DcfThemeToggleButtonComponent` to its story imports (the surface story does). The base
   story had the same omission, the build gate passes and the story spec does not render it, so
   this is a pre-existing story-runtime nuance, not introduced by this lane.
3. The theme re-expression drops the root `font-family: var(--dsw-font-family)` (the surface now
   inherits the app font) and turns the 0.5px CSS borders into 1px Tailwind `border`, as the
   palette-only/exact-utility contract of AC 4 requires. Behaviour-neutral choice, recorded.

## Verdict

APPROVED - no blocking findings.

## Tokens

- reviewer: not available (the harness exposes no token counts for this run)
