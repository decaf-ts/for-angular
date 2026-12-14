# TICKET-14-12-2026-16 — planner report

**Base commit:** fd63c0b4

Artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-16-crud-fields-register-controls-before-the-session-tracks-field-refs.md` (open, used as source; no new artifact written). Evidence: `evidence/REPRO.md`, `evidence/PROPOSALS.md`, `evidence/session-ref-race.probe.ts.txt` (red-spec template, not runnable from this folder).

> Written by the orchestrator with the owner's explicit authorization (2026-12-14): the planner ran as a session subagent, whose harness refused the report-file write; this is its returned content, verbatim.

## Route

Ticket route. Orchestrated-flow classification:
- Not a fix: nothing is broken, and the ticket's first expected clause already holds.
- Additive optional member on a public interface: no broken contract, no data migration.
- 2 production files + 1 JSDoc-only file, under the 10-file spec threshold. So `TICKET-*.md`.

## Playbook: feature

## Trace

- Entry: an ancestor `render` hook (root / crud-form / layout `@uihandlers({ render })`) runs in `NgxRenderingEngine.bindRegistries` (`NgxRenderingEngine.ts:1567`), right after its node is created.
- Data written before that hook: `prepareChildren` (`:858`, called at `:953`) registers every child control into `session.formGroup` BEFORE the parent is created.
- Data written after that hook: each child goes through `materializeDefinition`:
  1. `session.track(componentRef)` (`:994`, the ONLY `track` call site in `src/lib`);
  2. `hydrate` (`:995`, sets `name()`/`path()`);
  3. `bindRegistries` (`:1007`).
- Children materialize on later change detection. Fieldsets wait for translations first.
- Readers: `DcfBaseDirective.findElement` / `findComponent` (`base.directive.ts:610`, `:638`). Both are a synchronous scan of `session.componentRefs` for the first `name()` match. Their JSDoc says "may not be populated yet — callers retry or wait a tick".

## Still applies / Already resolved?

Partly.
- Expected clause 1 ("control registered before the ref is exposed") ALREADY holds at HEAD by construction (`evidence/REPRO.md`, steps 1-3).
- Clause 2 (a lookup that returns the ref and the control, so an ancestor handler needs no poll) is OPEN.
- `git log` since 2026-12-13 on `NgxRenderingEngine.ts` / `interfaces.ts` / `base.directive.ts` adds no wait. The only commits are `d9bfb272` and `ffd775ca` (node change dispatch and `findComponent`, both synchronous).
- So this is not "Already resolved".

## Upstream comparison

- Upstream `master` (1.7.0, `c7b5fc90`) has no render session, no `componentRefs` and no `findComponent`. An ancestor handler there cannot reach a child component at all.
- By the repo rule "Not done here is not a gap by itself", the missing wait alone is not a defect.
- However, the ticket is a consumer feature request, not a bug claim. It targets a local-only API (the session) that upstream does not have. The request is to finish that local API, not to restore parity.

`DECISION FLAGGED FOR REVIEW: build P2 (additive wait API) vs P0 (no change, document the existing workarounds; upstream parity) — the session and findComponent are local-only additions whose own JSDoc tells callers to poll; finishing them with a wait is a small additive change, while P0 leaves every ancestor-hook consumer with its own timeout loop. If the owner prefers P0, the work shrinks to the JSDoc/skill-doc lines in ## Files and the ticket closes as "expected, documented".`

## Data shape

One optional member on `IDcfRenderSession`, one exported result type and one private waiter map:

- `IDcfRenderedNode` (new, `src/lib/engine/interfaces.ts`): `{ ref: ComponentRef<unknown>; control?: AbstractControl }`.
- `IDcfRenderSession.whenReady?(key: string): Promise<IDcfRenderedNode | undefined>`.
  - The member is OPTIONAL, so the literal fakes keep compiling: `fieldset.component.spec.ts:312`, `base.directive.spec.ts:102`, `renderer/testing/fixture-components.ts`.
- `RenderSession` (in `NgxRenderingEngine.ts`) holds a private waiter map: `Map<string, Array<(n: IDcfRenderedNode | undefined) => void>>`.
  - `whenReady(key)` scans `componentRefs` first, so a match that is already hydrated resolves at once. Otherwise it queues a waiter.
  - `markReady(ref)` is public on the class but NOT on the interface. It reads the instance's `path()` and `name()` signals and tolerates instances without them. It resolves the waiters queued under either key with `{ ref, control: this.formGroup?.get(path() || name()) ?? undefined }`, then deletes them.
  - `destroy()` resolves every pending waiter with `undefined` and clears the map.
  - `whenReady` on a destroyed session resolves `undefined` immediately.
- Key rule: a key matches `name()` OR `path()`. `path()` is the dotted key `controlLookupPath` uses (`form-field.directive.ts:191`). The first match wins, like `findComponent`.
- One engine call: `materializeDefinition` calls `session.markReady(componentRef)` immediately after `NgxRenderingEngine.hydrate(...)`.

## Decision

Proposals are in `evidence/PROPOSALS.md`: P0 no change, P1 directive-level polling, P2 session wait resolved at the engine boundary, P3 name-indexed session registry. Rubric: right boundary, blast radius, testability, smallest diff.

**CHOSEN: P2, trimmed.**
- The engine is the only place that knows when a named node becomes addressable (after `hydrate`).
- `track` has one call site, so one `markReady` call covers every node.
- No polling. The ref and the control come back together, which is the API the ticket expects.
- Destroy settlement is central, and one contract spec can prove it.

Trimmed: NO timeout parameter (YAGNI).
- A node hidden on the operation never materializes, so its wait settles only on destroy.
- The JSDoc tells callers to use `Promise.race` with their own timer.

`DECISION FLAGGED FOR REVIEW: no timeout argument vs whenReady(key, timeoutMs?) — one Promise.race at the call site covers it; add the argument if a second consumer asks.`

`findComponent` / `findElement` keep their synchronous behaviour. Only their JSDoc sentence "callers retry or wait a tick" changes, to a pointer to `session.whenReady`.

Rejected:
- P1: still polling, just moved into the library, and it cannot tell "not yet" from "never".
- P3: a second index to keep consistent with `componentRefs`, plus a rewrite of `findComponent` consumers. Over-sized for one ticket.
- P0: see the flagged decision above.

Docs: NOT `src/lib/components/crud-field/README.md`, because TICKET-14-12-2026-13 edits it in parallel. The new docs go to the interface/class JSDoc, the `base.directive.ts` JSDoc pointer and the renderer skill contract table.

## Files

1. `src/lib/engine/interfaces.ts`: `IDcfRenderedNode`, optional `whenReady?`, JSDoc.
2. `src/lib/engine/NgxRenderingEngine.ts`: `RenderSession` waiter map, `whenReady`, `markReady`, `destroy()` settlement, and one `markReady` call after `hydrate` in `materializeDefinition`. SHARED with BUG-14-12-2026-05, which has uncommitted `translate` hunks (+16 lines at plan time).
3. `src/lib/directives/base/base.directive.ts`: JSDoc of `findElement` / `findComponent` only.
4. `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md`: one row.
5. `src/lib/engine/contract/session-when-ready-contract.spec.ts`: new test file.

Not touched:
- TICKET-14-12-2026-13 files: `src/lib/components/crud-field/**` (component, html, README, spec, story), `src/lib/components/modal/**`, `src/lib/i18n/**` and the pin component.
- BUG-14-12-2026-05 files: `ValidatorFactory*` and `src/lib/engine/uidecorators/**`.

The only overlap with a parallel task is file 2 (BUG-05).

## Throughput

- Blocking first steps: BUG-14-12-2026-05's uncommitted hunks in `NgxRenderingEngine.ts` must be committed before this implementer COMMITS that file. Editing can start earlier.
- Independent workstreams: none worth splitting (2 production files, one data shape).
- Shared mutable state: `NgxRenderingEngine.ts` (with BUG-05). The waiter map is private to `RenderSession` and settled in `destroy()`.
- Smallest safe decomposition: ONE implementer, two slices: red contract spec, then interface + session + engine call + docs (green).

## Live scenario (reviewer reruns at head)

The surface is the contract spec run through the package script (the consumer is handler code).

Main case: a model's ROOT `@uihandlers({ render })` hook calls `session.whenReady('b')`. It passes when all of these hold:
- the promise resolves with no timer and no poll;
- `ref.instance.name() === 'b'`;
- `control === session.formGroup.get('b')`;
- `findComponent('b')` is still `undefined` at the same hook time.

Other cases:
- An already-rendered key resolves at once.
- A nested `@uichild` field resolves by its dotted `path()`.
- A key that never materializes settles `undefined` on `destroy()`, and at once when `whenReady` is called after destroy.
- READ operation: `control` is undefined.

## Baseline gates (2026-12-14, HEAD fd63c0b4 + parallel tasks' working-tree edits)

- Scoped specs, ONE call, 34 s wall, **Test Files 28 passed (28)**, EXIT 0:
  `npm run test:fast -- --include='**/engine/NgxRenderingEngine.spec.ts' --include='**/directives/base/base.directive.spec.ts' --include='**/components/fieldset/fieldset.component.spec.ts' --include='**/engine/contract/*.spec.ts' --include='**/components/renderer/renderer.component.spec.ts'`
- `npm run lint`: "All files pass linting.", EXIT 0, 13 s.
- Typecheck: no package script. Type errors surface through the spec compile.
- Full suite: not baselined (~6 min, parallel agents). It is the FINAL gate, because the engine is shared code.

## Complexity

- Score: 3
- Justification: 2 production files + 1 JSDoc-only file + 1 skill-doc row + 1 new contract spec, 0 one-way doors (optional additive member), ~7 checks, one engine call site. The only risk is the commit ordering on the shared `NgxRenderingEngine.ts` with BUG-14-12-2026-05.

## Skills (by path)

Repository skills, read first:
- `workdocs/ai/skills/decaf-angular-renderer/SKILL.md` (+ `references/decorators-engine-contract.md`)
- `workdocs/ai/skills/decaf-angular-testing/SKILL.md`
- `workdocs/ai/skills/decaf-angular-component/SKILL.md`

Global skills:
- `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`
- `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`
- `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`
- `/home/demerson/development/saaskit/utils/ai/skills/code-reviewer/SKILL.md` (reviewer)

## Tokens

- planner: not available (the proposals subagent reported 115467 subagent tokens; the planner's own counts are not exposed)

---
*(Implementer appends the completion report below this line, keeping every planner section unchanged — the score and the decision are never removed or changed.)*


## Owner decision 2026-12-14

Alternative A wins: use the field's own render hook (`@uionrender`), where the field ref is
tracked and its control registered. P2 (`session.whenReady`) is rejected: no new engine code.
The gap is already resolved in the consumer that opened the ticket:
`/home/demerson/development/saaskit/cleancrew/src/app/handlers/ChangePinHandler.ts:57`
(`host.session?.()?.componentRefs.find((r) => r.instance === host)` inside the field's own hook);
`src/app/handlers/LoginHandler.ts:41` there may switch to `findElement`/`findComponent`, which now exist.

## Implementer (docs-only)

- Commit `ea304a2c` `DECAF-26 docs(engine): document reaching a field ref and control from its render hook`:
  `src/lib/directives/base/base.directive.ts` (findElement/findComponent JSDoc),
  `src/lib/components/crud-field/README.md` (recipe "Reaching a field's ref and control from a handler"),
  `workdocs/ai/skills/decaf-angular-renderer/references/handler-driven-state.md` (rule bullet).
  No production code, no new spec.
- `npm run lint`: exit 0, "All files pass linting."

## Tokens

Not available.

STATUS: DONE
