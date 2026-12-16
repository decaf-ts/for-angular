# Verification — entry component contract port, harness-ui slice (command palette and breadcrumb)

Reviewer run 2026-12-16, branch `newForAngularMigrations`. Reviewed delivery: commits
`b8c4c08e` (palette), `a303307b` (breadcrumb) and `bac082ad` (entry README, evidence,
`REPORT.md`) with base `373599a2a60a24922339c8b48e336c26357522dc`. The shared checkout kept
receiving sibling commits during the review (HEAD advanced to `6c6ae495`); `git diff bac082ad --
src/harness-ui/command-palette src/harness-ui/shell/harness-breadcrumb
src/stories/harness-ui/harness-command-palette.stories.ts src/app/pages/harness/command-palette`
is empty, so every product file of this delivery is identical to the reviewed head. Only the
sibling-owned lines of `src/harness-ui/public-api.ts` moved. The cheap gates were re-run at the
current shared tree at 09:23Z and stayed green.

Evidence policy `POLICY.md` (2026-12-16) applied: no screenshot was produced, saved or indexed.

## Live scenario (prose, no screenshot)

Storybook dev server reused on port 6006 (single server, never restarted while sibling edits
were in flight) and the app dev server on port 8110.

- `Components/Harness/Command Palette` (`Default`): dialog rendered at `top: 48px`, `z-index:
  1001`, `width: 640px`, `max-height: 560px`, radius 14px, white surface, gray-900 text,
  gray-200 border; backdrop fixed at `z-index: 1000` with `background: rgba(0,0,0,.4)` and
  `aria-hidden="true"`; search input `role="combobox"` focused with `aria-controls` and
  `aria-activedescendant` pointing at the uid-derived list/option ids
  (`dcf-harness-command-palette-<value>-list`, `...-option-<i>`); the active row rendered the
  brand pair (`bg-primary-50`, `text: rgb(91,46,204)`); typing `chat` filtered to
  `New Ops session`; typing a no-match term rendered the empty item with
  `No matching commands` and a null `aria-activedescendant`; `End`/`Home` moved the active
  option to the last/first; `Escape` closed the dialog.
- `Closed` story: `Ctrl+K` on the document opened the palette and focused the input; a
  `pointerdown` on the backdrop closed it.
- `Disabled command` story: the option carried `aria-disabled="true"` with
  `opacity: 0.45` and `cursor: not-allowed`; `Enter` and a click did not close the palette or
  select the command.
- `Dark mode` story: `html.dcf-palette-dark` with `color-scheme: dark`; dialog gray-900
  surface, white text, gray-700 border; active row `dark:bg-primary-500/[0.12]` with the dark
  primary text; input dark surface `dark:bg-white/[0.03]` and dark focus border.
- Demo page `/harness/command-palette` on 8110: the trigger button opened the palette and
  focused the input, the query filtered to one option, a `mousemove` on another row moved the
  active option, `Enter` closed the palette and the status text read
  `Selected command: New Ops session`.
- `Components/Harness/Breadcrumb` (`Default`): labelled `nav` (`aria-label="Breadcrumb"`), 13px
  ordered list, two anchors with `href`, `max-width` 18ch, 6px radius, `padding: 2px 4px`, muted
  gray text, one `<span aria-current="page">` current item and two `aria-hidden` `/` separators;
  a link click had `defaultPrevented: true` and the URL did not change. `Buttons`: both entries
  rendered as `<button type="button">`, borderless, transparent, inherited font, no underline.
  `Single item`: one item, current span, no separator. `Empty`: nav and empty list, no items.
  `Long content`: four links and four separators, the current item truncated at 32ch with
  ellipsis. `Dark mode`: gray-400 links/separators and white semibold current text with
  `color-scheme: dark`.
- Transient note: twice during the review a story iframe failed to import through the barrel
  (`harness-rail.component.ts`, then `harness-shell.component.ts` 404) while the sibling rail/shell
  implementer was moving those files in the same checkout; after the move settled the stories
  rendered and every state above was observed. The 1 console error seen on the `Closed` story is
  Storybook's own `focusInInput` handler reacting to a synthetic `document` keydown, not the
  component.

## Checks

| Check | Result |
| --- | --- |
| C1 palette artifacts, external template/styles, host-only `.scss` | pass — six artifacts present; `templateUrl`/`styleUrl`, no inline template/styles/host; `.scss` is only `:host { display: contents }`; contract gate `--contract` green |
| C2 theme shape, 11 slots, `dcf-` hooks, `optionActive` repeats `option`, spec walks the DOM | pass — `IHarnessCommandPaletteTheme` + `harnessCommandPaletteTheme` (`as const satisfies`); programmatic check: all 15 `option` tokens are contained in the 20 `optionActive` tokens, the extra tokens are only the `--active` hook and the active colour pair; spec `expectSlotRendered` walks all 11 slots from the theme constant (the `empty` slot after a no-match query) |
| C3 preserved public surface, OnPush, JSDoc, 10 behavior tests | pass — selector, 4 inputs with defaults, `open` model, 2 outputs, `query`/`activeIndex`, `listId`, `filtered`/`activeDescendant`, 9 methods, private `matches`, `OnPush` and JSDoc kept; the 10 behavior tests are the base tests with testid selectors plus the active-slot assertion |
| C4 palette-only colours, no `color-mix`/alias/Canvas family/hex/`is-active`/relative `src/lib` import, text-field focus pattern, geometry | pass — grep and contract gate found none of the forbidden tokens in `.ts/.html/.scss/theme.ts`; every slot carries palette utilities with `dark:` counterparts (`bg-black/40` backdrop follows the `harness-rewind-confirm` analog precedent); focus pattern, option `focus-visible` outline and exact geometry present |
| C5 roles/aria wiring, uid-derived ids, module counter gone, 9 testids | pass — template keeps dialog/combobox/listbox/option wiring and all aria attributes; `listId` computed over `uid()`, `optionId(i)` = `` `${uid()}-option-${i}` ``; live DOM showed both ids from the instance uid and no module counter remains; 9 testids render |
| C6 behavior preservation | pass — the toggle, focus/query lifecycle, arrows with wrap, Enter, disabled guard, click/mousemove/backdrop close, filter and empty label are unchanged in code; the suite proves arrows with wrap, Enter, disabled guard, click, filter, empty label and the dismissal paths, and the live scenario additionally exercised `Home`/`End`, `mousemove` and the backdrop close (see note 2) |
| C7 `IDecafComponent`, `@Dynamic()`, dark toggle in `untracked` | pass — all members present with the generated `uid` default; `@Dynamic()`; effect toggles `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`; spec proves the surface and reaction |
| C8 consumers re-pointed, story 9 exports + Dark mode, demo page untouched | pass — spec/testids, palette plays on testids, story spec unchanged, demo page spec selector-only re-point (`+9 -7`), `command-palette.page.ts/.html` not in the diff |
| C9 palette README | pass — What it is, Consumer API, Behavior contracts, Data-testid contract, English defaults, Gotchas, Spec with the scoped command |
| C10 breadcrumb folder, flat files gone, `public-api.ts:3`, palette line unchanged | pass — six artifacts in `shell/harness-breadcrumb/`; flat `.ts`/`.spec.ts` deleted; `public-api.ts:3` is the folder export and line 4 is unchanged; contract gate enforces both |
| C11 breadcrumb external template/styles, host-only `.scss` | pass — `templateUrl`/`styleUrl`, no inline template/styles/host; `.scss` is only `:host { display: block; min-width: 0 }` |
| C12 breadcrumb theme, 6 slots, `dcf-` hooks, DOM walk | pass — interface + const (`as const satisfies`); all 6 slots walked through the DOM from the constant |
| C13 breadcrumb public surface, OnPush, JSDoc, 6 behavior tests | pass — selector, `items`/`label` defaults, `navigate` output, `select`, `OnPush` and JSDoc kept; the 6 base behavior tests kept verbatim apart from testid selectors |
| C14 breadcrumb palette-only colours, focus outline, geometry | pass — no forbidden token; muted, hover, current and focus pairs per the plan; 0.8125rem list, 18ch/32ch caps, 0.375rem radius, 0.25rem gaps, `px-1 py-0.5`; live computed styles match |
| C15 aria, link/button/current branches, separators, 6 testids | pass — template and live DOM: labelled nav, anchor vs `<button type="button">`, `<span aria-current="page">`, separators between items only; `select` prevents default (live `defaultPrevented: true`) and emits `navigate` (unit) |
| C16 breadcrumb `IDecafComponent`, `@Dynamic()`, dark toggle | pass — all members, decorator, effect in `untracked`; spec proves surface and reaction |
| C17 consumers | pass — moved spec selects testids and keeps the 6 behavior tests; breadcrumb story and story spec unchanged (empty diff since base); no file imports the flat path (contract gate walks `src`) |
| C18 breadcrumb README | pass — all required sections, English `label` default, no translation key |
| C19 entry README additive | pass — commit `bac082ad` adds exactly the two component lines; the remaining-inline statement stays true |
| C20 evidence index | pass — every gate command recorded with output matching the reviewer runs |
| C21 roadmap rows and gates | pass — rows 89/90 read `in spec entry-component-contract-port-harness-command-palette-breadcrumb` in `roadmap.md` (status + spec) and `evidence/inventory.tsv` (status); row 88 stays the workspaces-page spec's; rows 91/92 belong to the sibling rail-shell spec; both gate modes exit 0 |
| C22 suites and type checks | pass — scoped lib run 4 files / 29 tests, app suite 75 files / 439 tests, lint clean, both typechecks exit 0 (commands and outputs below) |

## Gates at the reviewed head

| Command | Output |
| --- | --- |
| `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'` | `Test Files 4 passed (4)`, `Tests 29 passed (29)` (palette 14, breadcrumb 9, stories 3 + 3), 5.41 s, exit 0 |
| `npm run test:fast -- --include='**/shell/harness-breadcrumb.component.spec.ts'` (the flat glob `checks.md` still names, with the same four includes) | `Test Files 3 passed (3)`, `Tests 20 passed (20)` — the moved spec is no longer matched; see note 1 |
| `npm run test:app` | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, 22.47 s, exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, `spec types exit 0` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, `lib types exit 0` |
| `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs` | `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec`, exit 0 |
| same command `--contract` | `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green`, exit 0 |
| `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0 |

## Code review (`code-reviewer` skill)

Checklist applied: universal security/async/resources/exceptions/performance rules and the
TypeScript rules (no `any`, no unjustified non-null assertions outside tests, no `var`, no
floating promises, no `innerHTML`/`eval`, no open listeners, no secrets). Findings: none
blocking. The diff is a structural port: the behavior stays in the classes, the looks move to
`theme.ts`, the ids move to `uid()`, and no new abstraction or dependency is introduced. The
`optionActive` slot repeats every base `option` token (verified programmatically) and the
template applies exactly one of the two through a ternary, so the variant never coexists with
the base (`[ngClass]` mutual exclusion) and no two colour utilities compete.

## Flagged decisions

- `option` inherits the dialog text pair; `optionActive` repeats the base and adds the brand
  pair — accepted: repeating `text-gray-900 dark:text-white` on `option` would put two text
  utilities on the active row and let compiled order decide. Verified: all base tokens are
  repeated, the active row renders the brand pair in light and dark.
- Demo page spec selector re-point — accepted: selector-only diff, page untouched, app suite
  green, and the demo page exercised live on 8110.
- `graphify-out/` staged by the repository pre-commit hook into all three commits — accepted as
  flagged; no product file outside the delivery list was touched.

## Notes (non-blocking, planner follow-up)

1. `checks.md` still names the pre-move flat spec path in its `Run unit-lib` command and in the
   C11/C12/C13/C16/C17/C22 proofs (`**/shell/harness-breadcrumb.component.spec.ts`). That glob
   now matches 3 files / 20 tests; the intended 4 files / 29 tests need
   `**/shell/harness-breadcrumb/harness-breadcrumb.component.spec.ts`, which is what
   `evidence/index.md` and this verification used. The criterion is right and the implementation
   passes it; the proof path is stale and should be corrected in `checks.md` by the planner (the
   implementer and reviewer must not edit `checks.md`).
2. C6 says Home/End, mousemove activation and backdrop close are "preserved by the 10 behavior
   tests"; those three gestures were already untested at the base and the 10 tests were kept
   verbatim. The behavior is preserved in code and was exercised in the live scenario, but the
   check's wording overstates the automated proof.
3. AC 4's "every colour carries a `dark:` counterpart" has one deliberate exception, the
   `bg-black/40` backdrop, which follows the `harness-rewind-confirm` analog and the frontend
   prompt's explicit mapping; a scrim is identical in both modes.

## Verdict

`APPROVED` — no blocking finding. All 22 checks pass on the real surface, both contract-gate
modes and the roadmap gate are green, the live scenario matches the claimed states, and the two
notes above concern `checks.md` wording/paths, not the delivery.

## Tokens

- reviewer: not available
