# Evidence index — entry component contract port, gen-ui mermaid and plot

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`6f6cba0599eaa91b4433ccef5f63b91adf88da58`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 113 of 173: `GenuiMermaidComponent` (`ngx-decaf-genui-mermaid`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-mermaid.component.ts` (186 lines, inline template at 54-62
  and inline styles at 63-75; no component spec, no `.html`, no `.scss`, no `theme.ts`, no folder
  README, no `@Dynamic()`, no `IDecafComponent`). Story
  `src/stories/gen-ui/genui-mermaid.stories.ts` (103 lines, five exports ending in `Dark mode`, no
  play) and its 3-test story spec already name the class and tag.
- Roadmap row 114 of 173: `GenuiPlotComponent` (`ngx-decaf-genui-plot`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-plot.component.ts` (127 lines, inline template at 33-65 and
  inline styles at 66-74; no component spec, no `.html`, no `.scss`, no `theme.ts`, no folder
  README, no `@Dynamic()`, no `IDecafComponent`; `PALETTE` at line 22 carries six off-palette hexes
  `#3b5bdb`, `#22a06b`, `#e8590c`, `#9c36b5`, `#1f9ed4`, `#c2255c` — the roadmap audit lists only
  four, missing `#e8590c` and `#c2255c`). Story `src/stories/gen-ui/genui-plot.stories.ts` (158
  lines, eight exports ending in `Dark mode`, no play) and its 3-test story spec already name the
  class and tag.
- Both rows were `pending` in the audit before this assignment; rows 105-109 belong to the `agent`
  entry and are out of this planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 113 and 114 are
  `in spec entry-component-contract-port-genui-mermaid-plot` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; rows
  102-112 keep their own assignments or pending state; row 115 stays outside this spec.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiMermaid`, `GenuiPlot`, `genui-mermaid` and `genui-plot` across `src/` and `tests/`: 0
  matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for harness-ui work (the
`harness-workspaces-page` folder was untracked next to the flat files and `src/harness-ui/public-api.ts`
was modified), and it carried the in-flight gen-ui spec folders (rows 102-104, 110-112) and other
planners' roadmap/inventory edits. The baseline gates below were measured in a detached worktree at
HEAD `6f6cba05`
(`/tmp/decaf-genui-mermaid-plot-baseline`, clean HEAD checkout with the checkout's `node_modules`
linked). The planner changed nothing outside the spec folder, the two shared roadmap rows and the
new contract gate. The shared-tree roadmap gate and state gate were re-confirmed green after the
edits.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103),
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110) and
`entry-component-contract-port-genui-echart-map` (rows 111-112) at
`src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`; the in-flight
`src/gen-ui/genui.module.ts` edits (gantt/schedule/social-post) are untouched by this spec, which
does not add mermaid or plot to the module. No file is shared with the in-flight harness-ui rows
(`src/harness-ui/**`, `src/harness-ui/README.md`, `src/stories/harness-ui/**`).

## Neighbour gate scan

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 with
`grep -rn -E '\b(113|114)\b|genui-mermaid|genui-plot|GenuiMermaid|GenuiPlot' workdocs/ai/specs/features/*/check-*.mjs`:
the only matches outside the new spec gate are the in-flight
`entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs:219`, which
lists row 113 among the rows whose status must stay valid and not be assigned to the echart-map
spec. Our assignment keeps it valid, so no neighbour gate pins either row, either class, either tag
or the old `engines/genui-mermaid`/`engines/genui-plot` paths. No relaxation was applied.

## Baseline gates at the planning tree (detached worktree at HEAD `6f6cba05`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'` | 3 files, 17 tests passed (2.84 s): mermaid story 3, plot story 3, palette 11 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (before assignment, detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (before assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 52 pending, 3 done, 33 in spec, 37 excluded`, exit 0 |
| Parent roadmap (after rows 113 and 114 assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-mermaid-plot-contract.mjs --contract` | expected RED before the implementation - 20 errors (flat files in place, no folders, no wiring/palette-spec/entry-README updates) |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-mermaid-plot-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree) |
| Neighbour gate scan | `grep -rn -E '\b(113\|114)\b\|genui-mermaid\|genui-plot\|GenuiMermaid\|GenuiPlot' workdocs/ai/specs/features/*/check-*.mjs` | only the echart-map gate's row-113 status check; no pin on rows/classes/tags/old paths; no relaxation needed |

Scoped lib unit files at the baseline: `src/stories/gen-ui/genui-mermaid.stories.spec.ts` (3
tests), `src/stories/gen-ui/genui-plot.stories.spec.ts` (3 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The new
`src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts` and
`src/gen-ui/components/genui-plot/genui-plot.component.spec.ts` are created by the implementation
and run by the same scoped command; the moved stories remain covered. No `src/app` spec is
affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files green (mermaid component, plot component, two story specs, palette with both added components) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs` | `rows 113 and 114 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Review round 2 revision (planner, 2026-12-16)

The plot default series chains were revised for WCAG 2.2 SC 1.4.11 (criterion 14, see `plan.md`
`## Decision` and `REPORT.md` `## Revision`): success-shade, an 85% warning-shade + contrast-black
mix, and a `--genui-plot-chart-4` dark override for primary. The gate below also asserts the exact
six chains, the override and the numeric 3:1 table. **The implementer must re-run every gate and
replace the implementation block below with the output at the new HEAD** (checks C14, C16, C18,
C22, C23 in `checks.md`, "Re-prove after review round 2").

## Implementation evidence (implementer, 2026-12-16)

- Delivered commits on `newForAngularMigrations` (no push): S1 mermaid `c2227867`, S2 plot
  `42970a98`, S3 (entry README, this evidence and `REPORT.md`) the commit that carries this file.
  The lefthook `pre-commit` `graphify` job re-generated and staged `graphify-out/graph.json` and
  `graphify-out/GRAPH_REPORT.md` into the S1 commit, as the repository rule requires; nothing else
  outside the spec's files was staged.
- S1: `GenuiMermaidComponent` moved into `src/gen-ui/components/genui-mermaid/` with
  `genui-mermaid.component.{ts,html,scss}`, `theme.ts` (2 slots), `README.md` and a deterministic
  `genui-mermaid.component.spec.ts`; `@Dynamic()`, the `IDecafComponent` surface and the
  media-service dark effect added; `src/gen-ui/index.ts`, `genui-node.component.ts` and the
  palette spec point at the folder and the table lists the class; the `Default` story play added
  and pinned; the flat `engines/genui-mermaid.component.ts` deleted.
- S2: `GenuiPlotComponent` moved into `src/gen-ui/components/genui-plot/` with the same six
  artifacts (`theme.ts` 4 slots) and a deterministic `genui-plot.component.spec.ts`; the six
  `PALETTE` hexes became the documented `--dsl-g-chart-N` → `--dsw-alias-chart-N` →
  `--dcf-color-*` token chains painted through `[style.fill]`/`[style.stroke]` (the swatch keeps
  `[style.background]`); `@Dynamic()`, `IDecafComponent` and the dark effect added; wiring,
  palette table and the `Default` story play updated; the flat `engines/genui-plot.component.ts`
  deleted.
- S3: `src/gen-ui/README.md` gains one additive paragraph naming `GenuiMermaidComponent`
  (`components/genui-mermaid/`) and `GenuiPlotComponent` (`components/genui-plot/`) in the heavy
  engines section; the theming, security-boundaries and additive-renderers sections are untouched
  and stay true. `src/gen-ui/genui.module.ts` stays unchanged (neither component listed).
- Deviations from the plan: none in scope. Two observations are recorded in `REPORT.md`: the
  pre-commit `graphify` job above, and the pre-existing `Unsupported kind` mermaid story args not
  reaching the unsupported branch (the header inference turns the sample into a valid `graph`);
  the story args were left unchanged because criterion 8 keeps the story set and only adds a play.

### Gate results at the delivered head

Run one heavy job at a time, from the repository root.

| # | Gate | Command | Output | Exit |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)`, `Tests 55 passed (55)` - mermaid component 18, plot component 15, mermaid story 3, plot story 3, palette 16 (14 component table cases + 2 static) | 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` | 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` | 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec` | 0 |
| 6 | Contract (gate) | `node .../check-genui-mermaid-plot-contract.mjs --contract` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green` | 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |

The accepted contract gate ran green for the first time after S2; before S3 it failed only on the
four `src/gen-ui/README.md` name checks (the component contract was already fully green).

### Implementer gate run by slice

- S1 (mermaid): scoped unit 4 files / 39 tests green (mermaid component 18, mermaid story 3, plot
  story 3, palette 15); spec and lib typechecks green; lint `All files pass linting.`
- S2 (plot): scoped unit 5 files / 55 tests green; spec and lib typechecks green; lint green;
  contract gate failed only on the S3 entry-README names.
- S3 (README/evidence): the full table above, re-run at the delivered head.

### Visual check (prose only, no PNG per `POLICY.md` 2026-12-16)

Not visually verified in this run. The shared Storybook dev server on port 6006 was already up and
was reused (no second server started), but its preview module graph was broken: the iframe reported
`ERR_NETWORK_CHANGED` for every module (`src/lib/**`, the component stylesheets, the i18n
catalogs) and then `SB_PREVIEW_API_0009 (NoStoryMatchError): Couldn't find story matching
'gen-ui-plot--default'`, so no story could mount. The failure is environmental (the long-running
server's module graph was severed), not a component error, and restarting the shared server would
have disrupted the sibling session using it. The rendered DOM is proven deterministically by the
two component specs and both story `Default` plays; the owner/reviewer can walk
`Components/Gen UI/Mermaid` and `Components/Gen UI/Plot` once the Storybook dev server is
restarted.

## Review round 2 evidence (implementer, 2026-12-16)

Fix round 2 applied criterion 14's revised default series chains and AC18's README wording; the
mermaid component and story are byte-identical. The plot `PALETTE` now carries the six exact
surface-aware chains, the stylesheet carries the `:host-context(.dcf-palette-dark)` /
`--genui-plot-chart-4` override between the palette mixin and the `.genui-plot svg` rule, the plot
spec pins the chains through the rendered series and asserts the exact override, and the README's
colour-audit wording matches the audit split (gate: `.ts`/`.html`/`.scss`/`theme.ts`; spec: the
stylesheet).

| # | Gate | Command | Output | Exit |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-plot*.spec.ts' --include='**/genui-mermaid*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)`, `Tests 58 passed (58)` - plot component 16, mermaid component 18, mermaid story 3, plot story 3, palette 18 | 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` | 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` | 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec` | 0 |
| 6 | Contract (gate) | `node .../check-genui-mermaid-plot-contract.mjs --contract` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green` | 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |
