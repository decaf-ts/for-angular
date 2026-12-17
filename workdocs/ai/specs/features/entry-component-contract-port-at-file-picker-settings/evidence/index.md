# Evidence index — entry component contract port, files slice (at-file picker and settings)

Planner run: 2026-12-17, base commit `c41703696eb518517952ff403c38dc3f4d82cbcc`, branch
`newForAngularMigrations`. The checkout carries sibling lanes' uncommitted edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 125/126 assignments and the other lanes' rows); this delivery never
edits those two files, and the contract gate accepts rows 125/126 as `pending` (clean worktree) or
as `in spec entry-component-contract-port-at-file-picker-settings` (checkout).

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se
eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos
stories. passa a lista e segue a spec, 4 lanes por vez".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 125 of 173, Lane H (`files` entry): `AtFilePickerComponent`
  (`ngx-decaf-at-file-picker`), added 2026-11-19 in `15175932`. Source:
  `src/files/components/at-file-picker/at-file-picker.component.ts` (113 lines; selector 30,
  `templateUrl` 31, `styleUrls` 32, class 36, inputs 38-46, `pick` 49, `listId` 52, `activeIndex`
  54, `candidates` 56-58, methods 74-112), template 50 lines, stylesheet 78 lines (off-palette
  fallbacks and a functional shadow literal), spec 9 tests, story
  `src/stories/files/at-file-picker.stories.ts` 102 lines (meta 27; `Default` 50, `Query` 59,
  `Loading` 64, `Truncated` 69, `Disabled` 74, `Empty` 79, `DarkMode` 84-101 with a hand-rolled
  decorator 86-94), story spec 3 tests. Audited gaps: no theme.ts; no README; no `@Dynamic`; no
  `IDecafComponent`/base; off-palette hex `#0f172a,#64748b,#cbd5e1`.
- Roadmap row 126 of 173, same entry: `AtFileSettingsComponent` (`ngx-decaf-at-file-settings`),
  added 2026-11-19 in `15175932`. Source:
  `src/files/components/at-file-settings/at-file-settings.component.ts` (244 lines; selector 27,
  `templateUrl` 28, `styleUrls` 29, class 33, `workspace` 35, service/translate 37-38, signals
  54-62, `rules` 69-76, `canUseWorkspace` 80, methods 86-244), template 163 lines, stylesheet 164
  lines (off-palette fallbacks at 9-162, focus rule 160-163), spec 14 tests, no own story (only the
  composer story's `Settings` render). Audited gaps: no theme.ts; no README; no dark story; no
  `@Dynamic`; no `IDecafComponent`/base; off-palette hex `#0f172a,#0f766e,#64748b,#b91c1c`.
- Both rows are assigned to this spec by the orchestrator as two slices of one spec (the folders
  share no file and neither component imports the other), and row 127
  (`TerminalApprovalComponent`, column lane) stays outside this spec.
- `saaskit: none` for both rows: grep over `/home/demerson/development/saaskit/angular/src` finds
  no `AtFilePicker`/`AtFileSettings` counterpart; upstream `for-angular` holds the same files this
  repository already carries, so there is nothing to migrate.

## Planner gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped files run | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | `Test Files 9 passed (9)`, `Tests 90 passed (90)`, `Duration 4.73s` (includes dock/composer siblings beyond this spec's 4 files) | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 45 errors — red before implementation by design | 1 |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings --root .` | `0 error(s), 2 warning(s)` (the two warnings are the literal `fast` inside the `test:fast` command named in AC 9 and AC 19) | 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings --root . --execute` | `0 error(s), 0 warning(s)` (Build line green at base) | 0 |

## Implementation gates (to fill with the real output at the reviewed HEAD)

The implementer and the reviewer append the actual lines here; every `checks.md` `Proof:` names one
of them. No screenshot is recorded.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| S1 scoped run | `npm run test:fast -- --include='**/at-file-picker.component.spec.ts' --include='**/at-file-picker.stories.spec.ts'` | `Test Files 2 passed (2)`, `Tests 15 passed (15)`, `Duration 3.90s` | 0 |
| S2 scoped run | `npm run test:fast -- --include='**/at-file-picker.component.spec.ts' --include='**/at-file-settings.component.spec.ts' --include='**/at-file-picker.stories.spec.ts' --include='**/at-file-settings.stories.spec.ts'` | `Test Files 4 passed (4)`, `Tests 35 passed (35)`, `Duration 4.50s` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec` | 0 |
| Contract gate, `--contract` (fix round output) | same, `--contract` | `check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |

### Gate story discovery fix (fix round output)

Before fix round 1 the gate's `findStory` returned the FIRST dark story whose text mentions the
component class or tag; `src/stories/files/at-file-composer.stories.ts` imports
`AtFileSettingsComponent` (its `Settings` story renders the panel) and has a `Dark mode` entry, so
it was matched before `src/stories/files/at-file-settings.stories.ts`, and the row-126
`storyNeeds` check failed on the composer story. Fix round 1 made `findStory` prefer the story
file named after the component (`<base>.stories.ts`) and fall back to the mentions scan only when
that file is absent; commit `5199356`. Both modes are green at this head, and the two lines above
and below are the real output:

```text
$ node .../check-at-file-picker-settings-contract.mjs
check-at-file-picker-settings-contract: rows 125,126 reserved for this spec

$ node .../check-at-file-picker-settings-contract.mjs --contract
check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
```


## Notes

- Impact check through the repository graph (`graphify-out/graph.json`, query
  `AtFilePickerComponent AtFileSettingsComponent consumers and impact`, BFS depth 3): the
  neighbourhood of both components is their own files, the two component specs, the
  `src/stories/files/` stories/specs, the composer (template/class/spec, which selects the picker's
  `.at-file-picker*` hooks), `AtFileService`/`types.ts`/`utils.ts` and the program roadmap — no
  production consumer outside the `files` entry, matching the `src/app`/`src/lib` grep (none).
- The picker goes first: the composer spec selects the picker's rendered hook classes
  (`at-file-composer.component.spec.ts:144`, `:165-167`, `:260`, `:335`, `:341`, `:350`), so the
  picker's DOM contract is proven green before the settings slice; the settings folder has no
  consumer.
- The settings story needs no backend: it provides a stubbed `AtFileService` through
  `getStoryMeta` providers, the established repo pattern (`src/stories/diagrams/graph-nodes.stories.ts:38`,
  `src/stories/diagrams/workflow-execution-list.stories.ts:42-55`).
- `AtFileService`, `utils.ts`, `types.ts` and `locales.ts` are entry-level modules outside the two
  component folders; the service's own JSDoc mermaid literals are not part of either row's own-file
  audit and stay as they are.
