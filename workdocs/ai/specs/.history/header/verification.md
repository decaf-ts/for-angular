# Verification — Header (structure/header + NgxMenuService)

Date: 2026-09-23 · Role: Verifier (independent; not the author) · Profile: light
Checks: 25 · Sources: plan.md, checks.md, src/lib/components/structure/header/**, src/lib/components/menu/**, src/lib/services/menu.service.ts

## Result

**APPROVED — 25/25 checks proven.** Verdict per check: all PASS.

## Method and corrections

- The header checks.md already used the builder's `--filter` flag; no `-t` correction was needed.
  Proof commands as written in the spec carry `<header-specs>`/`<menu-specs>` include shorthand;
  the executed command expands them:
  `npx ng test app --no-watch --include 'src/lib/components/structure/header/**/*.spec.ts' --include 'src/lib/components/menu/**/*.spec.ts' --include 'src/lib/services/menu.service.spec.ts' --filter "C\d+:" --reporters verbose`
  → exit 0, **68 passed, 1 skipped (69)**.
- The one skipped test is the legacy `E2E: clicking the header menu toggle...` case in
  header.component.spec.ts — it is not the proof of any check and does not block any check.
- Every check id C1–C25 matched at least one passing (non-skipped) test (verified per id in the
  verbose run).
- Drift noted (no action, spec archived as approved): the `<header-specs>` shorthand includes
  `src/lib/services/menu.service.spec.ts`, a file that does not exist — the C4–C6 service tests
  actually live in header.component.spec.ts.

## Per-slice verdicts

| Slice | Checks | Verdict | Evidence (tests in the run above) |
| --- | --- | --- | --- |
| S1 menu toggle / NgxMenuService | C1-C8 | PASS | header.component.spec.ts C1-C6; menu.component.spec.ts C7/C8 (register on init, unregister on destroy, toggle by instanceId) |
| S2 back navigation | C9-C13 | PASS | header.component.spec.ts C9-C13 (default off, on-state, Location.back, function link, router navigate on string) |
| S3 title | C14-C15 | PASS | header.component.spec.ts C14/C15 (title text between projection points; unset renders none) |
| S4 theme toggle | C16-C17 | PASS | header.component.spec.ts DcfThemeToggleButtonComponent presence/absence |
| S5 search | C18-C19 | PASS | header.component.spec.ts DcfSearchbarComponent presence/absence |
| S6 projections | C20-C21 | PASS | header.component.spec.ts slot start/end DOM order |
| S7 theming | C22 | PASS | header.component.spec.ts C22 (no hex/rgb literal, no foreign Tailwind utility in scss/html) |
| S8 conventions | C23-C25 | PASS | header.component.spec.ts IDecafComponent members, C24 barrel exports (components + services), C25 full DOM order |

## Gates

Run after the proofs (no source changes made in this work): `npx tsc -p tsconfig.spec.json
--noEmit`, `npx tsc -p tsconfig.lib.json --noEmit`, `npx ng lint lib`,
`npx ng test app --no-watch`, `npm run docs` — all exit 0.

## Skipped

Nothing skipped by the verifier. No source files modified (verifier role).
