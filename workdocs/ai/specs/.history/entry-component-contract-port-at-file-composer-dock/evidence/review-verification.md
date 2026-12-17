# Review verification — lane D (files): at-file composer and dock

Reviewer run 2026-12-16/17 in `.claude/worktrees/eccp-wave2`, branch
`spec/entry-component-contract-port-program`, base `dee91418`, lane D commits `e7f8bfd9`
(S1 dock) and `99b0fd7f` (S2 composer), reviewed HEAD `99b0fd7f` (no uncommitted change in
`src/files/**` or `src/stories/files/**`).

Read directly: `REPORT.md`, `REVIEWER-PROMPT.md`, `plan.md`, `checks.md`, `evidence/index.md`,
`POLICY.md` (entry-component-contract-port-program), the contract gate
`check-at-file-composer-dock-contract.mjs`, and the whole diff
`git diff dee91418..HEAD -- src/files src/stories/files` plus the two lane commits themselves.
Lane boundary: other lanes' commits (charts `e329bf4f`/`ac45a540`, agent `0ec50efc`/`5a8e0431`,
primitives `098955c9`/`497268fc`), their uncommitted spec files and the shared
`roadmap.md`/`evidence/inventory.tsv` orchestrator edits are out of review.

## Gates at the reviewed HEAD (reviewer rerun, one heavy job at a time)

| Gate | Command | Output at HEAD |
| --- | --- | --- |
| S1 scoped run | `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-dock.stories.spec.ts'` | `Test Files 2 passed (2)` / `Tests 12 passed (12)`, 3.61 s, exit 0 |
| S2 scoped run (pin) | `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-composer.component.spec.ts' --include='**/at-file-dock.stories.spec.ts' --include='**/at-file-composer.stories.spec.ts'` | `Test Files 4 passed (4)` / `Tests 34 passed (34)` (dock 9, composer 19, dock story 3, composer story 3), 3.96 s, exit 0 |
| Whole files area | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | `Test Files 9 passed (9)` / `Tests 90 passed (90)`, 4.08 s, exit 0 (base was 8 files / 78 tests; +3 story spec, +4 dock, +5 composer) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no diagnostics, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no diagnostics, exit 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs` | `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec`, exit 0 |
| Contract (gate) | same, `--contract` | `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully`, Vite built in 24.23 s, exit 0 |
| Shipped CSS freshness | `npm run check:lib-css` | **exit 1** — `FAIL src/assets/core.css (committed 217668 bytes, fresh 217785 bytes)`; wave-level, see note N1 |

The recorded `evidence/index.md` lines reproduce at the head (counts identical; only wall-clock
times differ). Story index of the built Storybook (`dist/storybook/for-angular/index.json`)
contains `libraries-files-at-file-composer--{default,running,disabled,backend-unavailable,settings,dark-mode}`
and `libraries-files-at-file-dock--{default,disabled,no-mentions,dark-mode}`.

## checks.md rows (C1-C20)

| Check | Result | Basis |
| --- | --- | --- |
| C1 dock six artifacts + barrel export | pass | contract gate (`--contract`), `src/files/index.ts` unchanged |
| C2 `templateUrl`/`styleUrl`, no inline/host/CDS, selector+3 inputs+2 outputs+pipe | pass | gate + head source + dock spec |
| C3 dock theme `IAtFileDockTheme`/`atFileDockTheme` `as const satisfies`, 4 slots with hooks+utilities+dark pairs, every slot DOM-proven | pass | gate + `atFileDockTheme` + spec `expectSlotRendered` walk |
| C4 zero off-palette hex/functional/color-mix/`--gx-*`; `.scss` only `:host` | pass | gate scan + `.scss` is 3 lines |
| C5 `IDecafComponent` six members, uid prefix, `@Dynamic()`, root `elementClass()` | pass | source + spec `isSignal`/DOM assertions |
| C6 dark palette from media signal inside `untracked`, `enableDarkMode:false` removes | pass | source + spec dark test |
| C7 five dock behaviour tests unweakened + a11y hooks | pass | diff: no assertion removed (only the `TestBed.configureTestingModule` line replaced by the provider block); specs green |
| C8 dock README sections + Testing include | pass | README read; gate checks sections and `**/at-file-dock.component.spec.ts` |
| C9 dock story meta + 4 exports + `enterDarkMode()` + story spec intact | pass | story head + index ids; story spec untouched in the diff; 3 tests green |
| C10 composer six artifacts + barrel export | pass | gate, barrel unchanged |
| C11 `templateUrl`/`styleUrl`, no inline/host/CDS, selector+5 inputs+5 outputs+4-child imports | pass | gate + head source + spec |
| C12 composer theme 4 slots, hooks+utilities+dark pairs, root/surface on mount, picker with `@` query, error with failing settings | pass | theme + spec tests (`@sr`; `flush(..., 500)`) |
| C13 zero off-palette literals; mermaid diagram kept without the init line; `.scss` only `:host` | pass | gate scan; head JSDoc lines 159-180: `sequenceDiagram` present, `%%{init: ...}%%` removed; `.scss` 3 lines |
| C14 `IDecafComponent`, uid prefix, `@Dynamic()`, root `elementClass()` + `(paste)` kept | pass | source + HTML head + spec |
| C15 dark on/off | pass | source + spec dark test |
| C16 fourteen composer behaviour tests unweakened + children + `role="alert"` | pass | diff: zero removed assertion lines in the composer spec (only additions); 19 tests green |
| C17 composer README sections + Testing include | pass | README read; gate |
| C18 composer story 5 stories + `fn()` on 5 outputs + closing dark + story spec + storybook build | pass | story head + story spec + index ids + build exit 0 |
| C19 rows 123/124 reserved (assignment in checkout / `pending` in clean worktree), row 125 outside, both gates green | pass | roadmap rows 157-159: 123/124 `in spec entry-component-contract-port-at-file-composer-dock`, 125 `pending`; gates exit 0 in both modes |
| C20 S2 pin, lint, both typechecks green; evidence/index.md records the gates | pass | reruns above; evidence table matches (note N3 on the typecheck wording) |

## Contract items on the code

- Both folders carry the six artifacts (`component.ts/.html/.scss/theme.ts/README.md/spec`).
- Themes: exactly four slots each, legacy hook classes inside the slot strings, `as const
  satisfies I<...>Theme`, palette utilities with `dark:` counterparts; Tailwind generates all of
  them (fresh sheet probe: `dark:bg-white/[0.03]`, `dark:border-gray-700`, `dark:text-error-400`,
  `dark:focus-visible:outline-primary-400`, `max-w-72`, `text-ellipsis`, `z-20`,
  `bottom-[calc(100%+0.35rem)]`, `px-[0.15rem]`, `px-[0.3rem]`, `py-[0.1rem]`, `leading-none`,
  `text-[0.9rem]`, `focus-visible:outline-solid` all present).
- Templates bind `[class]="elementClass()"` on the root and `[class]="theme.<slot>"` for the
  rest; `role="group"`/translated label/`data-*` and `role="alert"` kept.
- Both classes: `@Dynamic()`, `implements IDecafComponent` (`composer: IDecafComponent, OnInit`),
  `templateUrl` + `styleUrl`, no inline `template`/`styles`/`host`, no `ChangeDetectionStrategy`;
  media effect toggles `AngularEngineKeys.DARK_PALETTE_CLASS` (`dcf-palette-dark`) inside
  `untracked`, identical to the delivered analog `harness-file-preview.component.ts:386-391`.
- `.scss` files hold only `:host { display: block; }`; the class strings moved into `theme.ts`
  (dock: flex/gap/padding, pill row, truncating path, error remove, focus outlines; composer:
  column layout, relative surface, absolute picker, error paragraph). The error slot keeps the
  `0.2rem` top margin: `m-0` (CSS offset 14875) precedes `mt-[0.2rem]` (16360) in the generated
  sheet, so `margin-top` wins as before.
- `src/files/index.ts` exports both classes from the same paths; no `src/app`/`src/lib` consumer
  of the files components (`grep` empty). `NgxMediaService` import style matches the analog spec.
- JSDoc: class summaries updated for the theme/media behaviour, `theme.ts` fully documented
  (`@module`, `@interface`, `@const`, `@type`, `@memberOf`), both READMEs document the consumer
  API, DOM contract, behaviour, gotchas and the scoped Testing command; story module JSDoc updated
  for the dark entry. No doc line still describes the removed `.scss` rules or the old decorator.

## Test judgment (would each new assertion fail if its claim were false)

- Dock: all four slots have distinct token sets; dropping a slot binding or renaming a hook drops
  the DOM match; the empty-state test derives its selector from `atFileDockTheme.root`; the
  `IDecafComponent` test uses `isSignal` plus a DOM join assertion, not `toBeDefined`; the dark
  test toggles the media signal and asserts the host class on and off.
- Composer: the picker slot is asserted only after an active `@sr` query opens `pickerOpen()`, and
  the error slot only after a flushed `500` on `GET /files/settings`; root/surface render on
  mount; the surface test is a real DOM walk over the theme string.
- Existing coverage: diff of both component specs shows a single removed line (the dock
  `TestBed.configureTestingModule` call, replaced by the provider block); every base assertion
  survives; `expect(` density grows 12→27 (dock) and 38→50 (composer). Composer error-branch
  suites re-configured inside the tests also receive the media provider, so no suite drifts.

## Stories

- Composer dark story decision (`frame: false`) is correct per `decaf-angular-storybook` SKILL.md
  lines 160-176: a framed card around a component that paints its own surface is a defect, and the
  composer wraps the chat surface. The dock dark story keeps the framed card (dock of pill rows =
  sample-component class) and only switches its decorator to `enterDarkMode()`; render block
  identical to base.
- Composer story wires the five outputs with `fn()` in the meta args and closes with `Dark mode`
  through `enterDarkMode()` + in-canvas toggle (`DcfThemeToggleButtonComponent` added to the story
  metadata imports). The new story spec asserts the meta, every story, the spies, the `Settings`
  name and the dark entry; the dock story spec is untouched.

## Code-reviewer (universal + typescript rules)

- No blocking correctness, security, async, resource or exception finding: no user input reaches
  markup unsafely (template interpolation is escaped), no secret, no floating promise introduced,
  the two `subscribe` calls and `fail()` are untouched base code.
- Notes: the new `at-file-composer.stories.spec.ts` uses an `argsOf(story: unknown): any` helper —
  same pattern as the existing dock story spec and the only practical access to Storybook story
  objects; no decaf/type-safety violation (package boundaries respected, tests cover the changed
  behaviour).

## Notes (non-blocking)

1. **N1 — `npm run check:lib-css` is red at the head, wave-level.** `FAIL src/assets/core.css
   (committed 217668 bytes, fresh 217785 bytes)`; the other two assets are `ok`. Lane D's own theme
   strings are NOT missing from a fresh build: a reproduction build
   (`node_modules/.bin/tailwindcss -i src/lib/tailwind.lib.css -o /tmp/.../core.css --minify`,
   exit 0, 217785 bytes, the exact fresh size) contains `.bottom-[calc(100%+0.35rem)]`,
   `.px-[0.15rem]`, `.px-[0.3rem]`, `.py-[0.1rem]` and every dark/arbitrary utility above; the
   fresh-vs-committed delta also carries other lanes' classes (removed `--gx-code-*` utilities,
   `.bg-gray-900/45`, `.opacity-75`, `text-*-300`). Per the lane dispatch this is the shared
   generated file the orchestrator regenerates once at the wave head (`npm run build:lib-css` +
   commit `src/assets/core.css`); not a lane D blocking finding.
2. **N2 —** `plan.md`, `checks.md`, `prompt-frontend.md` and the contract gate are untracked in the
   spec folder; only `REPORT.md` and `evidence/index.md` were committed in `99b0fd7f`. The gate
   that proves the delivery must be committed with the wave; sibling lanes share the pattern.
3. **N3 —** `evidence/index.md` records the typechecks as `TypeScript: No errors found`; raw
   `npx tsc` prints no diagnostics and exits 0. Gate result reproduced; wording only.
4. **N4 —** Storybook dev-server visual check not performed: no server answers on 6006 or 8110;
   the static Storybook build compiled both story sets and the index confirms every story id
   (POLICY 2026-12-16: no screenshot, prose only).
5. **N5 —** The `decaf-angular-storybook` skill lists "docks" among surface components while the
   dock dark story has always used the framed card; unchanged by this delivery (only the decorator
   moved), worth one owner check in a later slice.
6. **N6 —** The worktree carries concurrent sibling-lane churn (the primitives lane's `REPORT.md`
   changed during this review); all reruns above were executed after it settled and are clean.

## Tokens

- reviewer: not available (this harness exposes no token counters for the run)

## Verdict

APPROVED — 0 blocking findings.
