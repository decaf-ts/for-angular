# Verification — entry component contract port, gen-ui social post and diagram

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `b32c0832`.
Reviewed commits: `73280d86` (S1 social post), `880e812e` (S2 diagram), `b32c0832` (S3 entry
README, report, evidence). Base `a4bfdd598f19ace13cb2e8500ef20e634f25ceeb`. No uncommitted change
in this spec's files at review time; the only uncommitted spec-relevant state is the shared
orchestrator roadmap batch described below. Sibling work in the same checkout (`80f277ee`
harness rail-shell, an in-flight gen-ui echart/map implementer) was not reviewed.

Evidence policy: `entry-component-contract-port-program/POLICY.md` (2026-12-16) — no screenshots;
the live scenario below is prose plus DOM/`getComputedStyle` probes, and no PNG was produced,
stored or indexed.

## Gates at the delivered HEAD

The reviewed head was exported with `git archive b32c0832` (or a detached worktree) so the sibling
edits in the shared checkout could not contaminate the run. Reviewer reran every command, one at a
time.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-social-post*.spec.ts' --include='**/genui-diagram*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)` / `Tests 38 passed (38)` (social post 12, diagram 8, social story 3, diagram story 3, palette 12) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract.mjs` | at committed `b32c0832`: 6 roadmap-row errors, exit 1; at the working tree with the orchestrator batch: `rows 104 and 110 assigned to this spec`, exit 0 | 1 / 0 |
| Contract (gate) | `node .../check-genui-social-diagram-contract.mjs --contract` | at committed `b32c0832`: same 6 errors, exit 1; at the working tree: `..., contract green`, exit 0 | 1 / 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | at head `173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0; working tree `48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 | 0 |
| Parent roadmap (`--contract`) | `node .../check-roadmap.mjs --contract` | `..., contract green`, exit 0 (both trees) | 0 |
| Relaxed neighbour gate | `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` | `rows 102-103 assigned to this spec`, exit 0 (both trees) | 0 |

The scoped run at the live working tree currently reports 39 tests because a concurrent sibling
added a `GenuiEchartComponent` row to `genui-palette.spec.ts` after this delivery; at the reviewed
head the count is 38, matching `evidence/index.md`.

## Committed tree vs working tree — roadmap rows

At the committed head `b32c0832` the shared roadmap was untouched: rows 104 and 110 read `pending`
in both `roadmap.md` and `evidence/inventory.tsv`. Exported-tree probe:

```
$ cd /tmp/<archive-of-b32c0832> && node .../check-genui-social-diagram-contract.mjs
ERROR roadmap row 104 status is 'pending', expected 'in spec entry-component-contract-port-genui-social-diagram'
ERROR roadmap row 104 spec is '', expected this spec
ERROR inventory row 104 status is 'pending', expected 'in spec entry-component-contract-port-genui-social-diagram'
ERROR roadmap row 110 status is 'pending', expected 'in spec entry-component-contract-port-genui-social-diagram'
ERROR roadmap row 110 spec is '', expected this spec
ERROR inventory row 110 status is 'pending', expected 'in spec entry-component-contract-port-genui-social-diagram'

check-genui-social-diagram-contract: 6 error(s)   (exit 1)
```

Zero component-contract errors; exactly the six roadmap-row errors the implementer predicted. The
uncommitted orchestrator batch in the working tree sets both rows (and only those rows for this
spec): 104/110 = `in spec entry-component-contract-port-genui-social-diagram`; 101 `excluded`;
102/103 keep `entry-component-contract-port-genui-gantt-schedule`; 105-109 `pending`/`ported`.
With that batch the gate is green in both modes.

**What the closing commit must stage:** the two shared files
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv`, i.e. the
orchestrator's in-flight batch that contains the rows 104/110 assignment (as `5125ab06` did for the
earlier rows). Without them the delivered commit fails the spec's own gate in both modes.

## Live scenario (prose only, no screenshot)

Reused the checkout's Storybook dev server on `:6006` (no second server started). Read from the
story DOM in this run (`getComputedStyle` + a 1x1 canvas to resolve `oklch()`/`color(srgb …)` to
sRGB, contrast computed with WCAG 2.2 relative luminance):

- `Components/Gen UI/Social Post` `Default` (light): white surface; a counter forced to
  `data-level="near"` computes 5.18:1, `over` 4.83:1.
- `Social Post` `Single`: one `data-genui-x-post` card, counter `22/280`, `data-level="ok"`.
- `Social Post` `LinkedIn`: the story play ran — the fold expanded (then "…see more" after the
  device switch), `data-device="mobile"`, Mobile `aria-pressed="true"`, fold note "First 133 of 316
  characters visible before “see more” on mobile (estimate…)".
- `Social Post` `Dark mode`: `dcf-palette-dark` on `<html>`, dark surface `rgb(30,41,57)`; counter
  states compute `ok` 6.79:1, `near` 2.83:1, `over`/`invalid` 3.04:1; `x-meta` 6.79:1, `x-name`
  14.04:1. The `near` value is the blocking finding below.
- `Components/Gen UI/Diagram` `Default`: `svg[role="img"]` with `aria-label="Release pipeline"`,
  title figcaption, 5 edges (`solid`, `accent`, `link`, `dashed`, `solid`) with labels, the
  `Cluster` zone, and all seven node categories.
- `Diagram` `Empty`: localized "Empty diagram", no svg, `data-variant="light"`.
- `Diagram` `Variants`: three figures, `light` / `dark` / `editorial`.
- `Diagram` `Dark mode`: dark canvas `rgb(16,24,40)`; main labels 16.98:1, sub/tag 6.45:1 on the
  node fills, edge labels 2.35:1 — the second blocking finding.
- `Diagram` `Node types` / `Long labels`: not re-opened by hand; their args and renders are pinned
  by `genui-diagram.stories.spec.ts` (green) and the galleries are covered by `Variants`/`Default`.
- Console: no errors raised by the two story sets (the i18n `useDefaultLang` deprecation warning
  and unrelated stale-server module errors belong to other entries).

390 px: the earlier implementer prose records no horizontal overflow; not re-measured here (layout
unchanged by this review).

## Code-reviewer skill

`code-reviewer` invoked (`SKILL.md` + `rules/universal.md` + `languages/typescript.md`), plus
`code_quality_checker.py` over both component folders.

- Quality: social post component 72/C (signals: `handleOf` complexity 11 — pre-existing; a
  "god class" with 26 methods — the presentation component's pre-existing public surface plus the
  mandated contract members; "magic numbers" 400/450/300/1000 — all inside `--dsw-static-*` token
  names and the permillage clamp, i.e. false positives), diagram component 100/A, both `theme.ts`
  100/A, diagram spec 92/A, social spec 66/D (long test file; test tables are exempt from the
  length signal).
- No `console.log`, `debugger`, `eslint-disable`, `@ts-ignore` or TODO in the changed files. `any`
  uses are confined to the story specs (`argsOf`, `metaArgs`), matching the existing gen-ui story
  spec precedent. No secrets, no SQL/shell, no new async or resource paths; the media sanitizer and
  sanitized attribute bindings are intact.
- Commit messages follow the repository owner rule (`DECAF-26 <type>(<scope>): …`, `Spec:` and
  `Status:` lines, no co-author lines); the graphify-out churn rides along from the pre-commit hook.
- The real findings of the review are the contrast regressions below; no additional code-smell
  finding survived the false-positive filter.

## Checks

| Check | Result | Proof used |
| --- | --- | --- |
| C1 social folder + six artifacts, flat files gone, four wiring files, spec path, no old import | pass (working tree) | contract gate both modes; folder listing; `grep -rn "renderers/genui-social-post" src tests` empty |
| C2 templateUrl/styleUrl, no inline template/styles, palette `@use`/mixin first | pass | contract gate; stylesheet head (`@use "../genui-palette";` line 1, `@include genui-palette.dark-palette;` line 3) |
| C3 public surface unchanged, no change-detection strategy, 9 behavior tests | pass | class diff vs base (body identical, contract members added); 12 social tests green |
| C4 39 social slots exposed and every slot walked through the DOM from the theme constant | **finding** (non-blocking, C4 claim not met) | theme has 39; probe: `xQuote`, `xQuoteText` are not referenced by `genuiSocialPostTheme.<slot>`/`'<slot>'` in the spec — 37/39 walked; the README and the coverage table claim all 39 |
| C5 zero off-palette hex/functional literal, token chain, no `src/lib` import | pass | contract gate; `grep` on `.ts/.html/.scss/theme.ts` leaves only `#fff` (allowed); no `src/lib` import |
| C6 avatar fills as `var(--dsw-static-*, var(--dcf-color-*))`, contrast >= 4.5:1 from the palette source, >= 6 fills | pass | spec test green; regex/extraction and contrast computed from `src/assets/theme/variables.scss` |
| C7 IDecafComponent, uid prefix, @Dynamic, elementClass on the root, dark toggle inside `untracked` | pass | contract gate; source; spec `exposes the IDecafComponent surface…` |
| C8 X/LinkedIn behavior, sanitizer, caps, data hooks, block dispatch | pass | 9 behavior tests green; template diff is a `class="…"` → `[class]="theme.…"` swap plus contract classes; live hooks present |
| C9 social story meta/exports/plays/3-test spec | pass | story file read; story spec 3 tests green; story ids `default/single/linked-in/dark-mode` in the live index; LinkedIn play ran |
| C10 social README sections | pass except the "every theme slot" sentence (see C4) | README read against AC 10 |
| C11 diagram folder + six artifacts, flat file gone, wiring, palette row | pass | contract gate; folder listing; grep |
| C12 templateUrl/styleUrl, palette first, 12 dark tokens | pass | contract gate; palette spec 12 tests include the diagram row |
| C13 public contract, `diagram-layout.ts` unchanged, no CDS, baseline still renders | pass | source diff vs base; `diagram-layout.ts` untouched; 8 diagram tests green |
| C14 10 diagram slots walked | pass | probe: no missing slot; spec walks 9 + `empty` |
| C15 palette-only, `styleFor` token expressions with `backend` fallback | pass | contract gate; spec `resolves every category…` |
| C16 IDecafComponent, uid prefix, @Dynamic, elementClass on the figure, dark toggle | pass | contract gate; source; spec |
| C17 variant, empty state, svg semantics, zones/edges/nodes, caps | pass | 8 diagram tests green; live Default/Empty/Variants |
| C18 diagram story meta/exports/JSDoc/Default play/3-test spec | pass | story diff; story spec 3 tests; live Default play state |
| C19 diagram README sections | pass | README read against AC 19 |
| C20 entry README additive naming | pass | `git diff` shows two additive paragraphs only |
| C21 evidence index records every gate with real output, no screenshot | pass | reruns match; committed-tree deviation documented in `evidence/index.md` |
| C22 rows 104/110 assigned, row 101 excluded, 102-103/105-109 outside, gates exit 0 at HEAD | **blocking** at the committed head (6 roadmap-row errors); pass at the working tree with the batch | gate outputs above; roadmap/inventory read in both trees |
| C23 scoped run 38 + lint + both typechecks | pass | gate table above |

Theme values: all 39 + 10 slot values are byte-for-byte the base class hooks (scripted comparison
of the base templates' hooks against `theme.ts`; every theme value appears in the delivered
template); no base `data-*` hook, `role` or `aria-*` binding was dropped.

## Blocking findings

### B1 — Dark-mode near-counter text drops below 4.5:1 (regression)

`src/gen-ui/components/genui-social-post/genui-social-post.component.scss:190-192` sets the
`near` counter ink to `color-mix(in srgb, var(--dcf-color-warning-shade) 70%, var(--dcf-color-contrast-black))`
with no dark-palette override. The light palette passes (5.18:1); the dark palette fails.

Proof at the head, live in the reused Storybook (`:6006`, social post `Dark mode`), reading the
computed colours and resolving them with a 1x1 canvas:

```
surface   oklch(0.278 0.033 256.848) -> rgb(30, 41, 57)
near ink  color(srgb 0.620392 0.367843 0) -> rgb(158, 94, 0)
contrast  near = 2.83   ok = 6.79   over = 3.04   invalid = 3.04
```

Required: 4.5:1 (frontend rule 7 and the flagged decision "near-counter color-mix ≥4.5:1"). The
base value `#c98a00` on the same dark surface is 4.98:1, so the change newly introduces the
failure in dark. The same probe on `Default` (light) gives `near` 5.18:1, `over` 4.83:1, so only
the dark branch regresses. Option: a `:host-context(.dcf-palette-dark)` override for the near ink
using a palette step that clears 4.5:1 on the dark surface.

### B2 — Diagram dark edge labels 2.35:1 on the new dark canvas

`src/gen-ui/components/genui-diagram/genui-diagram.component.scss:24-29,54-58` now compiles the
dark mixin (canvas `--decaf-surface-alt` = `--dcf-color-gray-9`) while
`.genui-diagram__edge-label` keeps the fixed `--dcf-color-gray-6`.

Proof at the head, live (`Components/Gen UI/Diagram` `Dark mode`):

```
svg background  oklch(0.21 0.034 264.665) -> rgb(16, 24, 40)
edge label fill oklch(0.446 0.03 256.802) -> rgb(74, 85, 101)
contrast  edge label = 2.35   main label = 16.98   sub/tag (node fill) = 6.45
```

Required: 4.5:1 for the 8 px edge label text. The base component had no dark palette of its own
(its dark surface reached it only through the `genui-node` ancestor's mixin); the change makes the
component render its own dark canvas, so this stylesheet now ships an unreadable caption ink in
dark for standalone consumers and for its own `Dark mode` story. Option: fall back through
`--dsw-alias-label-secondary` / `--decaf-muted-color` like the other diagram text.

### B3 — Committed head fails the spec gate on the shared roadmap rows (closing-commit staging)

The exported committed head `b32c0832` fails `check-genui-social-diagram-contract.mjs` in both
modes with the six roadmap-row errors quoted above; the working tree passes only because the
orchestrator's uncommitted batch is present. AC 22 requires both gates to exit 0 at the reviewed
HEAD. The closing commit must stage
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv` (the
batch that carries rows 104/110), then re-run both gate modes. No implementer code change is
involved; the shared files are outside this spec's writable scope.

## Notes (non-blocking)

1. C4 gap: the social spec walks 37 of the 39 theme slots. `xQuote`/`xQuoteText` render (the quote
   block appears in the behavior test) but are never asserted from `genuiSocialPostTheme`; the
   spec `it` name, the component README ("every theme slot through the DOM") and the coverage
   table say every slot. Probe output: `not walked in spec: xQuote, xQuoteText`. Add the two slots
   to the walk (cheap, and it should ride the same fix round as B1).
2. The theme-walk assertion cannot distinguish the `[class]="theme.<slot>"` binding from the
   literal hook class because the template keeps both (the accepted flagged decision); removing a
   binding alone would still pass the walk. Accepted for now; noted so the assertion is not read
   as binding proof.
3. Pre-existing dark contrast, worsened or unchanged by the palette conversion and outside this
   finding set: social `over`/`invalid`/summary danger ink 3.57:1 (base) → 3.04:1 (head) in dark;
   LinkedIn link ink 2.58:1 (base `#0a66c2`) → 2.19:1 (head `--dcf-color-info-shade`) in dark; the
   `near` ring stroke is 2.75:1 in light (base 1.9:1) — below the 3:1 non-text floor, though the
   numeric counter text carries the same information. The REPORT's "state inks … at or above the
   old ratios (one improvement, one equal)" is only true in the light palette. Worth a ticket or a
   dark override in the same round as B1.
4. The working-tree scoped run now reports 39 tests because a sibling added a `GenuiEchartComponent`
   row to `genui-palette.spec.ts`; excluded from this review. At the reviewed head the expected 38
   hold.
5. Reviewer did not edit `REPORT.md` (the task scoped reviewer writes to `evidence/` only); the
   reviewer token line is in this file and in the verdict.

## Flagged decisions

- Two components in one spec: accepted (disjoint product folders, shared wiring sequenced).
- Folder moves out of `renderers/`/`engines/`: accepted; `renderers/` is gone, `engines/` keeps the
  other engines, wiring and stories reconciled.
- Class-name theme slots (39 + 10) byte for byte + colours in token SCSS: accepted; scripted hook
  comparison above.
- Avatar fills as `var(--dsw-static-*, var(--dcf-color-*))`: accepted; the contrast test resolves
  the palette source and exercises 6+ fills; light and dark share the same solid fills.
- Diagram `TYPE_STYLE` stays local as token expressions with the `backend` fallback: accepted; all
  seven categories and the fallback asserted.
- No `GenuiModule` addition for the diagram: accepted; module diff only updates the social import.
- Existing diagram story kept and strengthened: accepted; `Default` play asserts aria-label and
  seven categories, story spec pins it.
- Row-104 neighbour-gate relaxation: accepted; the gantt-schedule gate still pins row 101
  `excluded` and accepts any valid row-104 status; it exits 0 at both trees.
- Sequential slices after rows 102-103: accepted; the gantt/schedule files, their spec folder and
  their wiring lines/README text are untouched by this delivery.
- Near-counter `color-mix ≥4.5:1`: **rejected in the dark palette** (B1); true in light only.
- Literal hook + theme binding: accepted; one class in the DOM; the assertion caveat is note 2.

## Tokens

- reviewer: not available (the harness exposes no token counter for this run)

# Review round 1 — fix re-review

Reviewed head `6ac4b491`; incremental commits `1718419c` (contrast fixes), `440ea9cc` (roadmap
reconciliation), `6ac4b491` (docs). Round-0 sections above are history; this section is the
current verdict. Everything was rerun on a clean worktree of `6ac4b491` (node_modules linked),
never on the shared checkout.

## Gates at the re-reviewed head

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-social-post*.spec.ts' --include='**/genui-diagram*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)` / `Tests 42 passed (42)` (social 12, diagram 8, stories 3 + 3, palette 16 — four sibling rows) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract (state) | `node .../check-genui-social-diagram-contract.mjs` | `rows 104 and 110 assigned to this spec` from the clean committed tree | 0 |
| Contract (gate) | `node .../check-genui-social-diagram-contract.mjs --contract` | `rows 104 and 110 assigned to this spec, contract green` from the clean committed tree | 0 |
| Parent roadmap | `node .../check-roadmap.mjs` | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |
| Parent roadmap (`--contract`) | `node .../check-roadmap.mjs --contract` | `..., contract green` | 0 |
| Neighbour gate | `node .../check-genui-gantt-schedule-contract.mjs` | `rows 102-103 assigned to this spec` | 0 |

The round-0 findings B1, B2 and B3 are fixed and verified: dark near ink 7.39, dark over/invalid
inks 5.40, LinkedIn dark link 12.03, diagram dark edge label 8.22, node labels 14.5-16.98 on the
constant pastel fills, focal label/tag 9.01 (dark) and 5.17 (light), input stroke 6.30 (dark) /
6.62 (light), near ring 5.18 (light) / 7.39 (dark); light near text 5.18, over 4.83; both gate
modes and the roadmap/neighbour gates are green from the committed head (rows 104/110 committed in
`440ea9cc`); the social theme walk now covers 39/39 slots (probe: none missing). The fix adds no
off-palette literal (contract gate green) and keeps the existing tests green.

## Sibling plot commit restoration

Checked, byte-identical. `git log --oneline -3 6ac4b491` → `6ac4b491`, `42970a98`, `7f222d0d`;
`git cat-file -p 42970a98` shows its original parent `7f222d0d` and timestamp; the amend artifact
`87666248` carried the plot slice plus this spec's `REPORT.md`/`evidence/index.md`, and
`git merge-base --is-ancestor 87666248 HEAD` reports it is **not** an ancestor. The mermaid-plot
spec's own `REPORT.md:273`/`evidence/index.md:127` name `42970a98` as its S2 commit, and that exact
object is on the branch — hash equality proves tree, parent and message are unchanged. The working
tree's plot files are clean (`git diff HEAD -- src/gen-ui/components/genui-plot src/stories/gen-ui/genui-plot.*`
empty), and `6ac4b491` touches only this spec's docs plus `graphify-out/`.

## New blocking finding

### B4 — LinkedIn over-limit note lost its error ink (introduced by `1718419c`)

The fix moved the fold-note `data-level="over"` colour to `color: var(--social-error-ink)`
(`genui-social-post.component.scss:360-363`), but the variable is declared on `.genui-social`
(the LinkedIn `<article>`), and the fold bar is an outside sibling inside `.genui-social__li-wrap`
(`genui-social-post.component.html:116-118` and `:172-186`). The custom property never reaches the
note, so `color` is invalid-at-computed-value-time and falls back to the fold bar's muted ink.

Proof at the head, live LinkedIn story (`:6006`), toggling the existing note to `data-level="over"`:

```
varOnArticle = "#dc2626"   varOnBar = ""   varOnNote = ""
barColor = oklch(0.551 0.027 264.364)
note before = oklch(0.551 0.027 264.364)
note after data-level="over" = oklch(0.551 0.027 264.364)   (unchanged, muted — not the danger ink)
```

At the previous head `b32c0832` the same rule declared
`color: var(--dsw-alias-state-error-primary, var(--dcf-color-danger))` directly, so the note
rendered in the danger ink (light `#dc2626`, contrast 4.83). The regression is in the incremental
diff and is not covered by the spec (the over-limit test asserts text only). Fix by defining the
state inks on the host (or on `.genui-social, .genui-social__li-wrap`), or by keeping the direct
danger declaration on the fold note. The dark variant has the same scope gap.

## Notes

- `backend` fill now drops the `--dsl-g-tint`/`--decaf-tint-color` chain in favour of the constant
  `--dcf-color-secondary-tint`, matching the other six categories; acceptable parity fix, but a
  consumer that themed `--dsl-g-tint` no longer sees it on this category.
- Everything else from round 0 remains as recorded (C4 now passes; the theme-walk limitation and
  the pre-existing dark contrast notes stay historical).

## Tokens

- reviewer: not available (the harness exposes no token counter for this run)
