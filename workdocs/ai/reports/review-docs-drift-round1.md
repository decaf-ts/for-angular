# Review: documentation drift and xterm requirement

**Reviewer task page:** `prompts/review-docs-drift-rd1.md` (page_id `01a29adf-35fe-7860-bbc7-45590a807759`, not truncated).
**Repository:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_control-size-tokens`.
**Reviewed commits (individual `git show`):** `c5f2ede0`, `9628c0b5`, `a99a3c3c`, `f15fdfa7`, `0604a6e6`, `5691acab`.
**HEAD moved during review:** `e7c6f17ee` (chore artifacts) landed after `5691acab`; this review targets the six pinned commits, not the whole range.

## Inputs read

- `workdocs/ai/analisys/docs-drift-48h.md`
- `workdocs/ai/reports/impl-docs-drift.md`
- `workdocs/ai/reports/impl-xterm-docs.md`

## Refusing findings

### 1. Generated root `README.md` is stale after `5691acab` and contradicts its workdocs sources

`0604a6e6` regenerated `README.md` from `workdocs/Readme.md` (`workdocs/readme-md.json` builds `./README.md` from `./workdocs/Readme.md`, which includes `workdocs/4-Description.md` and `workdocs/5-HowToUse.md` via `markdown-include`). `5691acab` then updated `workdocs/4-Description.md` and `workdocs/5-HowToUse.md` (xterm required by `/terminal` consumers) without regenerating `README.md`.

Proof:

```
$ git show --stat --format='%h %s' 5691acab
5691acab DECAF-26 docs(terminal): state that xterm is required by terminal entry consumers
 src/terminal/components/terminal-emulator/README.md       | 15 +++++++++++----
 .../terminal-emulator/terminal-emulator.component.ts      |  5 +++--
 workdocs/4-Description.md                                 |  2 +-
 workdocs/5-HowToUse.md                                    | 12 +++++++++---
```

```
$ diff <(grep -n "for-angular/terminal" README.md | sed 's/^[0-9]*://') <(grep -n "for-angular/terminal" workdocs/4-Description.md | sed 's/^[0-9]*://')
1,2c1
< | `@decaf-ts/for-angular/terminal` | `@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0` (optional, only for `ngx-decaf-terminal-emulator`) | this README |
< | `@decaf-ts/for-angular/terminal` | `@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0` (optional, only for `ngx-decaf-terminal-emulator`) | this README |
---
> | `@decaf-ts/for-angular/terminal` | `@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0` (required by consumers of this entry, optional peers at package level) | this README |
exit=1
```

Stale lines at head: `README.md:69`, `README.md:404`, and `README.md:617` ("optional peer dependencies ... without them the component stays mounted, inert") vs the verified owner decision and `workdocs/5-HowToUse.md:363-373` ("required by any consumer of the `/terminal` entry ... bundling the entry fails"). `README.md` must be regenerated from the workdocs sources (`npm run docs` / `markdown-include ./workdocs/readme-md.json`).

### 2. Changed sentence claims every `/features` route except `/chat` is page-model driven; false for `/features/diagrams` and `/features/graph`

`workdocs/5-HowToUse.md:509-510` and `README.md:755-756` (both added in `0604a6e6`):

```
backend. The feature routes live under the `/features` group and, except the
custom `/chat` page, are driven by page models in `src/app/models/*PageModel.ts`:
```

The table right below includes `/features/diagrams`, which is a `loadComponent` custom page, as are `/features/graph`, `/features/workflows/*` and `/features/form-elements`.

Proof:

```
$ sed -n '155,166p' src/app/AppRoutes.ts
      {
        path: 'graph',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        menu: { label: 'menu.features.graph', icon: 'ti-hierarchy-3' },
      },
      {
        path: 'diagrams',
        loadComponent: () => import('./pages/diagrams/diagrams.page').then((m) => m.DiagramsPage),
        menu: { label: 'menu.features.diagrams', icon: 'ti-hierarchy-3' },
      },
```

The sentence must also except the custom `/diagrams` (and graph) page(s), or be narrowed to the routes listed.

## Verified correct (no finding)

- **Terminal peers and entry surface (`0604a6e6`, `5691acab`):** `package.json` has `@xterm/xterm@^6.0.0` and `@xterm/addon-fit@^0.11.0` as optional peers (`peerDependenciesMeta.*.optional=true`); `src/terminal/index.ts` exports surface, question, approval and emulator; all terminal components import only `@decaf-ts/for-angular` (root), not `/agent`; outputs are `selectEvent`/`answerEvent`/`cancelEvent`, `answeredEvent`, `decideEvent`, `dataEvent`/`resizeEvent`; emulator inputs `writable` (default `true`), `scrollback`, `maxCols`, `maxRows`, `ariaLabel`, `fontFamily`, `fontSize`, methods `write`/`reset`, lazy `import('@xterm/xterm')`/`import('@xterm/addon-fit')`, type-only static imports.
- **D-002 (`a99a3c3c`) and MIGRATION NOTES #4 (`f15fdfa7`):** `parseConditions` (`src/lib/directives/list/list.directive.ts:728-806`) compares pk by `eq`, numeric/bigint/date indexes by equality and string indexes by escaped `regexp`, combined with `or`; structured `Contains`/`Not Contains` map to `eq`/`dif`; `table.component.ts:211,278` queries with `'Equal'`. Comment change only in `f15fdfa7`.
- **Graph theme/focus (`9628c0b5`):** `src/app.scss:5` has `@use "./diagrams/assets/theme/graph-theme"`; `graph-theme.scss` header states hosts must load globally; tokens `--gx-focus-ring-*`, `--gx-focus-field-glow-width: 3px`, `--gx-focus-field-glow-color`, `.gx-focus-ring`, `.gx-field-focus` (accent border, glow, transparent outline) and `--gx-accent-lifted` exist; palette popup overrides `--gx-focus-ring-color: var(--gx-accent-lifted)` (`graph-renderer.component.scss:721`).
- **Searchbar (`9628c0b5`):** `--text-sm: var(--dcf-font-size)` and `--text-base` in `src/assets/theme/variables.scss:129-130`; `--dcf-font-size: 0.875rem` (14px) at root, `1rem` (16px) in the narrow/coarse media block line 322; base input uses `text-sm`.
- **Skills (`c5f2ede0`):** frontmatter and structure intact; `/features` group `path: 'features'`, `menu.features.label` and `features.scrum/kanban` keys exist (`src/assets/i18n/en.json:44-52`); routes `scrum`, `kanban`, `barcode-model`, `cron-selector`, `calendar`, `charts`, `code-editor`, `math`, `storyboard` under `features` match (`src/app/AppRoutes.ts`); `BuilderDashboardModel.ts`, `KanbanPageModel`, `ScrumPageModel`, `KanbanHandler.ts`, `CronSelectorHandler.ts` exist; `src/terminal/components/terminal-emulator` lazy-load analog exists.
- **Source-code rule:** no behavior code changed; the two `.ts` diffs (`f15fdfa7`, `5691acab`) touch only JSDoc comment text.
- **Commit messages:** all six `DECAF-26 docs(<scope>): <summary>`, body present, `Status: in review`, no attribution/co-author lines.
- **Sensitive data:** none in any diff.
- **Lint:** `rtk proxy npm run lint` → `All files pass linting.`
- **Quality scripts:** docs-only change; `code_quality_checker.py` reports `Unsupported file type: .md`, no score/verdict applicable.

## Notes

- Survey item 6 (`workdocs/ai/project/instructions.md:93`) is correct on disk (cites `control-size-entry-points`, 42px `--dcf-size-touch` for `.dcf-touch-target`, per-host graph `--gx-*` aliases, `IApexPalette.fontSizes`), but the file is gitignored/untracked (`.gitignore:296`), so it cannot be committed without owner approval; the implementer's flagged decision stands.
- `workdocs/ai/skills/decaf-angular-pages/references/route-declaration-variants.md:48` now names `src/app/models/ClockPageModel.ts`, which does not exist (it was an illustrative `pages/clock/clockPage.ts` example before); keep as placeholder or point at a real model.
- Survey item 13's optional `src/terminal/README.md` was not created; acceptable as optional.
- `README.md` table also omits `/features/scrum`, `/features/kanban`, `/features/gantt`, `/features/cron-selector`; pre-existing wording ("one lazy route per feature entry point"), not introduced here.

## Token report

Reviewer: not available

## Documented symbols

- `TerminalEmulatorComponent` class JSDoc `@summary` (updated by implementer in `5691acab`, verified accurate).
- No documented symbols changed by reviewer.

## Verdict

**CHANGES REQUESTED**

STATUS: DONE
