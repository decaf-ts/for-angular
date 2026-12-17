# Verification — entry component contract port, primitives slice: badge and model

Reviewer run: 2026-12-16/17, worktree `.claude/worktrees/eccp-wave2`, branch
`spec/entry-component-contract-port-program`, base
`dee91418f5c6e20bacaaaa587503e409ababd522`, reviewed HEAD `497268fc`. Lane C paths only
(`src/primitives/**` and this spec folder); the sibling lanes' files were not reviewed. No
uncommitted change existed under the lane C paths at the reviewed HEAD.

Route: **spec** (the playbook is `refactoring`). Evidence policy `POLICY.md` (2026-12-16): no
screenshots produced, stored or indexed.

## Verdict

APPROVED — 0 blocking findings. Notes for the owner are listed below.

## Pin

- Base evidence (planner's recorded run, `evidence/index.md`): `✓ src/primitives/primitive-model.component.spec.ts (2 tests) 55ms` · `Test Files 1 passed (1)` · `Tests 2 passed (2)` · `Duration 739ms`.
- At HEAD the pin is settled per the `REVIEWER-PROMPT.md` override (no second worktree): the two
  `it(...)` blocks are byte-identical between
  `git show dee91418f5c6e20bacaaaa587503e409ababd522:src/primitives/primitive-model.component.spec.ts`
  and `HEAD:src/primitives/primitive-model/primitive-model.component.spec.ts`. Extraction of each
  block and string comparison printed `IDENTICAL` for both:
  - `renders the English fallback empty-state label without a translate service`
  - `resolves the empty-state label through the translate service when provided`
- Both blocks run green at HEAD inside the scoped run below (11 model tests include the two pins).

## Gates at the reviewed HEAD

One heavy job at a time, run from the worktree root.

| # | Command | Real output | Result |
| --- | --- | --- | --- |
| 1 | `npm run test:fast -- --include='**/primitive-badge.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-badge/primitive-badge.component.spec.ts (6 tests) 50ms` · `✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests) 121ms` · `Test Files 2 passed (2)` · `Tests 17 passed (17)` · `Duration 2.78s` | pass |
| 2 | `rtk proxy npm run lint` | `Linting "for-angular"...` · `All files pass linting.` · exit 0 | pass |
| 3 | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed | pass |
| 4 | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed | pass |
| 5 | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract.mjs` | `check-primitive-badge-model-contract: rows 95-96 assigned to this spec` · exit 0 | pass |
| 6 | `node .../check-primitive-badge-model-contract.mjs --contract` | `check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green` · exit 0 | pass |
| 7 | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded` · exit 0 | pass |

## Checks (checks.md)

| Check | Proof run | Result |
| --- | --- | --- |
| C1 badge folder + six artifacts, flat file gone, barrel path | contract gate (#6); `git ls-files src/primitives` lists `primitive-badge/` and no `primitive-badge.component.ts` | pass |
| C2 badge theme interface/constant, exactly `root`/`label`/`tone`, six tones as `Readonly<Record<PrimitiveTone, string>>` | contract gate (#6); source read of `theme.ts` and interface | pass |
| C3 badge selector/OnPush/`@Dynamic()`/`templateUrl`-`styleUrl`, signal inputs with defaults, `IDecafComponent`, media-service dark class, label gate | contract gate (#6) + badge spec (#1) | pass |
| C4 every slot and tone rendered; zero off-palette hex / functional colour / `color-mix` / inline template-styles / host metadata / relative `src/lib` import | contract gate (#6); `grep -rnE "console\.|debugger|TODO|FIXME|#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|color-mix\(" src/primitives/primitive-badge src/primitives/primitive-model` printed `clean` | pass |
| C5 badge spec proves slots/tones through the DOM via `expectSlotRendered`, label gate, defaults, members, dark toggle; README sections + scoped command | badge spec (#1); README read | pass |
| C6 model folder + six artifacts, both flat files gone, barrel path | contract gate (#6); `git ls-files --error-unmatch` on the flat paths fails (deleted) | pass |
| C7 model theme `root`/`divider`, `as const satisfies`, both bound | contract gate (#6); model spec (#1) | pass |
| C8 model selector/OnPush/`@Dynamic()`/`templateUrl`-`styleUrl`, `model` required, `title`/`subtitle`/`tone`, computed derivations without `ngOnChanges`, members, dark toggle, switch + empty branch | contract gate (#6); model spec (#1) | pass |
| C9 two pins kept unweakened + 9 new tests (projection order and `order` refinement, humanized label, kinds, hidden drop, heading precedence, surface passthrough, both slots, members, dark toggle) | pin comparison above; model spec (#1) | pass |
| C10 barrel same symbols from new paths; story unchanged with `Dark mode`; five sibling files byte-identical | contract gate (#6); `git diff dee91418..HEAD -- src/stories/primitives` empty; `git diff --quiet dee91418..HEAD -- <each sibling>` printed UNCHANGED for `types.ts`, `field-projection.ts`, `primitive-text.component.ts`, `primitive-stack.component.ts`, `primitive-surface.component.ts` | pass |
| C11 rows 95/96 `in spec entry-component-contract-port-primitive-badge-model` in `roadmap.md` and `evidence/inventory.tsv`, rows 94/97 outside; both gates exit 0 | gate #5, #6, #7; roadmap rows read directly (95/96 `in spec ...`, 94/97 `pending`); inventory rows read directly (95/96 `in spec ...`, 94/97 `pending`); `git log dee91418..HEAD -- workdocs/ai/specs/features/entry-component-contract-port-program/` printed no commit (this lane never edited them; the dirty state of those shared files belongs to the sibling lanes' working trees) | pass |
| C12 scoped run + lint + both typechecks; no app run/storybook build/build:lib required; no screenshot | gates #1-#4; `find <spec folder> -iname '*.png'...` printed nothing | pass |

## Test judgment (not only exit codes)

- Every slot proof uses `expectSlotRendered` reading the theme constants (no hardcoded class
  strings) and queries the rendered DOM.
- Badge: `Object.keys(primitiveBadgeTheme.tone)).toEqual(TONES)` pins six keys; the walk re-sets the
  `tone` input per tone, asserts the tone slot on the DOM and `data-tone`, so a missing/duplicate
  tone entry fails; the label gate is asserted absent (no input), absent (`''`) and present; the
  default `value`/`tone` and the member signals are asserted; the dark toggle flips on with the
  media stub signal and off with `enableDarkMode=false`.
- Model: the projection test pins exact names and kinds for the decorated fixture, which proves
  declaration order AND the numeric `order` refinement (`status` declared before `separator` sorts
  after it); the humanized label is asserted on a `@uiprop()` property (no `label`/`name`/`title`
  decoration, so the humanize branch is the only path); the hidden drop is asserted both on the
  projected list and on the rendered text, and it is non-vacuous because the projection drops only
  when `uiIsHidden` reports true; the heading test covers all three precedence levels; the surface
  passthrough sets `tone='accent'` and asserts `data-tone="accent"` plus title/subtitle content, so
  it fails without the flagged `[tone]` forwarding; the member test asserts `caller-class` lands on
  the `ngx-decaf-primitive-surface` element (the `elementClass` binding), not merely that the
  computed contains it; slots are proven on the surface (`block`, merged with `className`) and on
  the divider `<hr>`; the dark toggle uses the media stub in both directions.
- The two kept empty-state tests are byte-identical to the base and were not skipped.

## Contract items on the code

- Both folders hold the six artifacts; the flat badge component and the flat model component + spec
  are deleted (`git ls-files`); `src/primitives/public-api.ts` exports
  `./primitive-badge/primitive-badge.component` and `./primitive-model/primitive-model.component`.
- Signals only: no `@Input(`, no `ngOnChanges`; `@Dynamic()`, `implements IDecafComponent`,
  `ChangeDetectionStrategy.OnPush`, `templateUrl`/`styleUrl`, `NgxMediaService` toggle in both.
- Badge tone map is `Readonly<Record<PrimitiveTone, string>>` with the six tones; badge
  `dcf-primitive-badge`/`dcf-primitive-badge__label` hooks kept in the slot strings; model
  `dcf-primitive-divider` hook kept in the divider slot.
- Palette classes used by both themes resolve in `src/tailwind.theme.css` (`primary-50/300/500`,
  `success-50/500/700`, `warning-50/400/500/700`, `error-50/400/500/600`, built-in `gray`/`white`);
  the `dark` variant is keyed on `.dcf-palette-dark` in both compile entries (`src/tailwind.css:7`,
  `src/lib/tailwind.lib.css:14`), matching `AngularEngineKeys.DARK_PALETTE_CLASS` and the spec's
  assertion class.
- Deviation verified: `[tone]="tone()"` is forwarded to `ngx-decaf-primitive-surface` (AC8), proven
  by the passthrough test; `ngx-decaf-primitive-surface` declares `@Input() tone` and renders
  `data-tone`.

## Story and docs

- `src/stories/primitives/primitives.stories.ts` is untouched (empty diff against base), imports
  both components from `@decaf-ts/for-angular/primitives`, and keeps `Default`, `Empty`,
  `Badge tones` and the closing `Dark mode` entry.
- Both folder READMEs carry What it is, Consumer API, Gotchas and Spec, with the scoped
  `npm run test:fast` include.
- `evidence/index.md` records every gate command with real output; no screenshot was produced,
  stored or indexed. Storybook was not started (optional, prose-only policy).

## Code-reviewer skill findings

Run per `REVIEWER-PROMPT.md` (`code-reviewer` at `/home/demerson/.claude/skills/code-reviewer`,
`rules/universal.md` + `languages/typescript.md`), plus its deterministic analyzers:

- `code_quality_checker.py src/primitives --language typescript`: average 97.8/100; all reported
  smells are false positives (Tailwind shade numbers read as magic numbers in theme/class strings;
  a `long_function` misparse on the `decorated()` fixture; `primitiveTextOf` complexity sits in the
  byte-identical base file).
- `pr_analyzer.py` covers the whole shared branch (all lanes): its one "critical" (a hardcoded-secret
  heuristic in `src/charts/**`) and its commit-format notices belong to sibling lanes or to the
  repository's own `DECAF-26 <type>(<scope>)` title rule, which the generic checker does not know.
  Not lane C findings.
- Manual checklists: no secrets, no async/resource/exception surfaces (presentational components
  only), no `any`, no non-null assertions, no `==`, no floating promises, no `console`/`debugger`/
  `TODO`, no weakened or skipped tests. Library boundary respected (entry imports the root package
  and its own sibling modules; no `src/lib` relative import).

## Notes (not blocking)

1. The `--dcf-badge-*` / `--dcf-tone-*` / `--dcf-surface-border` custom-property theming API is gone
   (flagged decision 2). No consumer outside the story imports the entry, but any out-of-tree
   consumer that themed the primitives through those variables loses that path; the owner already
   has this flagged in `REPORT.md`.
2. `data-tone` is kept on the badge and surface elements but no component CSS consumes it anymore;
   it survives as a consumer hook only.
3. `primitiveModelTheme.root` is the single class `block`, so its `expectSlotRendered` proof is
   materially weaker than the divider's; the companion assertion that `caller-class` lands on the
   `ngx-decaf-primitive-surface` element is what really pins the binding.
4. The contract gate's neighbour check (rows 94/97 stay outside) inspects `roadmap.md` only, not
   `evidence/inventory.tsv`; rows 94/97 were confirmed `pending` in both files by manual read.
5. The implementer's token entries are `not available`, the allowed form when the harness exposes
   no usage; nothing was estimated.

## Token report (reviewer)

- input: not available
- output: not available

The harness of this review run exposes no usage counters; no value was estimated.

## STATUS

STATUS: DONE
