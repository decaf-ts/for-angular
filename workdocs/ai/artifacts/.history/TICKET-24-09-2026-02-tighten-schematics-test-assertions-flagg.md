# TICKET — Tighten Schematics Test Assertions

**Found:** 2026-09-24  
**Context:** Verification of spec-lean feature `schematics` (spec folder `workdocs/ai/specs/features/schematics/`, report `verification.md`)  
**Identified by:** Independent Verifier

## What was being done

On 2026-09-24, the independent Verifier of the spec-lean feature `schematics` completed verification against profile `light`. All 23 checks passed, but precision gaps were recorded: no check is red, yet a plausible wrong implementation would still pass these tests. Profile `light` does not inject faults, so the gaps identified are places where a surviving mutant is likely.

## What is missing

Stronger assertions in the schematics test suites. Currently, weak assertions remain in place at these locations, each preventing full proof of the claim in `checks.md`:

| Check | File | Lines | Gap | Impact |
|-------|------|-------|-----|--------|
| C12 | `schematics/tests/storybook.spec.ts` | 191–193 | Only `// TODO: ...` lines are asserted; nothing asserts the story invents no option values for an unresolved slot (no `options:` entry for it). | Regression in slot handling could ship green. |
| C16 | `src/stories/utils/story-meta.spec.ts` | 34 | Router provider only asserted as `providers.length > 0`, not as the output of `provideRouter([])` (source: `src/stories/utils/story-meta.ts:18`). | Wrong provider signature would pass. |
| C10 | `schematics/tests/storybook.spec.ts` | 92–106, 107 | Gallery values are bare substrings that the `options:` line already satisfies; the nested Record slot only asserts the story name, not its inner values. | Malformed gallery data could ship. |
| C13 | `schematics/tests/storybook.spec.ts` | 212 | `dcf-palette-dark` is asserted anywhere in the file, not as the wrapper inside the `Dark` story. | Palette scope regression could ship. |
| C18 | `src/stories/utils/story-meta.spec.ts` | 51–54 | Only `getStoryMeta.toString()` is scanned, not the whole helper file `src/stories/utils/story-meta.ts`. | Forbidden names could hide elsewhere in the module. |
| C20 | `schematics/tests/build.spec.ts` | 70–71 | Falls back to the root `package.json` when `dist/lib/package.json` is absent, so the test passes without checking dist. | Build output validation is bypassed. |
| C22 | `schematics/tests/build.spec.ts` | 113–117 | Asserts file existence only, not contents, and runs SchematicTestRunner on the built collection instead of `ng g` through the CLI. | Generated file correctness is not verified. |

## Suggested fix

Strengthen assertions only — never weaken or delete an existing assertion and never edit `checks.md`.

Examples of the strengthening pattern:

- **C10:** Assert the gallery template of each story (all values of each union form) and the inner values of the nested Record slot, not only the story name.
- **C12:** For each unresolved slot, assert that the story has no `options:` entry for it and contains no value the fixture never declared, in addition to the `// TODO: ...` line.
- **C16:** Assert the exact `provideRouter([])` provider or a router token, not just `length > 0`.
- **C18:** Scan the whole helper file `src/stories/utils/story-meta.ts`, not just `getStoryMeta.toString()`.
- **C20:** Make the C20 test fail when `dist/lib/package.json` is missing, instead of falling back to the root `package.json`; the published file is the mandatory proof.
- **C22:** Compare generated file contents, not just existence. Run `ng g` through the CLI, not only SchematicTestRunner on the built collection.
- **C13:** Scope the `dcf-palette-dark` assertion to the `Dark` story block, not anywhere in the file.

Optionally validate by running fault injection: flip a condition in `schematics/src/storybook/parser.ts` or `index.ts` inside a scratch git worktree and confirm each strengthened test now catches the mutant.

**Test commands:**
```bash
npm run test:schematics
npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts
```

**Start with:** `schematics/tests/storybook.spec.ts`, `schematics/tests/build.spec.ts`, and `src/stories/utils/story-meta.spec.ts`.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
