# Review evidence at HEAD — entry-component-contract-port-harness-ui

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, HEAD `8de66f55`, base
`77b8118acaf6ce22340a949f0a91ba0490ec0b5d`. Reviewed commits `f49efa4e` (component contract) and
`8de66f55` (story/evidence/spec close). No code was changed by this review.

## Gates rerun at HEAD

| Check | Command | Output |
| --- | --- | --- |
| C20 scoped unit | `npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'` | `Test Files 3 passed (3)`, `Tests 48 passed (48)`, 5.71 s rtk runner; component spec 16 tests, model spec 29, story spec 3 |
| C21 lint | `rtk proxy npm run lint` | `All files pass linting.` |
| C22 spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| C22 lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| C1/C3/C5/C12/C14/C15/C18 contract | `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs --contract` | `check-harness-contract: row 3 assigned to this spec, contract green`, exit 0 |
| C18 contract-state | `node .../check-harness-contract.mjs` | `check-harness-contract: row 3 assigned to this spec`, exit 0 |
| C18 parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 125 pending`, exit 0 |

Hex scan of `.ts`/`.html`/`.scss`/`theme.ts` in the component folder: no `#rrggbb` values. No relative
`src/lib` imports. `session-activities-model.ts`, `public-api.ts` and the story file are unchanged by
this task's two commits (diff stat: only the component folder, entry README and this spec folder,
plus the mandated graphify refresh).

## Live scenario at HEAD (Storybook on port 6006, reused)

Shots saved as `review-head-session-activities-light.png` and `review-head-session-activities-dark.png`
in `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/` (git-ignored).

- `components-harness-session-activities--default`: group renders, `aria-expanded="true"`, total badge
  `4`; click collapses (`aria-expanded="false"`, section node removed), click expands; keyboard Space
  toggles too. Focus ring computes `outline-width: 2px`, `outline-style: solid`,
  `outline-color: rgb(91, 46, 204)` (primary-500); toggle height exactly `24` px; font inherited
  (`Inter`, 11 px) through Tailwind preflight.
- `--statuses`: 7 items, dots resolve to palette colors: attention `rgb(255,164,32)` (warning-500),
  running `rgb(91,46,204)` (primary-500), waiting gray-400, done `rgb(0,191,165)` (success-500),
  failed `rgb(220,38,38)` (error-500), canceled/inactive gray-300.
- `--uncounted`: section renders, no section badge, no total badge.
- `--empty` and `--hidden-sections`: no `data-testid="session-activities"` node.
- `--dark-mode`: documentElement and the component host both carry `dcf-palette-dark` (media-service
  effect), root background computes to `oklab(... / 0.03)`, toggle text dark gray-400; in-canvas theme
  toggle present and flips back to light, after which the host class is removed and the card returns
  to white.

## Check-by-check

C1-C15, C18-C22: pass (commands above; spec files read and assertions judged against their
criteria: every slot and every dot key asserted through the DOM, seven status keys through a
translate stub and seven literal fallbacks without one, ordering by `order` then `key`, data-testids,
empty/disabled/uncounted rules, `IDecafComponent` surface, dark-palette reaction). C16: pass (four
indexed shots exist, git-ignored, indexed with claims in `evidence/index.md`). C17: pass (index
records unit, lint, spec typecheck, lib typecheck with exit status). C19: pass (entry README names
the session activities screen among the three converted screens; the two named folders exist at HEAD).

Flagged decisions: 24 px (`min-h-6`) toggle accepted (WCAG 2.2 2.5.8, measured 24 px); `dcf-` hook
prefix accepted (`decaf-angular-styling` mandates it; repo-wide grep finds no `.hsa__*` selector
outside the component spec); roadmap row 3 kept `in spec entry-component-contract-port-harness-ui`
accepted (the spec's own gate requires that exact status at HEAD; row 4 stays outside this spec).

## Non-blocking notes

- The story was not extended to wire the new `IDecafComponent` inputs (`className`, `uid`, `locale`,
  `refreshing`, `enableDarkMode`) into meta args, unlike the `chat-greeting` analog; Controls still
  expose them and the gates are green.
- The story spec asserts `DarkMode` only by `toBeDefined()`; the dark entry and in-canvas toggle are
  proven by the live scenario, not mechanically by the story spec.
- `theme.dot[item.status]` has no fallback; an out-of-type status supplied by a host that bypasses
  `projectSessionActivitySections` would render an unstyled dot. The type union and upstream
  normalization currently prevent it.
- `checks.md` C16 says "the four before and four after shots" while AC 16 and the coverage table
  define four shots total; the evidence has four. Planner wording fix, not a delivery gap.
- `REPORT.md` states the constructor effect carries a doc comment; the constructor has none (the
  behavior is documented in the class JSDoc). Report accuracy only.

## Tokens

reviewer: not available (the harness exposes no per-run token counters)
