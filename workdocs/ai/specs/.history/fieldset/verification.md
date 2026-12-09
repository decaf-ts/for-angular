# Fieldset verification

**Verdict**: PASS
**Profile**: light
**Diff range**: b434f36..b62e44f (HEAD)
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

Every proof below was re-run by this Verifier at HEAD (never trusted from the builder's report). Each proof invocation exited 0 and selected exactly 1 test (`1 passed, 19 skipped` of 20 in `fieldset.component.spec.ts`), so every named test exists and ran. Profile is `light` per checks.md: fault injection and the Coverage recompute do not run at this profile. In their place, each proof's body was read at the assertion level and judged against the mutant that would violate its claim - a passing-but-weaker proof is recorded as a gap, per the pagination C3 lesson. No surviving-mutant candidates were found; the decisive assertions cited below each kill their claim's mutant.

## Checks

Proof command for every row: `npx ng test app --no-watch --include 'src/lib/components/fieldset/**/*.spec.ts' --filter "C<n>:"` (Angular unit-test builder, never `npx vitest`).

| Check | Claim settled | Decisive evidence (file:line, assertion) | Result |
| --- | --- | --- | --- |
| C1 | childOf path walk resolves the parent FormArray; FormArray parentForm taken as-is | fieldset.component.spec.ts:276 `expect(component.formGroup).toBe(root.controls['contacts'])` kills a mutant that skips the walk or stops at the inner FormGroup; :280 `toBe(direct)` kills a mutant that wraps or clones a direct FormArray | PASS |
| C2 | max 1 forces multiple off; not-multiple forces ordenable off | fieldset.component.spec.ts:285-286 `multiple()).toBe(false)` and `ordenable()).toBe(false)` after max 1; :289 ordenable false with multiple false. A mutant dropping either `set(false)` in ngOnInit fails a row | PASS |
| C3 | edit branch for CREATE and single mode (root class, operation class, translated legend, buttons container); read branch for READ with multiple | fieldset.component.spec.ts:298-302 class `dcf-fieldset-component` + class `create`, legend equals the catalog value `catalogFieldset()['add']` (kills a mutant rendering the raw key), `.dcf-buttons-container` truthy; :305 `.dcf-fieldset-component` null under READ; :309 single READ renders the edit root with class `read` | PASS |
| C4 | exactly one layout with active wired children, resolved FormArray as parentForm, current operation | fieldset.component.spec.ts:323-330 `rendered.length).toBe(1)`, `parentForm()).toBe(component.formGroup)`, `operation()).toBe(OperationKeys.CREATE)`, child props `activeFormGroup` 0 and `multiple` false. Kills mutants dropping the wiring or mis-binding parentForm | PASS |
| C5 | refreshing read branch shows the spinner container and no item block | fieldset.component.spec.ts:340-341 `.dcf-loading-container` truthy and `.dcf-fieldset-read-item` null | PASS |
| C6 | valid add appends the value, maps items (first key title, second description, 1-based index), adds one group | fieldset.component.spec.ts:357-363 value `toEqual({name:'John Doe', email:'john@doe.dev'})`, FormArray length 2, `title` 'John Doe', `description` email, `index` 1. Kills the upstream early-break getMapper mutant (description would stay undefined) | PASS |
| C7 | invalid group adds nothing; duplicate sets isUniqueError, renders not_unique with the value, adds nothing | fieldset.component.spec.ts:382-383 zero value and items under a failing required validator; :398 `isUniqueError`).toBe('u1'); :402-404 rendered text contains the catalog not_unique message interpolated with u1; counts stay 1 after the duplicate attempt | PASS |
| C8 | below max the hint renders with 2 and add shows; at max add disappears and max_items_reached renders | fieldset.component.spec.ts:414-415 add label present plus max_items hint with 0-slot 2; :423-429 add label absent, max_items_reached present, max_items absent. Kills a mutant ignoring `max` in canAdd | PASS |
| C9 | update loads the entry and swaps buttons; create updates in place; cancel restores add | fieldset.component.spec.ts:448-451 updatingItem defined, cancel and update_item labels present, add absent; :454 value length still 1 after the updating create (kills an append mutant); :460-462 updatingItem cleared, add back, update_item gone | PASS |
| C10 | reorder 0 to 2 moves the visual item and the FormArray control, renumbers to 1..n, completes once; equal indices no-op | fieldset.component.spec.ts:478-483 titles Bob/Cal/Ann, indices 1..3, FormArray names Bob/Cal/Ann at 0..2, `complete` called once; :487-488 equal indices leave order unchanged and still complete. Kills a mutant moving only the visual items (FormArray name assertions) | PASS |
| C11 | clear disables the group and resets items, value, activePage, isOpen | fieldset.component.spec.ts:503-507 `formArray.disabled).toBe(true)`, items empty, value empty, activePage undefined, isOpen false | PASS |
| C12 | persisted item with repository opens confirm with item/pk/uid and delete role; non-confirm keeps; confirm removes | fieldset.component.spec.ts:529-533 real helper ran (`present` and `onDidDismiss` each once) and the engine-created DcfModalConfirmComponent carries globals role ActionRoles.delete and data `toEqual({item:'Contacts', pk:'id', uid:'u1'})`; :534-535 items and FormArray untouched on cancel; :537-542 confirm removes (items 1, FormArray 1, remaining title u2) | PASS |
| C13 | pk-less item or no repository removes immediately with no dialog | fieldset.component.spec.ts:557-560 and :574-577 `createComponent` never called, boundary `present`/`onDidDismiss` never called, items emptied in both scenarios | PASS |
| C14 | repository-backed removal in UPDATE emits Submit DELETE once with the exact door-4 shape; no repository, CREATE, or pk-less emit nothing | fieldset.component.spec.ts:598-606 one emission `toEqual` the full contract (name Submit, role OperationKeys.DELETE, component, handler undefined, data, context repository + modelName); :619, :635, :649 zero emissions for the three guard cases | PASS |
| C15 | last removal runs clear (items empty, isOpen false); otherwise the active index steps back one | fieldset.component.spec.ts:659-667 index 1 before, 0 after removing item 1, then items empty and isOpen false after the final removal | PASS |
| C16 | READ array renders one read block per entry with entry values; non-array data normalizes to one block; no accordion passed | fieldset.component.spec.ts:680-690 two `.dcf-fieldset-read-item` blocks, two layouts, child props values Ann and the email, `accordion` undefined on the layout instance (door 3), gap collapse; :699-700 scalar via childOf yields one block | PASS |
| C17 | CREATE array data fills FormArray groups (adding when data exceeds them) and derives items | fieldset.component.spec.ts:713-719 FormArray length 2 from 1 group, both groups' control values asserted, value length 2, items 2 | PASS |
| C18 | preset pk merges into the mapper and titles resolve through it | fieldset.component.spec.ts:730-732 `mapper()['id']).toBe('id')` and item title u1. Kills the upstream mutant where a preset pk never reached the mapper | PASS |
| C19 | Dynamic registry resolves the selector and public-apis exports the class | fieldset.component.spec.ts:736-737 `NgxRenderingEngine.components('ngx-decaf-fieldset')` truthy and `api.DcfFieldsetComponent).toBe(DcfFieldsetComponent)` | PASS |
| C20 | end-of-task chain passes excluding the known pre-existing failures; docs excluded per orchestrator directive | In-suite smoke fieldset.component.spec.ts:740-744 (mount renders the edit root, destroy clean; ran alone, exit 0, 1 test). Chain results in the section below | PASS |

## Chain (C20)

| Command | Exit | Outcome |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | 0 | clean |
| `npx tsc -p tsconfig.lib.json --noEmit` | 0 | clean |
| `npx ng lint lib` | 0 | All files pass linting |
| `npx ng test app --no-watch` | 1 | 3 failed, 699 passed, 1 skipped (78 files) - the 3 failures are exactly the excluded known pre-existing set |
| `npm run docs` | not run | excluded by orchestrator directive (BUG-21-09-2026-01/02) - never run, never gated on |

The 3 full-suite failures: src/app/app.component.spec.ts login-layout, src/lib/components/primitives/card/card.component.spec.ts row-layout, src/lib/utils/DecafFakerRepository.spec.ts generator-ordering flake. Both flake-class files were re-run in isolation and are green (renderer include exit 0, 10 of 10; DecafFakerRepository include exit 0, 6 of 6). The first full-suite run showed a wider rotating environment race (13 failures across 4 files, including renderer REV-03 `No Component registered under ngx-decaf-fixture-plain`); the immediate re-run settled at exactly the 3 known failures and the renderer file passes alone - the documented cross-file registration race, not a fieldset regression.

## Boundary audit

`git diff b434f36..HEAD --stat`: exactly 6 files - the 4 fieldset files under src/lib/components/fieldset/, one line in src/lib/components/index.ts, and the new src/stories/fieldset.stories.ts.

- src/lib/components/index.ts: single hunk, single added line `export * from './fieldset/fieldset.component';` positioned between the empty-state and filter exports; `git show HEAD:` of the file contains no container export and no pre-existing line was reordered. (The working tree carries an uncommitted container export plus untracked src/lib/components/container/ and src/stories/container.stories.ts - parallel user WIP outside the audited commit range.)
- No touches to the form directive, layout, modal, searchbar, pagination, filter, engine, i18n data or src/app/ anywhere in the range.

No violation.

## Story gate

- `npm run storybook:build` exits 1. Every error in the log is attributable to src/stories/container.stories.ts (Unable to index, plus TS2353 at 11:3, TS7031 at 12:15, TS1005 at 13:5). Zero errors are attributable to src/stories/fieldset.stories.ts - its iframe bundle (stories-fieldset-stories) is generated and emitted without a single error line.
- Standalone strict typecheck of the story: `npx tsc --noEmit --strict --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --esModuleInterop src/stories/fieldset.stories.ts` exits 0.
- Gate verdict: story accepted per the orchestrator's gating rule (build failure exclusively in the untracked parallel-WIP container story).

## Builder settlements

| Settlement | Judgement |
| --- | --- |
| (a) C12-C14 drive the real presentModalConfirm with IonModal boundary spies and payload asserted on the engine-created DcfModalConfirmComponent | Captures door 2's substance, not a dodge. The helper, the engine creation and the confirm component all stay real; only the jsdom-hostile overlay boundary (present / onDidDismiss) is stubbed, which the Angular vitest builder forces (module mocking forbidden, module exports non-configurable for spyOn). The payload is proven end to end on the created component's globals - role delete and data item/pk/uid (fieldset.component.spec.ts:532-533) - which is stronger than spying helper arguments, and both dismiss branches are exercised (cancel keeps :534-535, confirm removes :537-542, with C14's exact-shape emission at :598-606 closing the chain) |
| (b) inherited `value` model is unknown-typed with an internal accessor carrying the door-1 KeyValue[] contract | Accepted. Angular ModelSignal variance blocks narrowing an inherited model's type parameter; the runtime binding surface and array semantics are unchanged (fieldset.component.ts:234-236, MIGRATION NOTES 11 at :53-55), and every value claim (C6, C11, C17) is asserted through that same runtime surface the accessor reads |
| (c) getActivePage signature divergence - fieldset keeps its own activatePage() wiring | Plan-sanctioned (recorded assumption, L-011; fieldset.component.ts:19-23 and :816-835). The check proves the observable contract, not the overridden symbol: C4 asserts one layout with wired activeFormGroup children, parentForm identity with the resolved FormArray, and the operation |
| (d) getMapper fixed vs upstream early-break | The fix exists precisely because AC 6 and AC 18 demand what upstream never produced (MIGRATION NOTES 3, fieldset.component.ts:24-29 and :904-915), and both demands have killing assertions: C6 title/description/index at fieldset.component.spec.ts:361-363 and C18 pk-resolved titles at :730-732 |
| (e) dropped dead upstream bindings; repository/_data declared locally | No dodge. The local models (fieldset.component.ts:317, :329; MIGRATION NOTES 8 at :44-46) exist only for the guards, and every guard is proven: door 2 persistence gate (C12/C13), door 4 four-case emission gate (C14), and refresh consumption of _data (C8, C10, C11, C16, C17) |

## Gate

`python3 /home/demerson/.agents/skills/spec-lean/scripts/validate_verification.py workdocs/ai/specs/features/phase-3/fieldset` - result recorded after this report was written.

Note: checks.md's header cites the plan at `workdocs/ai/specs/features/fieldset/plan.md`; the approved plan actually lives at workdocs/ai/specs/features/phase-3/fieldset/plan.md. Stale relative path in the artifact header only - checks and plan content match.
