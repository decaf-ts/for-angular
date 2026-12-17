# Bundle wall exception for `gen-ui -> charts` + Tiago discussion file

**Base commit:** 0d5db839

## Playbook: small-fix

One known mechanism (a missing allowlist row for a real cross-entry import), two files, no
one-way door, cheap proof: the existing package spec fails red at base and passes green after the
change. Two edits total, both allowed by the task; the planner fixed in the same run.

## Files to change

- `tests/package/bundle-isolation.spec.ts`
- `workdocs/ai/project/to-discuss-with-tiago.md`

## Decision

The layer is `CROSS_ENTRY_SPECIFIERS` in `tests/package/bundle-isolation.spec.ts`. The wall is a
registry of deliberate cross-entry exceptions, and the defect is the registry missing an entry for
a dependency that is intended: the packed gen-ui FESM
(`dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs`, built 2026-12-16 12:58 from this tree) imports
exactly one secondary entry, `@decaf-ts/for-angular/charts`, sourced from `src/gen-ui/schema.ts:3,159`,
`src/gen-ui/sanitize.ts:193,199` and `src/gen-ui/components/genui-echart/genui-echart.component.ts:24,25,36`.
Owner decision 2026-12-17: keep the dependency, make it explicit. The alternative (move the Apex
family into the root `src/lib`, which every entry may import, and keep the `charts` wrappers as
re-exports) is recorded for Tiago in the new discussion file, with the analysis
`workdocs/ai/analisys/apex-vs-echarts-2026-12-16.md` as input.

## Resolution

Changed:

1. `tests/package/bundle-isolation.spec.ts`: added the row
   `'./gen-ui': ['@decaf-ts/for-angular/charts'],` to `CROSS_ENTRY_SPECIFIERS`, in the object's
   alphabetical position (between `./files` and `./harness-ui`). The exact-equality assertion
   compares the full secondary-import list of the packed FESM; that FESM contains only the one
   specifier above (verified by grep on the built file before writing the row), so the row matches
   reality with no extras.
2. `workdocs/ai/project/to-discuss-with-tiago.md`: new discussion file (project-docs style, English,
   newest first), one row for the `gen-ui -> charts` edge — why it exists, the allowlist decision
   of 2026-12-17, the root-`src/lib` alternative, the analysis as input — plus the "add new items at
   the top" note.

No `src/**` change: the import is deliberate product behaviour; the test registry was the wrong
layer, not the component graph.

Proof (before/after, verbatim key output). Command in both runs:

```
npm run test:fast -- --include='../tests/package/bundle-isolation.spec.ts'
```

Before (base tree):

```
 FAIL  for-angular-app  tests/package/bundle-isolation.spec.ts > packed bundle isolation (Phase 2) > ./gen-ui FESM imports only its explicitly allowed cross-feature entry points
AssertionError: expected [ '@decaf-ts/for-angular/charts' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "@decaf-ts/for-angular/charts",
+ ]

 ❯ tests/package/bundle-isolation.spec.ts:266:32

 Test Files  1 failed (1)
      Tests  2 failed | 59 passed (61)
```

The other failure printed the same assertion at the `violations` expect (`:255`) under
`./gen-ui FESM imports only its own feature peers plus root/core`.

After (head of this commit):

```
 ✓ for-angular-app  tests/package/bundle-isolation.spec.ts (61 tests) 4102ms
     ✓ ships a root FESM with no specialised feature import  472ms

 Test Files  1 passed (1)
      Tests  61 passed (61)
```

Lint gate (`rtk proxy npm run lint`, the rtk hook rewrites plain `npm run lint`):

```
> @decaf-ts/for-angular@1.7.2 lint
> ng lint for-angular

Linting "for-angular"...

All files pass linting.
```

No build was run: the isolation spec packs its own tarball from the existing `dist/lib`, and no
`src/**` file changed.

Changed files: the two above. Deviations: none. Flagged decisions: none (the owner's order already
names the exception). The commit carries only the two deliverable paths; this flow folder stays
uncommitted for the orchestrator's archive step.

## Complexity

2/10 — one allowlist row plus one short documentation file; no source, contract or build change.

## Tokens

- planner: input 72803, output 16863, cache read 2135832, cache write 0, cost_usd not available (session-usage.py; the planner fixed in the same run)
- implementer: not used (small-fix: the planner fixed in the same run)
- reviewer: input 52837, output 5947, cache read 1103242, cache write 0, cost_usd not available (session-usage.py)
