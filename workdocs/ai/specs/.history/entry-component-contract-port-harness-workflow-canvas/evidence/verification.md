# Verification — entry component contract port, harness-ui slice (workflow canvas)

Reviewer run 2026-12-16. HEAD under review: `bf32c33b` (S1 `dd687fad`, S2 `bf32c33b`,
base `96a264b8`). Branch `newForAngularMigrations`. Read-only on code; no screenshot produced,
stored or indexed (`POLICY.md`, 2026-12-16).

## Gate reruns at the reviewed HEAD

| Gate | Command | Output |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | `Test Files 3 passed (3)` / `Tests 41 passed (41)` (6.40 s) |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)` (20.53 s) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract state | `node .../check-harness-workflow-canvas-contract.mjs` | `row 81 assigned to this spec`, exit 0 |
| Contract gate | `node .../check-harness-workflow-canvas-contract.mjs --contract` | `row 81 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0 |

The pending/in-spec counts moved from the implementer record (`65/20`) because sibling rows were
assigned in the shared checkout after `bf32c33b`; row 81 is unchanged and the gate is green.

## Checks

| Check | Result |
| --- | --- |
| C1 six artifacts, flat files gone, folder export | pass |
| C2 `templateUrl`/`styleUrl`, no inline/host, `.scss` only `:host` | pass |
| C3 selector, no-output surface, 20 signals / 12 computeds / 24 methods / helpers / `clone` / `OnPush` | pass — class body is byte-identical to the base except the additive `IDecafComponent` surface |
| C4 theme slots and records walked through the DOM | **finding — `nodeGate` (1 of 82 scalar slots) is never walked** |
| C5 palette-only, dark pairs, `md:` grid, `animate-pulse`, disabled cursors | pass (gate off-palette scan + manual scan of the four own files) |
| C6 39 static + 10 dynamic testids, roles, aria, translation keys | pass (39 literals / 10 expressions counted in the template; key set identical to the base, all in `en`/`pt`) |
| C7 preserved behavior, 33 behavior tests | pass (identical class body; 35 canvas tests green) |
| C8 `@Dynamic`, `IDecafComponent`, dark toggle in `untracked` | pass |
| C9 README sections | pass |
| C10 importers use the folder paths, no flat canvas import | pass; wording note below |
| C11 moved spec helpers/sources/testids + 2 new tests | pass |
| C12 app page spec testids, no `.harness-workflow__*`, inspector lines untouched | pass |
| C13 palette outside this slice, rows 80/82 outside | pass in substance; stale wording note below |
| C14 15 story exports, closing `Dark mode`, plays re-pointed, story spec unchanged | pass |
| C15 entry README additive line | pass |
| C16 evidence index records every gate | pass (reruns match, modulo the sibling-driven roadmap counts) |
| C17 roadmap/inventory row 81, gates exit 0 in both modes | pass |
| C18 scoped lib run | pass |
| C19 app run | pass |
| C20 lint + both typechecks | pass |

## Blocking finding

**C4 — `nodeGate` is not walked through the DOM.** AC4/C4 require the spec to walk every scalar
slot and every record entry from the theme constant. Command:
`grep -c "nodeGate" src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts`
prints `0`; the template renders it once (`theme.nodeGate`, held node). Fix: assert
`harnessWorkflowCanvasTheme.nodeGate` in the live-run phase of "renders every theme slot and keyed
record entry through the DOM" (the held human node renders it).

## Code-reviewer (skill process)

One finding, the C4 gap above (type `test`, medium). No security, async, resource or exception
regressions in the port: the class body is unchanged, `setInterval`/stream teardown kept,
`takeUntilDestroyed` kept, the documented error-swallowing paths are base behavior, no `any`,
no floating promise, no `console.log`. The two `eslint-disable` comments are the pre-existing
decorator/class-suffix exemptions.

## Live scenario (Storybook on 6006, reused; prose only)

Default story: 5 node cards, mix badge `Mixed 4 / 1 / 5` (`data-mix="mixed"`), 9 palette entries,
stage region `overflow: auto`, `max-height: 480px`, `scrollbar-gutter: stable`, `role="region"`,
`tabindex="0"`, title `Workflows`. Clicking the `llm` node (`workflow-node-summarize-digest`) sets
`aria-pressed="true"`, shows the `workflow-node-selected` badge and loads the inspector (`llm`).
`Dark mode` story: `dcf-palette-dark` on `<html>` and on the canvas host, title computed white,
node card `bg-white/[0.03]`. No component console errors. The save/publish/validation/run/gate/
loading/error/empty states were not re-walked live in this review; they are covered by the
deterministic specs, the story entries and the implementer's recorded prose.

## Flagged decisions judged

- Gate api-import fix (`'../api/'` → `'../../api/'`): accepted; mirrors the palette gate
  (`from '../../api/types'`) and the planned check was unsatisfiable for a folder component.
- `li[data-testid^="workflow-node-"]` scope: accepted; the selected badge carries the same prefix,
  so the `li` scope keeps counts honest; documented in the README.
- Palette tone remap and selected/held as soft background + ring: accepted under palette-only;
  the tone bar survives selection. Owner review flag stands, as recorded.
- Port active tint loss: documented deviation; ports keep the base style.

## Notes (non-blocking)

1. `checks.md` C10/C13 wording is stale at this HEAD because sibling rows 78-80 landed first: the
   palette lives in `workflow/harness-block-palette/` (commit `7069deb2`) and rows 80/82 read
   `in spec <their own specs>`, not `pending`. This slice did not touch the palette or those rows;
   the contract gate verifies they are outside this spec and is green. Planner artifact.
2. Plan/checks say 62 `harness.workflow.*` keys; the template carries 60 full keys plus the badge
   prefix (63 concrete leaves). The base template has the identical 61 key expressions and none was
   lost or invented.
3. `REPORT.md` `## Tokens` was not edited (this review writes only under `evidence/`); reviewer
   token counts are in the verdict message.

## Fix round 1 (commit `54945357`)

BF1 closed. The spec adds `harnessWorkflowCanvasTheme.nodeGate` to the live-run slot list of
"renders every theme slot and keyed record entry through the DOM" (`pendingNodeId: 'human'`,
status `awaiting_human`), where the held human node renders the gate badge through the same
`entry.held` branch that already proves `nodeHeld`; `expectSlotRendered` fails unless an element
carries every slot token, so the assertion is a DOM proof, not a reference. The theme constant is
read, never a hardcoded string. `grep -c nodeGate <spec>` = 1; scripted walk = 82/82 scalar slots
and 34/34 record entries referenced from the spec; `theme.ts` unchanged.

Gates rerun at `54945357`: scoped lib `3 files / 41 tests` passed (7.77 s); contract state
`row 81 assigned to this spec` exit 0; contract `--contract` `contract green` exit 0; spec
typecheck `No errors found` exit 0. `REPORT.md` and `evidence/index.md` record the fix accurately.

## Verdict

`APPROVED` at `54945357` (BF1 closed; no blocking finding open).
