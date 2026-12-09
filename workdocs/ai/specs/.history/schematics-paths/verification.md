# Schematics Paths verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 11ea8d3..HEAD (df354f3)
**Round**: 2 - scoped (fix diff: cd87630..df354f3, one file: `tools/tests/paths.spec.ts`)
**Verifier**: fresh sub-agent, no inherited context (author != verifier). No faults injected (profile light).
**Round 1**: FAIL on F1 (coverage overclaim for page 422, page 400, storybook 422); F2 low (C4 near-miss).

## Gate (verified at df354f3)

`npm run test:schematics -- --reporter=verbose` - 6 files, 48 passed, 0 failed. Every test named by C1..C28 appears individually as passed in the verbose output (rerun in full, not only the changed tests). Changed tests confirmed with `rg -n`: `paths.spec.ts:43` (`componentsx/test`), `:71` (escape test), `:111` (unresolved project test).

## Re-judgement of F1 (verified at df354f3)

| Surface member | Proof now | Crosses boundary? | Fails for the intended reason? |
| --- | --- | --- | --- |
| page 400 (escape) | `paths.spec.ts:71-84`, loop over `page` x `{name '../outside/x'}`, `{name 'x', path '../outside'}` with `project: 'lib'`; expects `SchematicsException` and `snapshot(tree)` equal | yes, `runner.runSchematic('page', ...)` | yes: fixture has `IONIC_PACKAGE` and `app.routes.ts`, so `assertIonic` passes (`page/index.ts:83`) and `resolveTarget` (`:84`) throws via `util/target.ts:34-35` "escapes the workspace"; no exists-check runs before it |
| storybook 400 (escape) | same loop over `storybook` | yes | yes: both arguments have a `/` or a `path`, so `hasPath` is true and `resolveTarget` runs first (`storybook/index.ts:29-34`), before any theme.ts lookup; the "theme.ts not found" path is not reached |
| page 422 | `paths.spec.ts:111-121`, `page` with `{name 'x', path 'docs'}` on lib+app, no project; asserts message matches `/lib/`, `/app/`, `/--project/` | yes | yes: Ionic precondition satisfied by fixture; message content can only come from the unresolved-project error |
| storybook 422 | same, `storybook` | yes | yes: `path` set so `hasPath` branch, `resolveTarget` throws the project-list message; `notFound` text carries none of `lib`/`app`/`--project` |

Residual (info): the 400 loop asserts only the exception class, not the message, so a `storybook` failure from a different `SchematicsException` would not be told apart by the assertion itself; source order rules that out today (see above). **F1 closed.**

## Re-judgement of F2 (verified at df354f3)

`paths.spec.ts:43` adds `['componentsx/test', 'src/lib/components/componentsx/test/test.component.ts']` to the C4 table, asserted with `toContain` plus exactly one `.component.ts` (`:60-61`). A substring/startsWith dedupe would strip `componentsx` and fail it. **F2 closed.** Check C4 stands.

## Checks

Carried from cd87630: all 28 checks stand, claims unchanged. Re-proved at df354f3 (gate above): C1..C28 PASS. Evidence citations for C1-C6, C8-C10 in `paths.spec.ts` shift by 0-1 lines; C7 now `paths.spec.ts:71-84`, C11 `:111-121`, C4 `:37-49` (case at `:43`). Other spec files untouched, citations carried from cd87630.

## Coverage

| Set | Status |
| --- | --- |
| page statuses (5) | verified at df354f3: 200 C17 · 409 C15 · 412 C18 · 422 C11 (now runs page) · 400 C7 (now runs page) |
| storybook statuses (5) | verified at df354f3: 200 C22 · 409 C14 · 404 C25 · 409 ambiguous C24 · 422 C11 (now runs storybook) |
| component statuses, Landing doors, dedupe/literal forms, projects, Ionic sections, barrels, config keys | carried from cd87630 (untouched by the fix) |

Note: `checks.md` Coverage rows still cite "C11"/"C7"; they are now truthful. Not edited (verifier writes only this file).

## Findings

| # | Sev | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| F1 | medium | Coverage page/storybook 422, page 400 | proofs did not run page/storybook | closed at df354f3 |
| F2 | low | C4 | substring near-miss untested | closed at df354f3 |
| F3 | low | `paths.spec.ts` C9 | equal-sourceRoot tie unproven; `root`-based selection would still fail C9 | carried from cd87630 |
| F4 | info | `page.spec.ts` | `--routePath` and `--path` on `page` have no proof; not in an AC | carried from cd87630 |
| F5 | info | C28 | source-text regex; would pass on an unused import | carried from cd87630 |

No blocking findings remain.
