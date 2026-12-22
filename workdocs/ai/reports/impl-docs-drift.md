# Implementation report: documentation drift (48h survey)

Source: `workdocs/ai/analisys/docs-drift-48h.md`. Branch `DECAF-26_control-size-tokens`, work in place.
Every item was checked against the current code before editing.

## Commits

- `0604a6e6` DECAF-26 docs(readme): sync the generated README with terminal, route and sizing changes
- `c5f2ede0` DECAF-26 docs(skills): align page-model paths and routes with the app layout
- `9628c0b5` DECAF-26 docs(entries): fix graph theme loading, focus tokens and searchbar text size
- `a99a3c3c` DECAF-26 docs(decisions): record equality filters for structured list filters
- `f15fdfa7` DECAF-26 docs(list): correct the search migration note

## Per item

1. `workdocs/4-Description.md:31` — terminal row now lists the two optional peers (`@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0`, only for the emulator) and drops the `/agent` reuse claim. Verified against `package.json` (`optional: true`) and `src/terminal/index.ts` (four exports). Commit `0604a6e6`.
2. `workdocs/4-Description.md:44-48` — removed the `/terminal → /agent` dependency; `src/terminal/**` imports the root library only. Commit `0604a6e6`.
3. `workdocs/5-HowToUse.md:311-358` — says three child components (question, approval, emulator), removes the `/agent` dependency note (pipe is in the root library), adds a `<ngx-decaf-terminal-emulator>` subsection linking `src/terminal/components/terminal-emulator/README.md`, and fixes the output names (`selectEvent`/`answerEvent`/`cancelEvent`, `answeredEvent`, `decideEvent`) to match the components. Commit `0604a6e6`.
4. `workdocs/5-HowToUse.md:488-498` — demo pages table routes now carry the `/features/` prefix and `/features/barcode-model`, with a note that these are model-driven routes from `src/app/models/*PageModel.ts` (verified in `src/app/AppRoutes.ts`). Commit `0604a6e6`.
5. `workdocs/ai/project/decisions.md:63-69` — D-002 rewritten: plain string search compares pk and numeric/date indexes by equality and string indexes by escaped regexp; structured `Contains`/`Not Contains` map to `eq`/`dif`, table filter uses `Equal` (verified in `list.directive.ts` `parseConditions` and `table.component.ts`). Commit `a99a3c3c`.
6. `workdocs/ai/project/instructions.md:93` — sizing-token decision now cites `control-size-entry-points`, covers the entry points, the retained 42px `.dcf-touch-target` and the per-host graph `--gx-*` alias / `--dcf-*` override surface plus `IApexPalette.fontSizes`. **This file is gitignored and untracked**, so the edit is on disk but not committed. `DECISION FLAGGED FOR REVIEW: left uncommitted vs force-add — .gitignore line 296 ignores the file; force-adding an ignored local file needs owner approval.`
7. `workdocs/ai/skills/decaf-angular-pages/SKILL.md:124-134` — replaced the deleted `CronSelectorPage` example with a generic custom-page placeholder plus a real login reference; model-driven route note points at `/features/cron-selector`. Also fixed the stale loader example at `SKILL.md:86` (`./pages/x/xPage` → `./models/XPageModel`). Commit `c5f2ede0`.
8. `decaf-angular-pages/**` — replaced the removed `models` group with the `features` group and current `/features/...` routes in `SKILL.md`, `references/page-types.md`, `references/route-declaration-variants.md` (scrum, kanban, builder, clock examples, menu-group recipe) and `references/model-version-of-a-page.md`. Commit `c5f2ede0`.
9. Page-model path — default changed to `src/app/models/<Name>PageModel.ts` in `decaf-angular/SKILL.md` (table, paragraph, folder map, tree), `decaf-angular-pages/SKILL.md` (frontmatter description, steps), `references/page-types.md`, `references/page-model-template.md`, `references/route-declaration-variants.md`, `references/model-version-of-a-page.md`; builder-dashboard path fixed to `src/app/models/BuilderDashboardModel.ts` in `SKILL.md:114` and `route-declaration-variants.md:128`. Commit `c5f2ede0`.
10. `src/diagrams/README.md:177-178` — keeps styles scoped, states hosts must load `graph-theme.scss` globally (demo loads it from `src/app.scss`, verified). Commit `9628c0b5`.
11. `src/diagrams/README.md` styles section — added `.gx-field-focus` / focus-glow / `.gx-focus-ring` split and the always-dark `--gx-accent-lifted` rule (verified in `graph-design.tokens.scss` and `graph-renderer.component.scss`). Commit `9628c0b5`.
12. `src/lib/components/searchbar/README.md:48-49` — "14px input text" replaced with `--dcf-font-size`, 14px / 16px on narrow or coarse pointers. Commit `9628c0b5`.
13. Low-priority gaps — added `src/terminal/components/terminal-emulator` (xterm) as a lazy-load analog in `decaf-angular-component/SKILL.md` (commit `c5f2ede0`). Did not create an entry-level `src/terminal/README.md`; the `4-Description.md` row still links "this README" because the terminal surface and emulator are documented in `5-HowToUse.md`.

## Out-of-window drift

- Terminal outputs in `workdocs/5-HowToUse.md` fixed (item 3 above).
- Builder-dashboard paths fixed in `decaf-angular-pages/SKILL.md` and `references/route-declaration-variants.md` (item 9 above).

## Found beyond the survey

- `workdocs/ai/skills/decaf-angular-pages/SKILL.md:86` loader example pointed at `./pages/x/xPage` — fixed.
- `references/route-declaration-variants.md` clock example (`./pages/clock/clockPage`) and the menu-only `models` group recipe — fixed.
- `src/lib/directives/list/list.directive.ts` MIGRATION NOTES #4 still described only a regexp or-chain — corrected (comment only) in `f15fdfa7`.
- `README.md` regenerated with `npm run docs` (README is tracked and commit `69d86b61` shows it is regenerated from the workdocs sources). JSDoc printed pre-existing type-expression parse errors in `src/harness-ui/**` and `src/terminal/components/terminal-emulator/theme.ts`; not caused by this change.
- `workdocs/5-HowToUse.md` demo table has no `/features/gantt` row (pre-existing; left untouched).
- `workdocs/ai/project/instructions.md` is gitignored and untracked — edit left uncommitted (see item 6).

## Gates

- `rtk proxy npm run lint`: `All files pass linting.`
- No build, tests or dev server needed (documentation only).

## Documented symbols

None (no code API changed; only a MIGRATION NOTES comment was corrected).

## Tokens

- Implementer: not available

## Review round 1

Findings from `workdocs/ai/reports/review-docs-drift.md` fixed in commit `7592bf00`:

1. Root `README.md` regenerated from the workdocs sources with `npx markdown-include ./workdocs/readme-md.json` after `5691acab` updated `4-Description.md`/`5-HowToUse.md`; lines 69, 404 and 617 now match the required-xterm wording.
2. `workdocs/5-HowToUse.md` demo pages sentence narrowed to the routes in the table, excepting the custom `/features/chat` and `/features/diagrams` page components; README regenerated with the same change.

Gate: `rtk proxy npm run lint` → `All files pass linting.`
Reviewer note on `route-declaration-variants.md` `ClockPageModel` placeholder left as illustrative example (not a finding).
Tokens: Implementer — not available.

STATUS: DONE round 1
