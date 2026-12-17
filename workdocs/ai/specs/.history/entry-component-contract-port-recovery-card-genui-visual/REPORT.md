# REPORT — entry component contract port, harness-ui recovery card and gen-ui visual

**Base commit:** `a160d1df096585e8465c0808b4025578a1f4246d` (branch `newForAngularMigrations`, 2026-12-16; the rows 4-6 slices were in flight in the same checkout during planning)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/`
(row 4) and `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/`
(rows 5-6). This spec takes the next two `pending` rows, 7 (`HarnessRecoveryCardComponent`) and 8
(`GenuiVisualComponent`).

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 7 and 8 are set to
`in spec entry-component-contract-port-recovery-card-genui-visual` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so
both move together). Row 9 stays `pending`.

**Parallel safety.** Rows 7 and 8 are parallel-safe: disjoint product folders
(`src/harness-ui/recovery/harness-recovery-card/` versus `src/gen-ui/components/genui-visual/`),
separate entry surfaces (`src/harness-ui/public-api.ts` versus `src/gen-ui/index.ts` plus two gen-ui
imports), separate story folders and separate styling systems (Tailwind slots versus gen-ui token
SCSS). Across specs, S1 shares `src/harness-ui/public-api.ts` and `src/harness-ui/README.md` with
the in-flight rows 4-6 slices, so this spec sequences behind them at those two files; row 8 shares
no file with any in-flight slice. S3 (evidence, roadmap, gates) runs after both lanes.

## Playbook: feature

Route: **feature** via `spec-lean`. Two existing components reach the component contract in three
slices; their theme contract, stories, evidence and the shared roadmap state ship with them. No
screenshot evidence is produced or required (`POLICY.md`, 2026-12-16).

## Trace

- Recovery card current state: `src/harness-ui/recovery/harness-recovery-card.component.ts`
  (627 lines) with an inline template at line 80 and inline styles at line 259, no `theme.ts`, no
  README, no `@Dynamic()` and no `IDecafComponent`; `OnPush` already set; off-palette hex fallbacks
  `#d4a72c` at 270, `#9a6700` at 271/285/325/381 and `#cf222e` at 331/376, plus an off-palette
  `rgb(212 167 44 / 14%)` fallback at line 324.
- Recovery card public contract: inputs `view` (459), `busy` (461) and `error` (463); outputs
  `resumeRequested` (469), `dismissRequested` (471), `resumeAllRequested` (473),
  `dismissAllRequested` (475) and `acknowledgeRequested` (477); computed `policy` (488),
  `undecided` (491), `rows` (509), `hiddenUndecided` (526), `policyLabelKey` (536),
  `policyLabelFallback` (542); `titleId` (548); methods at 559-622; alias at 626.
- Recovery card spec: 15 tests, class queries at lines 65-68 (`li.rc-row`), 116 (`.rc-title`),
  126-127 and 206-207 (`.rc-row__title`/`.rc-row__meta`/`.rc-row__error`), 235, 354
  (`button.rc-btn`); testids at 61, 94, 111, 128-136, 164, 168, 172, 202, 213-224, 232, 246, 257,
  272, 291-293, 297, 322-326.
- Recovery card consumers: `src/harness-ui/public-api.ts:230` (the only export); the helper module
  `src/harness-ui/recovery/harness-recovery.types.ts` and its 13-test spec stay unchanged; story
  `src/stories/harness-ui/harness-recovery-card.stories.ts` with 8 exports and a closing
  `Dark mode` at line 120; story spec 3 tests.
- Gen-ui visual current state: `src/gen-ui/components/engines/genui-visual.component.ts`
  (263 lines) with an inline template at line 77 and inline styles at line 101; inputs `html` (139)
  and `title` (141); signals `height` (144) and `error` (146); `limit` (149), `renderable` (152),
  `frameTitle` (158), `document` (164); constructor effect (172), `ngOnInit` (180), `ngOnDestroy`
  (185), `t` (201), `sendTheme` (213), `onMessage` (224), `observeTheme` (248); one off-palette hex
  fallback `#b42318` at 126.
- Gen-ui visual consumers: `src/gen-ui/index.ts:41`; `src/gen-ui/genui.module.ts:6`;
  `src/gen-ui/components/genui-node/genui-node.component.ts:16` and its template line 759; the
  wiring spec `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests, class
  queries at 72-95); the palette spec `src/gen-ui/components/genui-palette.spec.ts` (12 dark
  tokens, component table at 35-44, 10 tests); story
  `src/stories/gen-ui/genui-visual.stories.ts` with 7 exports and a closing `Dark mode` at line
  112; story spec 3 tests.
- Logic that must not move: `src/gen-ui/visual-document.ts` (`buildVisualDocument`,
  `readVisualTheme`, bridge constants), `src/gen-ui/limits.ts`, `src/gen-ui/i18n/genui-i18n.ts`
  and `src/harness-ui/recovery/harness-recovery.types.ts`; all stay unchanged.
- The recovery card is already `OnPush`; the gen-ui visual has no change-detection strategy and,
  per `POLICY.md`, stays as-is (no strategy is added).

## Data shape

Two presentation-only components. The recovery card renders the host-supplied
`SessionAutoResumeView` and derives rows, the undecided set, the hidden count, the effective policy
and the labels from it, emitting intent; the host owns the controller and every write. The gen-ui
visual renders a model-authored HTML fragment through a nested sandboxed `srcdoc` document, relays
bounded theme tokens down and clamps height/error reports up. Nothing is persisted or fetched by
either component, so the data shape does not change; only the storage location (folders), the
styling source (theme slots plus the gen-ui palette) and the registration metadata do.

## Throughput

- Blocking first steps: none in this spec's own files; only the rows 4-6 slices must land (or
  pause) before S1's two shared files, `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`.
- Independent workstreams: S1 (harness-ui recovery card) and S2 (gen-ui visual) are disjoint and
  run in parallel; S3 waits for both.
- Shared mutable state: the spec folder (S3) and, across specs, the harness entry surface and
  README (one export line, one additive paragraph) — sequential, not concurrent.
- Smallest safe decomposition: one implementer for both lanes (two medium components, 890 lines
  together, one contract shape), or two implementers in separate worktrees since the lanes do not
  touch the same files.

## Decision

One shape is settled by the program contract and the delivered slices: move each component into a
per-component folder, move markup and styles out of the class, express the look through `theme.ts`
slots, add `IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior,
public signal/method and data-testid, write both READMEs and keep both stories.

`evidence/PROPOSALS.md` records the three lenses for the one shape with more than one valid answer
(how the gen-ui component expresses its theme after the port) and the recommendation; the decision
below is the planner's judgement of it. The chosen shape is the minimal-and-local proposal.

DECISION FLAGGED FOR REVIEW: gen-ui `theme.ts` holds the five published class-name slots and the
colours stay in the token-based `.scss` compiled with `_genui-palette.scss`, versus Tailwind utility
slots with the hooks renamed to `dcf-genui-visual*` — the entry's published styling system is
design-system token SCSS (the entry README and `_genui-palette.scss` define it), the wiring spec and
the story play functions query the published class hooks, and POLICY's palette-only rule is
enforced as zero off-palette hex through the token chain. The Tailwind shape would change a
published selector contract nobody asked to change.

DECISION FLAGGED FOR REVIEW: move the visual out of `src/gen-ui/components/engines/` into
`src/gen-ui/components/genui-visual/` versus keeping it in `engines/` with its artifacts — the
component skill puts `theme.ts` and the README per component, and `engines/` hosts seven components
and cannot own one component's `theme.ts`/README unambiguously. The move costs three import edits
(`index.ts`, `genui.module.ts`, `genui-node.component.ts`).

DECISION FLAGGED FOR REVIEW: recover the recovery card's styling as Tailwind slots with
`dcf-harness-recovery-card*` hook classes and move its spec from class queries to the stable
testid/role contract versus keeping the `.rc-*` classes byte for byte — the delivered harness-ui
conversions and `decaf-angular-styling` use the `dcf-*` hook plus utility pattern, and the class
queries would otherwise pin the old stylesheet.

DECISION FLAGGED FOR REVIEW: add the four stable hooks `recovery-title`, `recovery-row-list`,
`recovery-row-title` and `recovery-row-error` versus keeping the spec's styling-class queries — the
theme conversion removes those classes; a testid is the repository's stable query contract and the
hooks are additive.

DECISION FLAGGED FOR REVIEW: make the generated per-instance id the `IDecafComponent` `uid` input
default in both components versus keeping it private — one value must feed both the DOM ids and the
contract member; the input default preserves the generated ids and adds an opt-in override.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Recovery Card` and `Components/Gen UI/Visual` in light and dark: the recovery
card's six-item default view, crash-loop note and policy chip, selection-limit note, earlier-run
acknowledgement, busy lockout and error alert; the visual's sandboxed card, no-title state, the
three rejections and the relayed error line; both `Dark mode` stories enter dark with the in-canvas
toggle. It passes when the scoped spec runs are green and the contract gate exits 0 in both modes;
the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — both components, their helper modules, the palette mixin, both specs, the wiring spec,
the palette spec and both stories exist and behave as specified; the contract artifacts (`theme.ts`,
`.html`, `.scss`, READMEs, `@Dynamic()`, `IDecafComponent`, dark toggle, palette-only styling) are
missing, and the gen-ui visual is not compiled into the entry's dark palette.

## Baseline gates

At the planning tree (HEAD `a160d1df`, with the rows 4-6 slices mid-flight in the same checkout;
the scoped command selects only this spec's files):

- Scoped lib unit: `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 6 files, 58 tests passed (4.14 s): recovery card component 15, recovery card story 3, visual
  component 23, visual wiring 4, palette 10, visual story 3.
- `rtk proxy npm run lint` → `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the rows 7-8 assignment:
  `check-roadmap: 173 rows, 48 ported, 80 pending, 3 done, 5 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode; red in `--contract` mode before implementation by
  design (4 errors: both flat files still in place and neither folder exists). Commands and
  outputs: `evidence/index.md`.

## Complexity

**6/10** — two presentation-only components (627 and 263 lines) move into per-component folders and
are rebuilt on 25 + 5 theme slots with the harness-ui Tailwind palette and the gen-ui token
palette/dark mixin, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two new READMEs and
theme-contract spec assertions, while keeping every behavior, public symbol and data-testid and the
sandboxed-iframe security boundary intact; no route, persistence or public symbol change.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the gen-ui theme shape, the folder moves, the hook recovery and the `uid` inputs are
flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

Delivered 2026-12-16 on branch `newForAngularMigrations`, HEAD after this report's commit. Three
slice commits, staged by path only:

- `d22474b6` — S1, `DECAF-26 feat(harness-ui): move the recovery card to the component contract`.
- `ee9a48af` — S2, `DECAF-26 feat(gen-ui): move the visual renderer to the component contract`.
- `39071c4e` — S3, `DECAF-26 docs(specs): record the recovery card and gen-ui visual contract
  evidence` (this report, the evidence index, the harness entry README and the slice-3 gates).
- `dc22275` — cleanup, `DECAF-26 fix(harness-ui): drop the flat recovery card and gen-ui visual
  files`: the path-scoped S1/S2 commits excluded the staged deletions of the flat paths, so the
  removal and the refreshed code graph landed in their own commit; the delivered HEAD has only the
  new folders.

### What was built and why

- `HarnessRecoveryCardComponent` moved to `src/harness-ui/recovery/harness-recovery-card/` with the
  six contract artifacts: external `.html` (all 16 original data-testids plus the four stable hooks
  `recovery-title`, `recovery-row-list`, `recovery-row-title`, `recovery-row-error`), a `.scss` with
  only `:host { display: block; }`, `theme.ts` (`IHarnessRecoveryCardTheme` +
  `harnessRecoveryCardTheme`, 25 slots, Tailwind palette utilities with `dark:` counterparts and
  the `dcf-harness-recovery-card*` hooks), the spec and the README. The seven off-palette hex
  fallbacks (`#d4a72c`, `#9a6700` x4, `#cf222e` x2) and the `rgb(212 167 44 / 14%)` fallback are
  gone. `@Dynamic()`, `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`,
  `enableDarkMode`, `elementClass`) and the media-service dark effect were added; `OnPush` stayed.
  `titleId` is now `${uid()}-title`, so the generated per-instance id feeds both the DOM ids and the
  contract member. Behavior, inputs/outputs, computeds, methods, the helper imports from
  `../harness-recovery.types` and the `HarnessRecoveryDecision` alias are unchanged; the 15 tests
  were rewritten to the data-testid/role contract and extended in place with the 25-slot theme
  assertion, the `IDecafComponent` surface, the dark-palette reaction and a cross-card aria-id
  uniqueness assertion (still 15 tests, AC21).
- `GenuiVisualComponent` moved to `src/gen-ui/components/genui-visual/` with the six artifacts:
  external `.html` and `.scss` (the stylesheet starts with `@use "../genui-palette";` +
  `@include genui-palette.dark-palette;` and resolves every color through
  `--dsl-g-*` → `--decaf-*` / `--dcf-color-*`; the `#b42318` fallback is gone), `theme.ts`
  (`IGenuiVisualTheme` + `genuiVisualTheme`, the five published hooks byte for byte), spec and
  README. `@Dynamic()`, `IDecafComponent` and the dark effect were added; the sandbox, CSP, bridge
  validation, height clamp, error slice and localized rejection are untouched. `index.ts`,
  `genui.module.ts` and `genui-node.component.ts` import from the folder; `genui-palette.spec.ts`
  covers the component (10 → 11 tests). The 23 tests keep their count: the five slots, the
  `IDecafComponent` surface and the dark reaction were asserted inside existing cases (AC21).
- `src/harness-ui/README.md` names the recovery card among the `theme.ts`-converted components and
  keeps the remaining-inline parity statement true; `src/gen-ui/README.md` stays as-is (its visual
  renderer section remained true).
- Both story sets were kept unchanged: 8 recovery exports and 7 visual exports, each closing with
  `Dark mode` entering dark with the in-canvas toggle, and both module JSDoc characteristic
  enumerations stayed accurate, so no story edit was required.

### Deviations from the plan

- The folder moves broke two imports outside the plan's file list: `src/app/pages/harness/recovery/`
  `recovery.page.ts` and `recovery.page.spec.ts` imported the flat recovery-card path. Both were
  updated to the new folder path (minimal one-line edits), because the spec typecheck would
  otherwise fail.
- The theme-slot and `IDecafComponent`/dark proofs were woven into the existing test cases instead
  of adding new `it` blocks, to keep the exact test counts AC21/C21 name (15 and 23).
- The palette spec grew by one parameterized case (10 → 11), as `evidence/PROPOSALS.md` predicted.

### Difficulties

- The Storybook dev server in this shared checkout was started before the folder moves, so its
  console keeps requesting the two pre-move module URLs and logs 404s until that server restarts.
  The stories still render from the new modules (asserted below), so no second server was started
  and the already-running one was reused, per the live-reload rule.
- The `navigate-to` CSP console entries in the visual story come from the unchanged
  `visual-document.ts` document, not from this port.

### Flagged decisions raised by this run

DECISION FLAGGED FOR REVIEW: touching `src/app/pages/harness/recovery/recovery.page.ts` and
`recovery.page.spec.ts` (outside the plan's `## Files to change`) versus leaving the flat import
until a consumer migration — the moved class no longer exists at the old path, so the app page and
its spec would not compile; the change is one import path each and no behavior change.

### Changed files

```text
src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.ts   (moved, rewritten)
src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.html (new)
src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.scss (new)
src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts (moved, rewritten)
src/harness-ui/recovery/harness-recovery-card/theme.ts                            (new)
src/harness-ui/recovery/harness-recovery-card/README.md                           (new)
src/harness-ui/recovery/harness-recovery-card.component.ts                        (deleted after the move)
src/harness-ui/recovery/harness-recovery-card.component.spec.ts                   (deleted after the move)
src/harness-ui/public-api.ts                                                      (export path)
src/harness-ui/README.md                                                          (converted-list sentence)
src/app/pages/harness/recovery/recovery.page.ts                                   (import path)
src/app/pages/harness/recovery/recovery.page.spec.ts                              (import path)
src/gen-ui/components/genui-visual/genui-visual.component.ts                      (moved, rewritten)
src/gen-ui/components/genui-visual/genui-visual.component.html                    (new)
src/gen-ui/components/genui-visual/genui-visual.component.scss                    (new)
src/gen-ui/components/genui-visual/genui-visual.component.spec.ts                 (moved, rewritten)
src/gen-ui/components/genui-visual/theme.ts                                       (new)
src/gen-ui/components/genui-visual/README.md                                      (new)
src/gen-ui/components/engines/genui-visual.component.ts                           (deleted after the move)
src/gen-ui/components/engines/genui-visual.component.spec.ts                      (deleted after the move)
src/gen-ui/index.ts                                                               (export path)
src/gen-ui/genui.module.ts                                                        (import path)
src/gen-ui/components/genui-node/genui-node.component.ts                          (import path)
src/gen-ui/components/genui-palette.spec.ts                                       (component table row)
workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/REPORT.md
workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/evidence/index.md
```

### Gate results at the delivered HEAD

- Scoped lib unit: `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'`
  → `Test Files 6 passed (6)`, `Tests 59 passed (59)`: recovery card 15, recovery story 3, visual
  23, visual wiring 4, palette 11, visual story 3; exit 0.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`; exit 0.
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`; exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`;
  exit 0.
- Contract state: `check-recovery-genui-contract: rows 7 and 8 assigned to this spec`; exit 0.
- Contract gate: `check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green`;
  exit 0 (was red before the implementation by design).
- Parent roadmap: `check-roadmap: 173 rows, 48 ported, 78 pending, 3 done, 7 in spec, 37 excluded`;
  exit 0. The pending/in-spec counts moved because the rows 4-6 slices advanced in the shared
  checkout, not from this spec.

### Live scenario result

Prose only (no PNG, per `POLICY.md` 2026-12-16). The already-running Storybook dev server rendered:
`Components/Harness/Recovery Card` default (region with the policy chip, awaiting rows and actions),
`Dark mode` (enters dark, `dcf-palette-dark` on the root and on the component host, new
`border-s-warning-500` theme classes on the card); `Components/Gen UI/Visual` default (figure with
the `allow-scripts` frame and title), `Dark mode` (enters dark, host carries `dcf-palette-dark`,
`--decaf-surface-color` resolves to the dark gray token), `Invalid blank` (localized `role="alert"`
rejection, no iframe). Rows 7-8 stay `in spec entry-component-contract-port-recovery-card-genui-visual`
in the shared roadmap; closing flips them.
