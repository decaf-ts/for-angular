# Entry component contract port checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/harness-file-preview*.spec.ts' --include='**/harness-rewind-confirm*.spec.ts' --include='**/harness-workspace-files-tab*.spec.ts' --include='**/harness-workspaces-page.component.spec.ts'`
Run lint: `rtk proxy npm run lint`
Plan: `workdocs/ai/specs/features/entry-component-contract-port/plan.md`

27 checks in 4 slices · 0 one-way doors · 0 open, of which 0 block

## Checks

### S1 - Roadmap and inventory

**C1** - `roadmap.md` carries 173 rows, ordered newest-first with contiguous indexes, valid status vocabulary, and rows 1-2 are the two components assigned to this spec as `in spec entry-component-contract-port` (AC 1, 3, 5)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs`

**C2** - Every `ported` row re-audits green against the filesystem: component `.ts`, `.html`, `.scss`, `theme.ts`, README, spec, dark-mode story, `@Dynamic()`, OnPush, `IDecafComponent`/base, no relative `src/lib` import and no off-palette hex (AC 2, 4)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs`

### S2 - HarnessFilePreviewComponent

**C3** - The component lives at `src/harness-ui/workspaces/harness-file-preview/` with the six contract artifacts and the flat file is gone (AC 6)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C4** - The selector, the four inputs and the absence of outputs are unchanged, and the spec exercises each input (AC 7)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts

**C5** - The class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property (AC 8)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C6** - Every `theme.ts` class slot renders through the DOM: surface, image, loading, pre, markdown, heading1-5, list, quote, hr, link and empty (AC 9)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts

**C7** - The component implements `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`, `elementClass`), carries `@Dynamic()` and OnPush, and toggles the dark palette class from the media service (AC 10)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C8** - An image preview without an `imageUrl` renders `ngx-decaf-spinner` with `role="status"` and the translated `harness.workspaces.fileLoading` text (AC 11)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts

**C9** - The hook classes stay on the rendered elements and the workspace page consumer spec passes unchanged (AC 12)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab.component.spec.ts

**C10** - The component's own `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values and zero relative `src/lib` imports (AC 13)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C11** - The component README documents what it is, the four inputs, the kind classification, the markdown subset, the link policy, the loading state and the gotchas (AC 14)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

### S3 - HarnessRewindConfirmComponent

**C12** - The component lives at `src/harness-ui/chat/harness-rewind-confirm/` with the six contract artifacts and the flat file is gone (AC 15)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C13** - The selector, all 13 inputs and both outputs are unchanged, and one activation emits exactly one `accept` or one `dismiss` (AC 16, 20)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts

**C14** - The class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property, and the action controls render through `ngx-decaf-button` with the busy state bound to `disabled` (AC 17, 20)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C15** - Every `theme.ts` class slot renders through the DOM: backdrop, dialog, title, body, facts, running, preview, error, actions, cancel, confirm and focus (AC 18)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts

**C16** - The component implements `IDecafComponent`, `@Dynamic()` and OnPush, and toggles the dark palette class from the media service (AC 19)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C17** - The dialog keeps `role="dialog"`, `aria-modal="true"`, both aria ids, initial focus on Cancel, the Tab and Shift+Tab trap, Escape dismiss, backdrop dismiss while idle and the busy lockout (AC 21)
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-rewind-confirm.stories.spec.ts

**C18** - The component README documents the API, the focus and keyboard contract, the consumer-owned translation keys and the gotchas (AC 22)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

### S4 - Stories, evidence and gates

**C19** - The file-preview story keeps every input and variant covered and closes with a `Dark mode` story that enters dark and carries the in-canvas toggle (AC 23, 24)
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-file-preview.stories.spec.ts

**C20** - The rewind story keeps every input and state covered and closes with a `Dark mode` story that enters dark and carries the in-canvas toggle (AC 23, 24)
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-rewind-confirm.stories.spec.ts

**C21** - Before and after screenshots exist for both components in light and dark under `workdocs/ai/reports/entry-component-contract-port-shots/`, each indexed in `evidence/index.md` with what it proves (AC 25)
Proof: browser - open the file-preview and rewind-confirm stories before and after the change, save the four before and four after shots, and index each file

**C22** - The evidence index records the scoped unit run, lint, spec typecheck and lib typecheck commands with their exit status at the reviewed HEAD (AC 26)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port/evidence/index.md` and read the four command blocks

**C23** - Both `check-roadmap.mjs` modes exit 0 at the reviewed HEAD (AC 27)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs`
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C24** - The entry README states that the two converted screens follow the `theme.ts` contract while the remaining screens keep the inline-style parity (AC 28)
Proof: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`

**C25** - The scoped unit run passes: four component/story spec files plus the two affected workspace consumer specs (AC 24)
Proof: run unit | ✓ for-angular-app src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-file-preview.stories.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-rewind-confirm.stories.spec.ts

**C26** - Lint passes (AC 26)
Proof: run lint | All files pass linting.

**C27** - Both TypeScript gates pass (AC 26)
Proof: `npx tsc -p tsconfig.spec.json --noEmit`
Proof: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| secondary-entry components (173) | table-driven over all 173 rows C1 · every `ported` row re-audited C2 | - |
| roadmap statuses (4) | `ported` C2 · `pending` C1 · `in spec` C1 · `done` C1 | - |
| file-preview contract artifacts (13) | `.ts` C3 · `.html` C3 · `.scss` C3 · `theme.ts` C6 · README C11 · spec C4 · story C19 · dark story C19 · `@Dynamic` C7 · OnPush C7 · `IDecafComponent` C7 · palette C10 · isolation C10 | - |
| file-preview theme slots (11) | surface C6 · image C6 · loading C8 · pre C6 · markdown C6 · heading1-5 C6 · list C6 · quote C6 · hr C6 · link C6 · empty C8 | - |
| rewind contract artifacts (13) | `.ts` C12 · `.html` C12 · `.scss` C12 · `theme.ts` C15 · README C18 · spec C13 · story C20 · dark story C20 · `@Dynamic` C16 · OnPush C16 · `IDecafComponent` C16 · palette C12 · isolation C12 | - |
| rewind theme slots (12) | backdrop C15 · dialog C15 · title C15 · body C15 · facts C15 · running C15 · preview C15 · error C15 · actions C15 · cancel C15 · confirm C15 · focus C15 | - |
| rewind dialog states (6) | dialog semantics C17 · initial focus C17 · tab trap C17 · escape C17 · backdrop C17 · busy lockout C17 | - |
| rewind outputs (2) | `accept` C13 · `dismiss` C13 | - |
| evidence shots (8) | before light C21 · before dark C21 · after light C21 · after dark C21 · file-preview pair C21 · rewind pair C21 · index line C21 · observation C22 | - |
| gates (4) | unit C25 · lint C26 · spec typecheck C27 · lib typecheck C27 | - |

## Swept

- validation: C4, C13
- failure modes: C8, C17
- idempotency: n/a - presentational components with no retries or writes
- authorization: n/a - no data access and no route
- concurrency: n/a - no shared mutable state; inputs only
- data lifecycle: n/a - stateless components; nothing is persisted
- dependency failure: n/a - no external call; the image URL is supplied by the host
- state transitions: C8, C17
- observability: n/a - no logging requirement in this slice

## Handoff

- **Base commit:** `dad2711617f9e4914e95047d4e16a76f1916a3cc` (branch `newForAngularMigrations`, 2026-12-16)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baseline scoped unit run green at `dad27116` (4 files, 45 tests); lint green; both typechecks green
- **Abandoned:** none
- **Walked:** baseline Storybook stories render; the before shots are taken from the existing stories by the implementer
