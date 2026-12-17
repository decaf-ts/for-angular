# Evidence index — entry component contract port, files slice (at-file composer and dock)

Planner run: 2026-12-16, base commit `dee91418f5c6e20bacaaaa587503e409ababd522`, branch
`newForAngularMigrations`. The checkout carries sibling lanes' uncommitted edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 18-19, 46-47 and 123-124 assignments); this delivery never edits
those two files, and the contract gate accepts rows 123/124 as `pending` (clean worktree) or as
`in spec entry-component-contract-port-at-file-composer-dock` (checkout).

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se
eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos
stories. passa a lista e segue a spec, 4 lanes por vez".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 123 of 173, Lane D (`files` entry): `AtFileComposerComponent`
  (`ngx-decaf-at-file-composer`), added 2026-11-19 in `15175932`. Source:
  `src/files/components/at-file-composer/at-file-composer.component.ts` (262 lines; selector 36,
  `templateUrl` 37, `styleUrls` 38, imports 39, inputs 44-52, outputs 55-63, `@mermaid` JSDoc block
  113-135, class 42), template 56 lines, stylesheet 27 lines (off-palette fallback at 25), spec
  324 lines / 14 tests, story `src/stories/files/at-file-composer.stories.ts` 57 lines (meta 15;
  `Default` 32, `Running` 35, `Disabled` 40, `BackendUnavailable` 48, `Settings` 51; no dark story,
  no `fn()` spies, no story spec). Audited gaps: no theme.ts; no README; no dark story; no
  `@Dynamic`; no `IDecafComponent`/base; off-palette hex `#1a237e,#78909c,#90caf9,#b91c1c` (the
  first three in the JSDoc mermaid `themeVariables` line, the last in the `.scss` fallback).
- Roadmap row 124 of 173, same entry: `AtFileDockComponent` (`ngx-decaf-at-file-dock`), added
  2026-11-19 in `15175932`. Source: `src/files/components/at-file-dock/at-file-dock.component.ts`
  (61 lines; selector 27, `templateUrl` 28, `styleUrls` 29, class 33, inputs 35-39, outputs 42-44,
  `mentions` 47-50), template 29 lines, stylesheet 48 lines (fallbacks at 17, 27, 38, 46), spec
  90 lines / 5 tests, story `src/stories/files/at-file-dock.stories.ts` 84 lines (meta 22,
  `DarkMode` 66 with a hand-rolled decorator at 68-76), story spec 3 tests. Audited gaps: no
  theme.ts; no README; no `@Dynamic`; no `IDecafComponent`/base; off-palette hex
  `#0f172a,#0f766e,#b91c1c,#cbd5e1` plus the `#ffffff` fallback the audit whitelists.
- Both rows are assigned to this spec by the orchestrator as two slices of one spec (the folders
  share no editable file; the composer imports the dock class by tag), and row 125
  (`AtFilePickerComponent`) stays outside this spec.
- `saaskit: none` for both rows: the read-only reference checkout holds no counterpart.

## Planner gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped files run | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | 8 spec files, 78 tests passed, 4.03s (includes picker/settings siblings beyond this spec's 4 files) | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs` | `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 52 errors — red before implementation by design | 1 |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock --root .` | `0 error(s), 0 warning(s)` | 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock --root . --execute` | `0 error(s), 0 warning(s)` (Build line green at base) | 0 |

## Implementation gates (to fill with the real output at the reviewed HEAD)

The implementer and the reviewer append the actual lines here; every `checks.md` `Proof:` names one
of them. No screenshot is recorded.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| S1 scoped run | `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-dock.stories.spec.ts'` | 2 spec files, 12 tests passed (dock 9, dock story 3), 4.17s | 0 |
| S2 scoped run | `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-composer.component.spec.ts' --include='**/at-file-dock.stories.spec.ts' --include='**/at-file-composer.stories.spec.ts'` | 4 spec files, 34 tests passed (dock 9, composer 19, dock story 3, composer story 3), 3.87s | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs` | `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully`, Vite built in 27.91s | 0 |

## Notes

- Impact check through the repository graph (`graphify-out/graph.json`, query
  `AtFileComposerComponent AtFileDockComponent consumers and impact`, BFS depth 3): the neighbourhood
  of both components is their own files, the two component specs, the three `src/stories/files/`
  stories/specs, `getStoryMeta` and the program roadmap — no production consumer outside the `files`
  entry, matching the `src/app` grep (none). No other entry imports them.
- The dock goes first: the composer template renders `<ngx-decaf-at-file-dock>` and the composer
  spec asserts the dock's rendered hook classes, so the dock's DOM contract must be stable before
  the composer slice.
- The picker and settings components (rows 125-126) are out of scope; the composer consumes the
  picker by tag and the story's `Settings` entry renders the untouched settings panel.
- `AtFileService`, `utils.ts`, `types.ts` and `locales.ts` are entry-level modules outside the two
  component folders; the service's own JSDoc mermaid literals are not part of either row's own-file
  audit and stay as they are.
