---
author: claude
session: team-mode
date: 2026-12-19
---

# BUG-19-12-2026-03 - route-access-doc-contract C21 fails: spec expects old README wording

## What was being done when it was found

2026-12-19, the reviewer of BUG-19-12-2026-01 ran the full suite (`npm run test:fast`) on
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (branch `DECAF-26_newForAngular`,
base commit `b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a`). Not caused by that task: the failure
is already present at the base commit.

## Symptom and evidence

Result of the full run: 1 failed, 8650 passed.

The failing test is `C21: route decorator README matches emitted contract` in
`src/lib/engine/contract/route-access-doc-contract.spec.ts`:

- Line 83 expects the README to contain:
  `a bare function (recorded as \`canActivate\`)`
- `src/lib/engine/uidecorators/README.md:31` now reads:
  "The optional third argument accepts a bare function or guard class (recorded as `canActivate`) or an
  `IUiGuardSlots` object with one or more Angular guard callbacks or guard classes."

The README wording changed; the spec string did not. Cause: commit `43450dd1`
(`feat(guards): add optional DcfGuard and accept guard classes in slot decorators`) updated the
README to mention guard classes and did not update the spec.

## Reproduce

```
npm run test:fast -- --include='lib/engine/contract/route-access-doc-contract.spec.ts'
```

## Suggested fix

Update the expected string at line 83 of the spec to match the current README wording
(or the README wording to match the spec, if the old phrase is the intended contract). Then check the
other README assertions of the same spec (lines 82-99 and the rest of the C21 block) against the
current README, since the same commit may have changed them too. Re-run the reproduce command and
confirm the file passes.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
