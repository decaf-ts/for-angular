# Verification — entry component contract port, harness-ui slice (block palette)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, head under review `fe8220c2`
(delivery commits `7069deb2` slice 1, `fe8220c2` slice 2, base `a8956549541a232f8402bd3d95e6397126c15509`).
Shared checkout: the untracked sibling canvas move (`src/harness-ui/workflow/harness-workflow-canvas/`)
appeared during the review; it is not part of this delivery and was not judged.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no screenshot produced, saved or indexed. The live scenario is recorded as prose.

## Gates rerun at this head

| Gate | Command | Output |
| --- | --- | --- |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs` | `check-harness-block-palette-contract: row 80 assigned to this spec`; exit 0 |
| Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract` | `check-harness-block-palette-contract: row 80 assigned to this spec, contract green`; exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 66 pending, 3 done, 19 in spec, 37 excluded`; exit 0 (implementer recorded 68 pending / 17 in spec; the difference is later sibling planner assignments in the shared roadmap) |
| Canvas gate (default) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs` | `check-harness-workflow-canvas-contract: row 81 assigned to this spec`; exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'` | `Test Files 3 passed (3)` / `Tests 13 passed (13)`; 4.52 s (component 7, story spec 2, `workflow/i18n.spec.ts` 4) |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 20.18 s |

The palette gates were rerun again after the sibling's untracked canvas move appeared in the tree:
both modes stayed green (the palette gate accepts the flat and the moved canvas states, and the
moved canvas imports `../harness-block-palette/harness-block-palette.component`).

## Checks

| Check | Result | Evidence |
| --- | --- | --- |
| C1 six artifacts, flat files gone, export from folder | pass | contract gate green; `public-api.ts:332` folder path; no flat `.ts`/`.spec.ts` |
| C2 `templateUrl`/`styleUrl`, no inline, `.scss` = `:host` only | pass | component source; `.scss` 4 lines, `display: block` + `min-width: 12rem` |
| C3 selector, one `add` output, `palette`, no extra inputs beyond the shared members, `OnPush`, JSDoc current, 3 behavior tests through the DOM | pass | source; spec tests 1-3 select testids/attributes and click `[data-block-kind]`; stale "sticky" JSDoc claim removed and re-documented as the canvas rule in the README |
| C4 `IHarnessBlockPaletteTheme` + `harnessBlockPaletteTheme`, 8 slots + 3-entry record, DOM walk from the constant | pass | `theme.ts`; spec test 5 walks every slot and record entry through `harnessRoot` |
| C5 no off-palette hex/`color-mix`/keywords/`--dcf-alias-*`, palette + `dark:` pairs, borders | pass | contract gate; live computed colours below |
| C6 a11y wiring, data attributes, 24 keys, both testids | pass | contract gate (24 keys in en/pt); live DOM |
| C7 order/labels/descriptions/class tags, `llm`-`human`-`branch` emission | pass | spec tests 1-2; live; canvas `Add block` play 5 → 6 nodes |
| C8 `IDecafComponent`, `@Dynamic()`, dark effect inside `untracked` | pass | source; spec test 7; live dark toggle |
| C9 every consumer re-pointed, no flat import / old classes, command palette untouched, canvas prompt names the folder path | pass | `public-api.ts`, canvas import, canvas story play, app page spec; grep finds `.harness-palette__*` only in `command-palette/`; prompt lines 103, 184, 211-212 name the folder |
| C10 moved spec imports/testing/theme/media, testids, added tests | pass | spec source |
| C11 canvas gate palette expectations + default exit 0 | pass | canvas gate exit 0; flagged relaxation below |
| C12 README sections | pass | component `README.md` (What it is, Consumer API, `BLOCK_PALETTE`, i18n, data-testid, Gotchas, Spec) |
| C13 story set unchanged, `Dark mode` closing, `add: fn()`, 2-test spec | pass | story and story spec not in either delivery commit; Storybook index order Default → Dark mode |
| C14 entry README additive line, parity statement true | pass | `src/harness-ui/README.md:29`; the flat canvas still keeps inline styles |
| C15 evidence index records the gates | pass | `evidence/index.md` implementation block matches the reruns (test counts identical) |
| C16 roadmap row 80 in both files, rows 81/82 outside, gates 0 in both modes | pass | `roadmap.md:114-116`, `inventory.tsv` rows 80-82; roadmap + contract gates exit 0 |
| C17 scoped lib + app runs | pass | 13/13 and 439/439 above |
| C18 lint + both typechecks | pass | above |

## Code-reviewer skill

Invoked `code-reviewer` (`SKILL.md`, `rules/universal.md`, `languages/typescript.md`) over the
delivery diff. No high or medium finding. The bundled `code_quality_checker.py` scores the folder
93.3/100; its 10 low "magic number" hits on `theme.ts` are Tailwind scale tokens inside class
strings (`primary-500`, `gray-200`) — a false positive per the skill's rule list. No security,
async, resource, exception, performance or decaf-paradigm finding: the component fetches and
persists nothing, imports the library through its public entry (no relative `src/lib` path), keeps
the single justified `eslint-disable` (class suffix) and its effect is created in the injection
context.

## Live scenario (prose, no screenshot)

Reused the running Storybook server on port 6006 (no server started or stopped). `Components/Harness/Block Palette`
`Default`: nine items in `BLOCK_PALETTE` order (`trigger`, `llm`, `agent`, `human`, `command`,
`branch`, `parallel`, `merge`, `notify`), each with the `+`, translated label, description and
class tag; root `data-testid="block-palette"`, `aria-label="Block palette"`, `ul role="list"`;
item testids `block-palette-item-<kind>` with `data-block-kind`/`data-block-class`; computed
left border 3 px primary (`rgb(91,46,204)`) on the two llm items, 3 px success
(`rgb(0,191,165)`) on the three deterministic items and 1 px neutral on the control items;
keyboard focus painted the 2 px primary outline at 2 px offset. Hover on the deterministic item
turns the left border primary (the flagged hover nuance, unchanged in intent). The workflow
canvas `Add block` play passed against the moved palette (6 nodes after the click, 9 palette
items). `Dark mode`: the story enters with `dcf-palette-dark` on both `documentElement` and the
component host, white title/text, translucent white item surface
(`oklab(0.999994 … / 0.03)`), gray-700 border and lighter primary-400 left border; the in-canvas
`ngx-decaf-theme-toggle-button` flipped the page back to light and the palette followed (host
class cleared, white surface, gray-900 text).

## Flagged decisions

- Canvas gate neighbour relaxation accepting rows 80 and 82: **acceptable**. The gate keeps the
  assertion that matters (a neighbour is never assigned to the canvas spec); row 82 is assigned to
  its own board-page spec in the shared roadmap, so the strict `pending` check could not stay green
  at this head. Keep the relaxation; the board-page slice owns row 82's state.
- Canvas implementer prompt corrected on disk only: **acceptable**. `.gitignore:300` ignores
  `workdocs/ai/**/IMPLEMENTER-PROMPT.md`; the on-disk file names the moved folder path, so the
  canvas deliverable cannot reintroduce the flat import. No force-add.
- Hover border nuance: **accepted as planned**; the live check shows the deterministic left border
  turning primary on hover (pseudo-class specificity over the static `border-l-*`), which matches
  the reported pre-change behaviour and is deliberately not asserted.

## Notes (non-blocking)

1. The `control` theme-slot DOM walk is non-discriminative on its own: the control entry's classes
   are a subset of the llm/deterministic strings, so it matches an llm item. Control rendering is
   still proven by the first test's `data-block-class` array assertion over all nine buttons and by
   the live check; the criterion is met, the walk alone would not catch a missing control binding.
2. The canvas gate file (`check-harness-workflow-canvas-contract.mjs`) is a sibling-spec artifact
   that was untracked in the shared tree; `7069deb2` adds it whole because it had to carry the
   palette-state edits. It is consistent with the palette delivery and green, but it lands under
   the palette commit rather than the canvas one.
3. `plan.md`, `checks.md`, `prompt-frontend.md` and `check-harness-block-palette-contract.mjs` are
   still untracked in git (the two delivery commits carry the code, READMEs, REPORT and evidence).
   The closing chore must add them, or the gate cited by the evidence will not exist in history.
4. The roadmap/inventory row 80 pair is still an uncommitted working-tree change, per the planner's
   note that the closing chore commits the shared pair.

## Findings

No blocking finding. No finding with a failing run proof at this head.

## Verdict

APPROVED
