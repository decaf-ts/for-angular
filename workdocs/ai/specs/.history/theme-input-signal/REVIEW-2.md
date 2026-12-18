# Review round 2 (incremental) — theme-input-signal

Base for this review: `aaa58193` · Head: `20fccd34` (`spec/theme-input-signal`)
Scope: incremental diff `git diff aaa58193..HEAD` (134 files, +1012/-1583), `src/harness-ui`, `src/gen-ui`, `src/slots` excluded per owner decision.
Commits: `e0101d40` (B1/B4), `76ef4682` (B2), `4e044a9c` (B3 + template fixes), `20fccd34` (REPORT). No AI/co-author attribution; each carries `Spec: theme-input-signal, review round 1` (slice 1 one carries slice 1 of 14) and `Status: in review`.

## Commands run (at head)

1. `grep -rn "resolvedTheme = " src/lib --include='*.ts' | grep -v spec | grep -vE "protected"`
   → 0 hits.
2. `for f in $(find src/lib/components -name theme.ts); do ... grep theme input overrides every theme slot ...; done`
   → only `src/lib/components/modal/testing` reported missing; it is a spec-only constants folder (`TestModalCatalog`), not a component. 64 component `theme.ts` folders, 66 spec files call `expectThemeOverrideRendered`; `src/lib/components/menu/menu-list.component.spec.ts` and `src/lib/components/dropdown/item/dropdown-item.component.spec.ts` exist and call it. `src/lib/components/menu/menu-list.component.spec.ts` and `src/lib/components/dropdown/item/dropdown-item.component.spec.ts` both render the component and invoke the helper.
3. Story check: `for f in $(grep -l "theme:" src/stories/*.stories.ts); do grep -q "\[theme\]" "$f" || echo ...; done`
   → 60 story files have both `theme: undefined` arg and `[theme]="theme"` binding; no file missing the binding. Top-level stories without the `theme` arg are `configure.stories.ts`, the four `*.page.stories.ts`, `form-elements-gallery.stories.ts`, `svg.directive.stories.ts`, `tooltip.stories.ts`, `translate.pipe.stories.ts`, `truncate.pipe.stories.ts` — pages/directives/pipes/gallery, not migrated component stories.
4. `npm run test:fast -- --include='lib/components/**/*.spec.ts' --include='lib/text/**/*.spec.ts' --include='lib/link/**/*.spec.ts'`
   → `Test Files 81 passed (81)` / `Tests 1801 passed (1801)`.
5. `rtk proxy npm run lint`
   → `All files pass linting.`
6. `npm run build:lib`
   → `Built Angular Package ... Build at: 2026-12-18T22:47:41.394Z - Time: 33250ms` (success). Build regenerated `src/assets/core.css` as a side effect; restored with `git checkout -- src/assets/core.css`; working tree clean except the review file.

## Blockers from round 1

- **B1 — fixed.** `src/lib/text/text.component.ts:80` is now `protected readonly resolvedTheme`; grep #1 is 0 hits. The doc comment above it still matches.
- **B2 — fixed.** 60 existing component stories expose `theme: undefined` in args and bind `[theme]="theme"` (explicit bindings in custom templates such as `imenu`, `shell`, `text`; `ThemeOverride` stories for the auto-driven ones such as `card`, `theme-toggle`). `src/stories/text.stories.ts` now has `theme: undefined` in meta args and the binding. No migrated component story left without it.
- **B3 — fixed.** Shared helper `src/lib/shared/theme-testing.ts` walks every string leaf of `resolvedTheme()`, overrides it via `setInput('theme', ...)` and inspects the rendered DOM class lists, then resets to `undefined` and asserts the probe token is gone. Applied in 66 spec files covering every component folder plus `text` and `link`; new specs for `menu-list` and `dropdown-item`. Template holes found by it are fixed (`list-item` combined base+className binding, `menu`/`imenu` forwarding `[theme]` to `ngx-decaf-menu-list`, `shell` header/content `resolvedTheme()` bindings, `layout` flexMode slot binding). All 81 files / 1801 tests pass.
- **B4 — fixed and non-vacuous.** `src/lib/text/text.component.spec.ts:88-99` and `src/lib/link/link.component.spec.ts:179-190` now set `color='primary'`, override `{ color: { primary: 'x-primary' } }`, assert `x-primary` is rendered and the default primary tokens are gone; then switch `color='success'` and assert the sibling default tokens are still rendered. If `mergeTheme` dropped nested overrides the `x-primary` assertions fail; if it replaced the whole `color` map the later `success` assertions fail. Both templates resolve classes through `elementClass()` reading `resolvedTheme().color[this.color()]`.

## Notes (non-blocking)

- N1 — `src/lib/shared/theme-testing.ts` module JSDoc says slots gated behind inactive variants "must not leak" and every slot whose default classes are present "must swap", but the helper only throws when `defaultRenderedOnElement` (unique, non-duplicated default tokens); shared/duplicated-token slots are only covered by the aggregate `domProven > 0` check. Covered in practice for active unique slots; wording is slightly stronger than the code.
- N2 — Stories add `theme: undefined` without an explicit `argTypes: { theme: { control: 'object' } }`; relies on Storybook inference, same pattern round 1 accepted on the button story.
- N3 — The flagged decisions of round 1 remain recorded in `REPORT.md` for the owner; not re-raised here.

## Token report

not available

APPROVED

STATUS: DONE
