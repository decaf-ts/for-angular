# Handlers children demo checks

Profile: light
Plan: `workdocs/ai/specs/handlers-children-demo/plan.md`

8 checks in 2 slices · 0 one-way doors · 0 open

## Checks

### S1 - the route shows which handler each child runs · 5 files · ~12k

**C1** - The route renders the root form with the three fieldsets and the grandchild fieldset, no console error (AC 1)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "renders the three children and the grandchild"

**C2** - The inherited child toasts `Child render [inherited]` once (AC 2)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "inherited child runs the linked model handler once"

**C3** - The declared child toasts `Child render [declared]` once and the linked handler's toast never appears (AC 3)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "declared handlers replace the linked model handlers"

**C4** - The nested toast appears once and the grandchild toast twice (AC 4, known defect)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "grandchild render hook fires twice when parent fieldset activates (known lifecycle behavior)"

**C5** - The root fires nothing and the total is exactly five toasts (AC 5, AC 6)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "root has no hook and total is five render toasts"

### S2 - the route is reachable and guarded by the probe · 3 files · ~4k

**C6** - Menu label key exists in `en` and `pt` (AC 7)
Proof: `npx ng test app --watch=false --include='**/handlers/child-handlers-demo.spec.ts'` test "menu label key is translated in en and pt"

**C7** - `ROUTES` in the probe lists the path (AC 8)
Proof: `node -e "import('node:fs').then(f=>{if(!f.readFileSync('bin/route-probe.mjs','utf8').includes(\"'/handlers/children'\"))process.exit(1)})"`

**C8** - In the browser the probe records the five toasts and no console error for the path (AC 8)
Proof: `ONLY=/handlers/children BASE=http://localhost:4200 OUT=/tmp/children-probe.json node bin/route-probe.mjs` then read `toasts` and `errors` in the output file

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| render toasts (5) | inherited C2 · declared C3 · nested C4 · grandchild first run C4 · grandchild second run C4 | - |
| handler classes that must NOT toast (2) | linked-to-declared C3 · root C5 | - |
| menu locales (2) | en C6 · pt C6 | - |
| `GET /handlers/children` statuses (1) | 200 C1 | - |

- Claims naming a route or response shape: C1, C8 - each crosses the route boundary
- No other check claims more than the single case its proof exercises

## Swept

- validation: n/a - the demo form is never submitted
- failure modes: C1
- idempotency: C5
- authorization: n/a - the handlers group has no guard
- concurrency: n/a - five hook runs fire on render and each toast is awaited by the spy
- data lifecycle: n/a - nothing is persisted
- dependency failure: n/a - no external dependency
- state transitions: n/a - single render, no state machine
- observability: C8

## Out of scope

- Array-valued `@uichild` in the browser - needs `_data` and persistence; pinned by `ui-decorators-contract.spec.ts`

## Handoff

- Implementer: Codex, gpt-6-luna, reasoning high, isolated worktree (owner named Codex; user rule: Luna always high)
- S1 + S2 = ~16k, all in `src/app` plus one line in `bin/route-probe.mjs`; under the budget - one builder
