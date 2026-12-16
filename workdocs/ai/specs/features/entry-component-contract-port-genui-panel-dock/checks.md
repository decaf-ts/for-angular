# Entry component contract port — gen-ui slice: panel dock checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/plan.md`

13 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gates: **none relaxed.** The fence-node gate's `outside` list includes row 121 but only
requires a valid status that is not its own assignment; this spec's
`in spec entry-component-contract-port-genui-panel-dock` status passes it. On 2026-12-16 the planner
restored 20 sibling rows whose assignment had been lost to concurrent whole-file rewrites (rows 80,
82, 83, 84, 85, 86, 87, 88, 89, 90, 104, 110, 111, 112, 113, 114, 115, 116, 117 and 118, status and
spec columns only, each proven by its spec folder's own gate output); every `check-*.mjs` now exits
0 in default mode. Flagged in `REPORT.md` and `evidence/index.md`.

## Checks

### S1 - GenuiPanelDockComponent

**C1** - The dock keeps its folder with the six contract artifacts, renders through `templateUrl`/`styleUrl` (no inline template/styles, no `styleUrls`), and `index.ts:38`, `genui.module.ts:7,17`, the palette spec and the visual-wiring spec keep importing it from the folder, with no file importing another path (AC 1)
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green
Proof: run contract-state | check-genui-panel-dock-contract: row 121 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts

**C2** - The dock keeps its selector, `context` input defaulting to `EMPTY_GENUI_CONTEXT`, `action`/`openLink`/`closed` outputs, the `panel.title`/`panel.empty`/`panel.close`/`panel.badge` fields, the `forSession` computed and `close()` clearing the session then emitting `closed`, adds no change-detection strategy, and leaves `GenuiPanelService`, `panel.ts`, `render-context.ts` and the i18n catalogs unchanged (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green; the gate hashes GenuiPanelService, panel.ts, render-context.ts and the i18n catalogs against their reviewed-HEAD sha256 and fails on any change

**C3** - The template keeps the `aside` root with its `aria-label` and `elementClass()`, the header/badge/title/close/body structure, the `spec()?.title ?? title` fallback, the `type="button"` close button labelled by `closeLabel` and calling `close()`, the `ngx-decaf-genui-block` branch with `spec`, `context` and both output re-emissions, and the localized empty paragraph, with every non-root element bound through `theme` (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green; the gate requires the literal `type="button"`, the close `[attr.aria-label]="closeLabel"`, `{{ spec()?.title ?? title }}` and the `@else` branch

**C4** - `theme.ts` exposes `IGenuiPanelDockTheme` and `genuiPanelDockTheme` (`as const satisfies`) with the 7 slots `root`, `header`, `badge`, `title`, `close`, `body` and `empty` holding `genui-panel`, `genui-panel__header`, `genui-panel__badge`, `genui-panel__title`, `genui-panel__close`, `genui-panel__body` and `genui-panel__empty` byte for byte, the component exposes the `theme` field, and the spec walks every slot through the rendered DOM against its own literal hook values (independent of the theme constant) (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green; the gate matches each slot-to-hook pair with a `slot: 'hook'` regex, so a swapped mapping fails

**C5** - The dock implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-panel-dock-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root aside), carries `@Dynamic()`, registers under `ngx-decaf-genui-panel-dock` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green

**C6** - The dock `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the current `#d9dee8`, `#e5e7eb`, `#eef2ff`, `#3730a3` and `#6b7280` included), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the scss starts with `@use "../genui-palette"` plus `genui-palette.dark-palette`, keeps its host/aside/header/badge/title/close/body/empty layout rules, resolves border/surface/muted/badge accent through the token chain, and the palette spec keeps finding the 12 dark tokens in the compiled stylesheet (AC 6)
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C7** - The extended dock spec keeps its 3 behavior tests green and adds one assertion per theme slot through the DOM (empty and published fixtures), the `IDecafComponent` surface and `dcf-genui-panel-dock-` uid default, the caller-class merge, the media-signal dark toggle through a stub `NgxMediaService`, the registry registration, and the Portuguese `panel.title`/`panel.empty`/`panel.close`/`panel.badge` labels (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts

**C8** - `src/stories/gen-ui/genui-panel-dock.stories.ts` keeps the `Components/Gen UI/Panel Dock` meta, the dock component, the `context`/`action`/`openLink`/`closed` args, the five exports `Default`, `Empty`, `Tabs` and `Close` (each with a play) and the closing `Dark mode`, and its 3-test story spec keeps pinning the meta, the args and every export and play (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-panel-dock.stories.spec.ts
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-panel-dock.stories.ts` and read the meta, args, exports and plays against AC 8

**C9** - The dock folder `README.md` documents what it is, the Consumer API, the published/empty/title-fallback/close behavior contracts, the theme slots, the dark mixin, the gotchas and the scoped spec command (AC 9)
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-panel-dock/README.md` and read it against AC 9

### S2 - entry README, evidence, roadmap and gates

**C10** - `src/gen-ui/README.md` names `GenuiPanelDockComponent` (`components/genui-panel-dock/`) additively and keeps the quick-start, additive-renderers, theming, visual, security and i18n sections true (AC 10)
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the quick-start, additive-renderers, theming, visual, security and i18n sections against AC 10

**C11** - The evidence index records every gate command with its real output at the reviewed HEAD, plus the 20 restored sibling rows and this spec's row 121 assignment (AC 11)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/evidence/index.md` and read the implementation block and the restoration table

**C12** - Shared roadmap row 121 is `in spec entry-component-contract-port-genui-panel-dock` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, every other row keeps a valid status and its own assignment, and the roadmap gate, this gate's default mode and every sibling `check-*.mjs` in default mode exit 0 (AC 12)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-panel-dock-contract: row 121 assigned to this spec
Proof: walk - run every `workdocs/ai/specs/features/entry-component-contract-port-*/check-*.mjs` in default mode and read each exit code and summary line

**C13** - The scoped lib run passes the dock component spec, the dock story spec, the visual-wiring spec and the palette spec; lint and both typechecks exit 0; and the contract gate exits 0 in `--contract` mode at the reviewed HEAD (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-panel-dock.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: run contract | check-genui-panel-dock-contract: row 121 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C3 · `.scss` C6 · `theme.ts` C4 · README C9 · spec C7 | - |
| theme slots (7) | `root` C4 · `header` C4 · `badge` C4 · `title` C4 · `close` C4 · `body` C4 · `empty` C4 | - |
| class hooks (7) | `genui-panel` C4 · `genui-panel__header` C4 · `genui-panel__badge` C4 · `genui-panel__title` C4 · `genui-panel__close` C4 · `genui-panel__body` C4 · `genui-panel__empty` C4 | - |
| public surface (10) | `context` C2 · `action` C2 · `openLink` C2 · `closed` C2 · `title` C2 · `emptyText` C2 · `closeLabel` C2 · `badge` C2 · `spec` C2 · `close` C2 | - |
| contract members (7) | `@Dynamic` C5 · `className` C5 · `uid` C5 · `locale` C5 · `refreshing` C5 · `enableDarkMode` C5 · `elementClass` C5 | - |
| dock behaviors (4) | empty state C7 · published render C7 · close clears and emits C7 · block output re-emission C3 | - |
| i18n keys (4) | `panel.title` C2 · `panel.empty` C2 · `panel.close` C2 · `panel.badge` C2 | - |
| stories (5) | `Default` C8 · `Empty` C8 · `Tabs` C8 · `Close` C8 · `Dark mode` C8 | - |
| story plays (4) | `Default` C8 · `Empty` C8 · `Tabs` C8 · `Close` C8 | - |
| wiring (4) | index export C1 · module import/entry C1 · palette import C6 · palette component row C6 | - |
| palette-audited files (4) | `.ts` C6 · `.html` C6 · `.scss` C6 · `theme.ts` C6 | - |
| renderable registration (1) | `ngx-decaf-genui-panel-dock` registry C5 | - |
| shared roadmap state (2) | roadmap row 121 C12 · inventory row 121 C12 | - |
| restored sibling rows (20) | table-driven over all 20, C12 | - |
| sibling gates default mode (25) | table-driven over all 25, C12 | - |
| gates (8) | unit-lib C13 · contract C13 · contract-state C12 · roadmap C12 · lint C13 · spec typecheck C13 · lib typecheck C13 · entry README walk C10 | - |

- Claims naming a selector, a class hook, a theme slot or a public member (C1 C2 C3 C4 C5 C6 C9
  C10) each have a contract-gate or unit proof that fails if the name, path or binding is lost.

## Swept

- validation: C6 - palette-only sources; `GENUI_LIMITS` is not involved because the dock renders a
  caller-supplied panel spec; the hidden/secret rules stay the block's and the engine's
- failure modes: C2, C7 - no published spec renders the localized empty paragraph; a stale
  `context.sessionId` simply finds no panel and renders empty; `close()` on an empty session still
  emits `closed`
- idempotency: C2, C7 - `close()` is idempotent over the service (`clear` returns the same state
  when the session has no panel) and every close click emits once
- authorization: n/a - the dock adds no route, guard or credential access; it re-emits the block's
  already-sanitized action and link requests
- concurrency: C2 - the dock reads the service signal through a computed, so a publish from a fence
  in any order re-renders the dock; it owns no mutable state
- data lifecycle: n/a - the dock stores nothing; the session panel lives in `GenuiPanelService` and
  is cleared on close
- dependency failure: C2 - a missing panel degrades to the localized empty state, never an error;
  the docked block keeps its own failure handling
- state transitions: C3, C7 - empty -> published -> empty through publish/close; the dark class
  toggles on the host from the media signal
- observability: C3, C7 - the `aria-label` on the aside and the close button, the badge/title/empty
  hooks and the `role="status"`-free plain structure are the observable contract; the story plays
  select the hooks

## Handoff

- **Base commit:** `8d02b78cffb084d430d3cd84fafa20c55be726d3` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried in-flight harness-ui and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-panel-dock-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (4 files, 21 tests: dock 3, dock story spec 3, visual wiring 4, palette 11); lint `All files pass linting.`; spec and lib typechecks exit 0; roadmap gate green (detached HEAD: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded; shared tree after the restore and the row 121 assignment: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded); the new contract gate is green in default mode after the row 121 assignment and red in `--contract` mode before implementation by design (39 errors) = the implementation work
- **Restored:** 20 sibling rows (80, 82, 83, 84, 85, 86, 87, 88, 89, 90, 104, 110, 111, 112, 113, 114, 115, 116, 117, 118) whose `in spec` assignment had been lost to concurrent whole-file rewrites; status and spec columns only, each proven by its spec folder's own gate output on 2026-12-16. Flagged for review. No neighbour gate was relaxed.
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of the panel-dock story set in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
