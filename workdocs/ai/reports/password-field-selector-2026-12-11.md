# Password field single selector — delegated run report (2026-12-11)

Prompt: ai-memory page `prompts/password-field-single-selector.md` (`01a26762-3828-7a61-9262-12fed716531b`), executed directly by the delegate session in the main checkout, branch `DECAF-26_newForAngular`.

## Why the alias came in (commit evidence)

`git show c116919a -- src/lib/components/form-elements/password-field` shows the six folder files born complete in that commit (534 insertions, all-new files; merge message "chore(merge): sync src/lib with i18n union (harness keys kept)", 2026-12-10). There is no separate commit introducing the alias and no commit-message reason: `password-field.component.ts` entered the tree already carrying `selector: 'ngx-decaf-password-field, ngx-decaf-password'`. The dual selector is an artifact of the sync, not a decision recorded anywhere. Pre-change grep confirmed nobody uses the alias alone (`ngx-decaf-password` without `-field` is empty in `src`, `tests`, `workdocs/ai/skills`); it was the only comma selector in `src/lib`.

## Files changed

1. `src/lib/components/form-elements/password-field/password-field.component.ts` — selector is now `'ngx-decaf-password-field'` only. `@Dynamic()` kept (owner order); it now registers under the exact tag.
2. `src/lib/components/form-elements/password-field/password-field.component.spec.ts` — new regression test "registers under the ngx-decaf-password-field tag for dynamic rendering": `NgxRenderingEngine.components('ngx-decaf-password-field').constructor` must be `DcfPasswordFieldComponent` (same pattern as `card.component.spec.ts` C8; no ESM spying, L-236).
3. `src/lib/components/form-elements/password-field/README.md` — alias removed from the title; states single-tag registration and direct-tag rendering through the engine, pointing at the new spec test.
4. `src/app/forms/FormElementsUnwrappedForm.ts` — stale "deliberately absent" summary removed; new `password?: string` field: `@required()` + `@uielement('ngx-decaf-password-field', { label, placeholder, hint, type: HTML5InputTypes.PASSWORD })`, placed after `email` mirroring the wrapped model's order; reuses the wrapped model's existing i18n keys `formElementsPage.password_label|password_placeholder|password_hint` (already present in both catalogs — no i18n edits needed).
5. `src/app/pages/form-elements/form-elements.page.spec.ts` — unwrapped expected counts gain `'ngx-decaf-password-field': 1`.

Not touched: stories (`src/stories/**` already use only `ngx-decaf-password-field`), `src/tests/TestEngine.ts` (registers by the tag), `workdocs/ai/reports/form-elements-page-2026-12-11.md` (history), `src/assets/i18n/*.json` (keys existed).

## Verification (each command run once, output read from file)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npx tsc -p tsconfig.app.json --noEmit` + `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no output |
| 2 | `npm run lint` | exit 0 — "All files pass linting." |
| 3 | `npm run test:fast` | exit 0 — 428 files passed; 6646 passed \| 1 skipped \| 1 todo |
| 4 | `npm run test:app` | exit 0 — 58 files passed; 363 passed (page spec: `form-elements.page.spec.ts (4 tests)` ✓) |
| 5 | `npm run build:lib` | exit 0 — "Built Angular Package" |
| 6 | `npm run storybook:build` | exit 0 — "Storybook build completed successfully" |
| 7 | Browser (Playwright, `chromium.launch({ channel: 'chrome' })`, script outside repo, run from repo root via stdin) | see below |

Note: the scoped pre-gate runs also passed (`npm run test:all -- --include='**/password-field.component.spec.ts'` → 16 passed; `npm run test:app -- --include='**/form-elements.page.spec.ts'` did not apply the filter and ran the whole app suite — still all green, 363/363).

## Browser validation

URL: `http://localhost:8110/features/form-elements` (existing dev server on 8110).

- Section Unwrapped materializes exactly 1 `ngx-decaf-password-field`, visible, label rendered as "Password*".
- Clicked the unwrapped form's Create button (`button[type="submit"]`, text "Create") with all fields empty.
- The password field shows its OWN error element below the control: `ngx-decaf-field-error` with text `* This field is required.` — not a crud-field wrapper error.
- Console errors: 0. Page errors: 0.
- Screenshot: [unwrapped-password-after.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-own-error-shots/unwrapped-password-after.png) (Unwrapped section after the failed submit).

## DECISION FLAGGED FOR REVIEW

- DECISION FLAGGED FOR REVIEW: unwrapped password field carries only `@required()` vs adding `@password()` like the wrapped model (`FormElementsWrappedForm` uses `@required() @password()`, which adds the 8-char/symbol pattern validator) — the prompt named only "required, with label, hint and placeholder, following the neighbours in that file"; the unwrapped neighbours use single validators (`@email()`, `@minlength()`), so I kept the minimal required-only contract.
- DECISION FLAGGED FOR REVIEW: field placed after `email` vs appended at the end — mirrors the wrapped model's order so both sections read the same; no functional impact.
- DECISION FLAGGED FOR REVIEW: `type: HTML5InputTypes.PASSWORD` declared in the `@uielement` props vs omitting it — L-194 (ui-decorators derives `props.type` from the property's design type when absent) and parity with the wrapped model argue for declaring it; the password-field template hardcodes `type="password"/text"` on the input, so the prop is semantic only.

STATUS: DONE
