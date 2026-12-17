# Verification — entry component contract port, primitives slice: stack and surface

Reviewer run 2026-12-17 in the session worktree
`.claude/worktrees/wave5`, branch `spec/wave5`. Base `abba34bc`; lane 2 commits
`83f999dd` (S1 stack) and `dfdd8c1f` (S2 surface). Reviewed head: worktree HEAD
`60c0085b` — lane 2 paths are byte-identical to the lane head:

```text
git diff --stat dfdd8c1f..HEAD -- src/primitives src/stories/primitives \
  workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface
(empty)
```

Read-only review: no source file changed, no commit made; this file is the only write.
Lane boundary respected: the sibling lanes' commits (`f6063ad5`, `bd90badc`,
`e4012384`, `60c0085b`) and their untracked files are not judged here; the shared
`roadmap.md` / `evidence/inventory.tsv` working-tree change is orchestrator state.

**Verdict: APPROVED after fix round 1.** The initial review requested changes for the
stale generated `src/assets/core.css` (B1); fix round 1 closed it — see "Fix round 1"
below. Every `checks.md` proof and every baseline gate of the spec is green at the head.

## Checks (C1-C13)

| Check | Result | Evidence at the head |
| --- | --- | --- |
| C1 stack folder, six artifacts, flat file gone, barrel export | pass | `check-primitive-stack-surface-contract.mjs --contract` exit 0; `ls` shows the folder and no `src/primitives/primitive-stack.component.ts` |
| C2 `theme.ts` slot `root` with `dcf-primitive-stack flex min-w-0` | pass | gate exit 0; file read: `as const satisfies IPrimitiveStackTheme`, single slot |
| C3 stack selector, OnPush, `@Dynamic()`, `templateUrl`/`styleUrl`, five signal inputs with defaults, `IDecafComponent`, `elementClass`, five style bindings, media dark toggle | pass | gate exit 0; stack spec 7 tests green; template read |
| C4 no off-palette hex / functional colour / `color-mix`, no inline template/styles, no host metadata, no relative `src/lib` import, `.scss` `:host` only | pass | gate `offPalette` green; `.scss` read (6 lines, `:host` display block) |
| C5 stack spec proves the root slot via `expectSlotRendered` reading the theme constant, defaults, each binding in the DOM, `IDecafComponent` signals + `className`, dark toggle both ways; README sections | pass | spec read: every claim asserted; 7 tests green |
| C6 surface folder, six artifacts, flat file gone, barrel export | pass | gate exit 0; `ls` |
| C7 surface `theme.ts` slots `root`/`tone`/`header`/`title`/`subtitle`, `Readonly<Record<PrimitiveTone, string>>`, six tones, kept hooks | pass | gate exit 0; file read |
| C8 surface selector, OnPush, `@Dynamic()`, `templateUrl`/`styleUrl`, optional `title`/`subtitle`, `tone` default `'neutral'`, `data-tone`, header/text gates, `IDecafComponent`, `elementClass`, dark toggle | pass | gate exit 0; template read; 6 tests green |
| C9 surface spec proves five slots and six tones via `expectSlotRendered`, header gate empty/title-only/subtitle-only, default tone, `IDecafComponent`, dark toggle; README sections | pass | spec read: `TONES` six entries, `Object.keys(...)` equality, all states asserted (neutral note below) |
| C10 model changes only its two import lines; template/spec byte-identical; 11 tests green | pass | `git diff abba34bc..HEAD -- primitive-model.component.ts` = 2 lines; `git diff` on template/spec empty; model spec 11 green |
| C11 story and `types.ts`/`field-projection.ts`/`primitive-text.component.ts`/entry README byte-identical | pass | `git diff abba34bc..HEAD -- src/stories/primitives` empty; gate byte-diff exits 0 |
| C12 roadmap rows 97/98 in both files, 96/99 outside; roadmap + contract gates both modes | pass | outputs below |
| C13 scoped run, lint, both typechecks; no app run/build required; no screenshot | pass | outputs below |

## Gates at the head

| Gate | Command | Real output | Exit |
| --- | --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/primitive-stack.component.spec.ts' --include='**/primitive-surface.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | `✓ stack (7 tests)` · `✓ surface (6 tests)` · `✓ model (11 tests)` · `Test Files 3 passed (3)` · `Tests 24 passed (24)` · `Duration 2.70s` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract state | `node .../check-primitive-stack-surface-contract.mjs` | `check-primitive-stack-surface-contract: rows 97-98 assigned to this spec` | 0 |
| Contract | `node .../check-primitive-stack-surface-contract.mjs --contract` | `check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green` | 0 |
| Roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |

Pin: model spec 11 tests green at the head, spec file byte-identical to `abba34bc`
(the base run is the planner record in `evidence/index.md`: 1 file, 11 tests, 2.71 s; per
the POLICY override the base commit is the pin and the contract gate re-proves
byte-identity, so no second worktree was created).

Equivalence proof re-checked mechanically, not from the summary: model diff = the two
import lines; model template and spec diffs empty; story diff empty; untouched files
diff empty; the model spec's `.dcf-primitive-stack`, `.dcf-primitive-surface`,
`.dcf-primitive-surface__title` / `__subtitle` and `data-tone` queries still pass, because
the shipped hooks stay inside the theme slot strings.

## Planner decisions and implementer note

- Signals conversion: same input names and defaults, template bindings preserved; accepted.
- Stack keeps its five dynamic style bindings: verified in the template and in the spec's
  rendered-style assertions; accepted.
- Every surface tone gained a palette fill: verified in `theme.ts` (accent -> `primary-*`,
  success/warning/danger -> semantic families with `error-*` for danger, muted -> gray);
  accepted as the planned visual superset.
- Story untouched: verified byte-identical.
- `neutral` tone entry is the empty string: accepted as disclosed. `neutral` means "the
  base look lives in `root`", the `data-tone` assertion per tone is real, and the class
  walk runs for the five filled tones. See note N1.

## Code review (code-reviewer skill process)

Universal + TypeScript rule sets applied to the lane diff; `pr_analyzer.py` and
`code_quality_checker.py` run over the lane. No genuine finding on the lane code.
Analyzer noise, dismissed with reasons: `magic_number` on Tailwind scale numbers in
`theme.ts` class strings; `long_function` on the stack spec's `flexElement` (regex
artifact, the function is 4 lines); `console_log` in the spec gate `.mjs` (intentional CLI
output, the program's gate pattern); `hardcoded_secrets` in two charts specs (out of lane;
the matched word is "token" in class-token comments). No `any`, no `@ts-ignore`, no
floating promise, no security surface in the new code. Tests judged individually: every
slot claim reads the theme constant and asserts the rendered DOM; no hardcoded class
string; the tone walk names six tones; the header gate is asserted empty, title-only and
subtitle-only; the dark toggle is asserted in both directions through the media stub.

## Blocking finding (1)

**B1 — the committed generated stylesheet `src/assets/core.css` is stale against the
lane's new theme classes; the repo's CSS-freshness gate fails at this head.**

Command, run at the head (`npm run check:lib-css`, the gate wired in
`.github/workflows/core-css-freshness.yml` — TICKET-16-12-2026-04):

```text
$ npm run check:lib-css
FAIL src/assets/core.css (committed 221761 bytes, fresh 225254 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
exit 1
```

Output the task requires: `ok   src/assets/core.css`, exit 0.

Cause, proved against `abba34bc`: `src/primitives/primitive-surface/theme.ts` introduces
11 Tailwind utilities that do not appear anywhere in the committed sheet —

```text
border-success-200, border-warning-200,
dark:border-primary-500/30, dark:bg-primary-500/[0.08],
dark:border-success-500/30, dark:bg-success-500/[0.08],
dark:border-warning-500/30, dark:bg-warning-500/[0.08],
dark:border-error-500/30, dark:bg-error-500/[0.08],
dark:bg-white/[0.05]
```

— while a fresh Tailwind build of `src/lib/tailwind.lib.css` emits all of them
(`node_modules/.bin/tailwindcss -i src/lib/tailwind.lib.css -o /tmp/core-fresh-wave5.css --minify`;
each selector found in the fresh file, none in `src/assets/core.css`). `border-success-200`
and `border-warning-200` exist only in that one file at HEAD (`git grep -l` returns
`src/primitives/primitive-surface/theme.ts`) and at no path at `abba34bc`; the commit
`dfdd8c1f` carries them. `src/assets/core.css` is committed, is what
`src/assets/main.scss` ships to consumers, and no commit in this batch regenerated it
(`git log abba34bc..HEAD -- src/assets/core.css` is empty).

Fix: run `npm run build:lib-css` and commit the regenerated `src/assets/core.css` with the
lane. The fresh file also carries five selectors from another lane's change
(`grid-cols-[minmax(200px,...`, `max-[720px]:*`, `px-[18px]`), so the regeneration is one
shared command at the fold; lane 2's own contribution is the 11 utilities above. The
planner's Out-of-scope row ("the change is not packaging-visible") is contradicted by this
gate — recommend adding `npm run check:lib-css` to `checks.md` C13 in the next planning
round; `checks.md` was not edited.

## Notes (not blocking)

- N1 — `neutral` tone is the empty string, so the spec's `expectSlotRendered(primitiveSurfaceTheme.tone.neutral)`
  is a vacuous assertion (no tokens to match); the meaningful neutral proof is the
  `data-tone="neutral"` assertion. Disclosed in `REPORT.md`; the plan's assumption says
  "neutral equals the current base look", so the implementation is faithful, but `checks.md`
  C9's wording ("all six tones ... with `expectSlotRendered`") overstates it. Owner/planner
  call: keep the empty string (base look in `root`) or give `neutral` an explicit class.
- N2 — `evidence/index.md` rows 3 and 4 record the typechecks as "no output (no errors)";
  at this head both print `TypeScript: No errors found`. Cosmetic, output is green.
- N3 — the surface keeps a hardcoded structural hook `dcf-primitive-surface__body` on the
  body wrapper (as at the base); it carries no visual class and is not a theme slot.
- N4 — the surface's light base look is equivalent to the base inline CSS
  (`border-gray-200` = `#e5e7eb`, `text-gray-900`, `bg-white`, `rounded-xl`, `px-3.5 py-3`);
  title/subtitle sizes move from 0.95/0.8rem to `text-sm`/`text-xs` (0.875/0.75rem), inside
  the planned palette rebuild. The removed `--dcf-surface-*`/`--dcf-tone-*` custom-property
  extension points are on the plan's approved subtraction list.

## Tokens

- planner: not available (recorded in `REPORT.md`)
- implementer: not available (recorded in `REPORT.md`)
- reviewer: not available (this harness exposes no token usage for this run)

## First-round verdict (superseded by fix round 1)

`CHANGES REQUESTED - 1 blocking finding(s)`

1. B1 — `npm run check:lib-css` exits 1 at this head; the regenerated
   `src/assets/core.css` is missing from the lane.

## Fix round 1 — incremental re-review (2026-12-17)

Scope: B1 only. Commits `6944c07e` (assets) and `62899fd8` (REPORT.md fix-round record).

Claim check — each commit touches only what it claims:

```text
git show --stat 6944c07e  ->  src/assets/core.css | 2 +-   (1 file)
git show --stat 62899fd8  ->  .../REPORT.md | 30 ++++++    (1 file)
```

B1 gate, re-run at the fix head:

```text
$ npm run check:lib-css
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
exit 0
```

The 11 surface utilities named in B1 are now in the committed sheet (each selector found
in `src/assets/core.css`: `border-success-200`, `border-warning-200`,
`dark:border-primary-500/30`, `dark:bg-primary-500/[0.08]`,
`dark:border-success-500/30`, `dark:bg-success-500/[0.08]`,
`dark:border-warning-500/30`, `dark:bg-warning-500/[0.08]`,
`dark:border-error-500/30`, `dark:bg-error-500/[0.08]`, `dark:bg-white/[0.05]`).

Model preservation re-checked at the fix head: `git diff abba34bc..HEAD --
src/primitives/primitive-model/primitive-model.component.ts` is still the two import
lines; the template, the spec and `src/stories/primitives` diffs are empty.

B1 closed. Notes N1-N4 keep their status (non-blocking).

**Final verdict: APPROVED.**
