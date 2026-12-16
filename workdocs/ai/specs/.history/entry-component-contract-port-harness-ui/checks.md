# Entry component contract port — harness-ui slice: session activities checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-ui/plan.md`

22 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

## Checks

### S1 - HarnessSessionActivitiesComponent

**C1** - The component folder carries the six contract artifacts and `public-api.ts` keeps the folder export (AC 1)
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C2** - The selector, the `sections` input with its `[]` default, the public `open` signal, `toggle()` and the absence of outputs are unchanged; the spec drives each input and the DOM (AC 2)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C3** - The class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property (AC 3)
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C4** - Every `theme.ts` slot and every `dot` status key renders through the DOM: root, header, toggle, chevron, total, sections, section, sectionHeader, sectionTitle, count, items, item, dot, text, itemText, itemDetail, time and status, and the seven statuses attention, running, waiting, done, failed, canceled and inactive (AC 4)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C5** - The component implements `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`, `elementClass`), carries `@Dynamic()` and OnPush, and toggles the dark palette class from the media service (AC 5)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C6** - An empty input and an input where every section is empty or disabled render no group element and no text (AC 6)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C7** - Enabled non-empty sections order by `order` then `key` and render their section and count testids; an empty or disabled contributor renders no header and no card (AC 7)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/session-activities-model.spec.ts

**C8** - The data-testid contract holds for the group, toggle, total, sections, section counts and items; each item keeps its `data-status`, title, text, optional detail and literal string time (AC 8)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C9** - Each of the seven statuses renders its `harness.sessionPanel.activityStatus.<status>` key with the literal fallback: attention, running, waiting, done, failed, canceled, inactive (AC 9)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C10** - An `uncounted` section renders no count badge and is excluded from the total; the total badge renders only when at least one visible section is counted (AC 10)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C11** - The toggle flips `open`, `aria-expanded` follows it, and the sections body appears and disappears with the same activation (AC 11)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-session-activities.stories.spec.ts

**C12** - The component's `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values and zero relative `src/lib` imports (AC 12)
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C13** - `session-activities-model.ts` keeps its public exports and behavior, and its 29 tests pass unchanged (AC 13)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/session-activities-model.spec.ts

**C14** - The component README documents what it is, the consumer API, the projection and ordering rules, the i18n keys and fallbacks, the data-testid contract, the gotchas and the spec command (AC 14)
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

### S2 - Story, evidence, shared roadmap and gates

**C15** - The story keeps Default, Statuses, Uncounted, Empty, Hidden sections and Collapsed and closes with a `Dark mode` story that enters dark and carries the in-canvas toggle (AC 15)
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-session-activities.stories.spec.ts
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green

**C16** - Before and after screenshots exist in light and dark under `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/`, each indexed in `evidence/index.md` with what it proves (AC 16)
Proof: browser - open `Components/Harness/Session Activities` before and after the change, save the four before and four after shots, and index each file

**C17** - The evidence index records the scoped unit run, lint, spec typecheck and lib typecheck with their exit status at the reviewed HEAD (AC 17)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-ui/evidence/index.md` and read the four command blocks

**C18** - Shared roadmap row 3 is `in spec entry-component-contract-port-harness-ui` in `roadmap.md` and `evidence/inventory.tsv`, row 4 stays outside this spec, and both roadmap and contract gates exit 0 (AC 18)
Proof: run roadmap | check-roadmap: 173 rows, 48 ported, 125 pending
Proof: run contract | check-harness-contract: row 3 assigned to this spec, contract green
Proof: run contract-state | check-harness-contract: row 3 assigned to this spec

**C19** - The entry README names the session activities screen among the `theme.ts`-converted screens (AC 19)
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C20** - The scoped unit run passes: the component, the projection model and the story spec (AC 15, 17)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/session-activities/session-activities-model.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-session-activities.stories.spec.ts

**C21** - Lint passes (AC 17)
Proof: run lint | All files pass linting.

**C22** - Both TypeScript gates pass (AC 17)
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C4 · README C14 · spec C1 | - |
| theme slots (18) | root C4 · header C4 · toggle C4 · chevron C4 · total C4 · sections C4 · section C4 · sectionHeader C4 · sectionTitle C4 · count C4 · items C4 · item C4 · dot C4 · text C4 · itemText C4 · itemDetail C4 · time C4 · status C4 | - |
| dot status keys (7) | attention C4 · running C4 · waiting C4 · done C4 · failed C4 · canceled C4 · inactive C4 | - |
| public API members (5) | selector C2 · sections C2 · open C11 · toggle C11 · no outputs C2 | - |
| section rules (6) | empty input C6 · all disabled C6 · empty contributor omitted C7 · ordering C7 · uncounted badge C10 · total badge C10 | - |
| item fields (6) | testid C8 · data-status C8 · title C8 · text C8 · detail C8 · time C8 | - |
| data-testids (6) | group C2 · toggle C2 · total C10 · section C7 · section count C7 · item C8 | - |
| item statuses (7) | attention C9 · running C9 · waiting C9 · done C9 · failed C9 · canceled C9 · inactive C9 | - |
| stories (7) | Default C15 · Statuses C15 · Uncounted C15 · Empty C15 · Hidden sections C15 · Collapsed C11 · Dark mode C15 | - |
| shots (4) | before light C16 · before dark C16 · after light C16 · after dark C16 | - |
| gates (4) | unit C20 · lint C21 · spec typecheck C22 · lib typecheck C22 | - |
| shared roadmap state (3) | `roadmap.md` row 3 C18 · `inventory.tsv` row 3 C18 · row 4 out of scope C18 | - |

## Swept

- validation: existing - `session-activities-model.ts` normalizes malformed items and coerces an unknown status to `inactive`, proven by the 29 model tests in C13
- failure modes: C6, C10
- idempotency: n/a - read-only presentational component, no writes or retries
- authorization: n/a - no data access, route or host API
- concurrency: n/a - pure inputs plus one local `open` signal; no shared mutable state
- data lifecycle: n/a - nothing is persisted
- dependency failure: n/a - no external call; sections arrive already projected from the host
- state transitions: C11, C10
- observability: C2, C8, C10 - `role="status"` total, `aria-live` section counts, `aria-expanded` toggle

## Handoff

- **Base commit:** `77b8118acaf6ce22340a949f0a91ba0490ec0b5d` (branch `newForAngularMigrations`, 2026-12-16)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baseline scoped unit run green at `77b8118a` (3 files, 40 tests); lint green; both typechecks green; parent roadmap gate green after the row 3 assignment
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer takes the before shots from the existing Storybook story
