# REVIEW — BUG-11-12-2026-05 login password message

Reviewer run: 2026-12-12. Read-only; the only write is this file.

- Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`.
- Base commit: `c2b6efe23f3368a7e1adb0a06bf96d9e2c3fffcd`.
- Delivered tree: uncommitted worktree changes (the implementer was told not to commit).

## Scope verified

`git diff` (worktree) is exactly:

| File | Change | Allowed by IMPLEMENTER-PROMPT? |
| --- | --- | --- |
| `src/lib/directives/form-field/form-field.directive.spec.ts` | +8, one `it.each` row | yes |
| `src/lib/components/crud-field/crud-field.component.spec.ts` | +30, one test + `patternValidators` import | yes |

No production file changed. `git diff c2b6efe2..HEAD` contains only the pre-existing gantt archive markdown
(`ce33079e`), not this task's work. `AGENTS.md` (owner) and `PERMISSION-ALLOW-CANDIDATES.md` (orchestrator) are
untouched by the implementer, as is the artifact, templates, stories, models, services, cron, `dist/`, `www/`,
`.angular/` and the read-only saaskit reference. Evidence PNGs live only in the untracked task folder (never
committed).

## Facts re-verified

- `src/lib/directives/form-field/form-field.directive.ts:686-703`: `getErrors()` reports
  `Object.entries(formControl.errors)[0]`, caches it in `errorMessage`, sets the `error` signal. Unchanged.
- `src/lib/components/crud-field/crud-field.component.html:201-206`: `[error]="getErrors() || errorMessage || ''"` —
  recompute-before-cache kept. Unchanged at base (file is untouched by the diff, so base == delivered).
- Read-only reference `/home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.html:193-198`
  is still cache-first (`errorMessage || getErrors()`); the local order was not reverted.
- `src/lib/services/NgxFormService/NgxFormService.ts:775-788` registers validators in `Object.keys(props)` order, so
  the new table row `{ type: 'password', required: true }` registers the type/pattern validator first, exactly the
  model-derived shape of `LoginForm.password`. The Angular pattern validator skips empty values, so an empty value
  can only report `required` — that is the rule the new row pins.

## Gates (run by this reviewer)

| Gate | Command | Result |
| --- | --- | --- |
| Scoped specs | `npm run test:fast -- --include='**/form-field.directive.spec.ts' --include='**/crud-field.component.spec.ts'` | 2 files / 93 tests passed, 0 failed (test time 2.57 s). JUnit confirms the new test `... (BUG-11-12-2026-05)` executed. |
| Lint | `rtk proxy npm run lint` | exit 0 — "All files pass linting." |
| Browser, `/login` | playwright MCP against the reused server on `http://localhost:8110` | empty submit => two `* This field is required.`; type `abc` => password alert `* Password must be at least 8 characters ...`; select-all + Delete => required again. |
| Browser, `/login-form` | same server | empty submit => two `* This field is required.` |

The behaviour matches the base commit because no production file changed; the live server (HEAD = base + one docs
archive commit) is therefore the delivered state too.

## Findings

### blocker

None.

### major

None.

### minor

1. `src/lib/components/crud-field/crud-field.component.spec.ts:610-638` — the new test asserts message fragments
   (`toContain('required')` / `toContain('pattern')`) instead of the exact rendered text. The spec's TestBed renders
   the untranslated keys (`* errors.required` / `* errors.pattern`), so the exact strings are available without
   loading the app catalogs. Suggested fix: assert the exact rendered text (or keep the fragments and accept them as
   a documented deviation — the exact translated text is already pinned by the form-field battery). Non-blocking.
   This settles the implementer's flagged decision in favor of option B (no catalog wiring in this spec); the only
   improvement worth making is tightening the assertion.

### observations (not findings)

- The keyboard evidence shot (`after-login-keyboard-empty-submit-wide-light.png`) is byte-identical to
  `before-login-cleared-required-wide-light.png`; the REPORT discloses that the keyboard walk ends in the same state
  as the empty-submit pair, so this is consistent, not a swapped shot. Other before/after pairs are byte-identical,
  which matches the "no production change" claim.
- The 390 px / dark coverage is demonstrated on `/login-form`; `/login` has wide-light pairs plus the keyboard walk.
  The delivery states plainly that it has no visual change, so this satisfies evidence item 7.

## Verdict

The delivery is the regression pin the planner called for: no production change, the artifact's repro does not
reproduce at the base commit, and both new spec cases prove the required → pattern → required message progression
with the model-derived props order. Scope, gates and evidence check out.

## Tokens

Reviewer: not available — this harness exposes no token counters.

APPROVED

STATUS: DONE
