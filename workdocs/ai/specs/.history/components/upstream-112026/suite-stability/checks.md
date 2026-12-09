# Full suite stability checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose`

**Approved**: 2026-11-12 - user: "manda um subagent com codex terra 6 em medium fazer isso"

## Intent

P-016: the full `ng test app` suite fails intermittently in specs outside the rebuilt entries (2 of 6 runs on a quiet machine with identical code; more under load): `operation-visibility-contract.spec.ts` (handlers query on `DcfLayoutComponent`), a Vitest `[birpc] function "toJSON" not found` unhandled rejection attributed to `NgxRenderingEngine.spec.ts`, renderer specs around `renderer.component.spec.ts:312/403`, and focus assertions in `tab`, `storyboard-tutorial`, `multi-input` and `menu` specs. Find each root cause (real-time waits, focus without an attached document, timers not flushed, state or DOM hosts leaking between specs, unhandled promises, errors carrying non-serializable objects to the Vitest worker) and fix it in the spec or, when the defect is in the code under test, in that code with a regression test. Never weaken an assertion, raise a timeout to hide a race, skip a test or retry inside a test.

## Checks

**C1** - Each flaky spec named above has a stated root cause and a fix in `pendings.md` P-016 (file, cause, fix)
Proof: `grep -A0 "P-016" workdocs/ai/specs/components/upstream-112026/pendings.md | grep -qi "root cause"`

**C2** - No assertion was weakened, no test skipped, no timeout raised to pass: the diff adds no `.skip`, `.only`, `.todo`, `retry` or larger timeout values
Proof: `! git diff HEAD -- 'src/**/*.spec.ts' | grep -E "^\+.*(\.skip\(|\.only\(|\.todo\(|retry|timeout: *[0-9]{5,})"`

**C3** - The full suite passes three consecutive runs
Proof: `for i in 1 2 3; do NO_COLOR=1 npx ng test app --watch=false > /dev/null 2>&1 || exit 1; done`

**C4** - No unhandled rejection or error is reported in a full run
Proof: `! NO_COLOR=1 npx ng test app --watch=false 2>&1 | grep -E "Unhandled (Rejection|Error)"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| flaky specs (7) | operation-visibility C1 · NgxRenderingEngine C1 C4 · renderer C1 · tab C1 · storyboard C1 · multi-input C1 · menu C1 | - |

## Swept

- validation: n/a - test infrastructure
- failure modes: C4 (unhandled errors)
- idempotency: C3 (repeat runs)
- authorization: n/a - test infrastructure
- concurrency: C3 (parallel test workers)
- data lifecycle: C1 (state leaking between specs)
- dependency failure: n/a - no remote dependency
- state transitions: n/a - test infrastructure
- observability: C4 (worker errors)

## Handoff

- **Settled mid-build:** none
- **Dispatched:** Codex Terra (gpt-6.1-terra, medium) in `.claude/worktrees/stability` (branch `wt/stability`)
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
