# Reviewer gates at HEAD — add-properties rebuilt on library controls

Review scope: task commits `3c5190dc`, `8587cf42`, `981f6377` on branch
`DECAF-26_control-size-tokens`, base `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea`. The
concurrent commit `1388e4e8` (`fix(app): align the scrum event badge to the row end`,
`src/app/models/ScrumPageModel.ts`) and the uncommitted `src/app/AppRoutes.ts` formatting
change are not part of this delivery (owner note in the planner dispatch) and were excluded
from the review range.

Ran at HEAD `1388e4e8` (working tree = `981f6377` task head plus the concurrent commit and
the untracked planner report):

## Scoped unit (checks.md `Run unit`)

Command:

```bash
npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts' --include='lib/components/theme-contract.spec.ts'
```

Output:

```
✓ for-angular-app src/lib/components/theme-contract.spec.ts (3 tests)
✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts (21 tests)
✓ for-angular-app src/lib/components/builders/model/model-builder.component.spec.ts (33 tests)
Test Files  3 passed (3)
     Tests  57 passed (57)
```

## Typecheck

Commands:

```bash
./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit
./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap
```

Output: both exit 0 (`tsc-spec=0`, `tsc-lib=0`).

## Lint

Command: `rtk proxy npm run lint`

Output: `All files pass linting.` (exit 0).

## Generated CSS freshness

Command: `npm run check:lib-css`

Output (exit 1):

```
FAIL src/assets/core.css (committed 230071 bytes, fresh 230190 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css

Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
```

Cause (verified by regenerating `core.css` into a temp file and diffing rule by rule):
the only delta is the concurrent commit `1388e4e8`'s Scrum class change —
`+ @media (min-width:48rem){.md\:\[\&_ngx-decaf-col\:has\(ngx-decaf-badge\)\]\:ms-auto\! ...}`
and `- .md\:ms-auto` — exactly `src/app/models/ScrumPageModel.ts` in that commit. The
add-properties change itself contributes no rule to `core.css`; the implementer's green
`check:lib-css` at `981f6377` was correct, and the concurrent commit left the sheet stale.
Not a finding against this delivery (note N4 in the verdict).

## Storybook build (checks.md `Run storybook`)

Command: `npm run storybook:build`

Output:

```
Output directory: /home/demerson/development/pdm/decaf/decaf-ts/for-angular/dist/storybook/for-angular
Storybook build completed successfully
```

Exit 0.

## Full suite

`npm run test:fast` (detached, once, at the final head) was started after the scoped gates.

Output:

```
Test Files  608 passed (608)
     Tests  8709 passed | 1 skipped | 1 todo (8711)
FULL_SUITE_EXIT=0
```

Exit 0. The affected gates and the checks.md proofs above are the verdict basis; the full
suite did not cover the live focus/timing cases that produce F1/F2.
