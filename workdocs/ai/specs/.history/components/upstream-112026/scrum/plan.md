# Scrum

**Approved**: 2026-11-12 - user: "quando for entregando você vai mandando o proximo enquanto revisa"; answer to the scrum question: "ngx-decaf-select nos dois"; series answers the same day: "ngx-decaf-* kebab (Recomendado)", "Corrige e lista (Recomendado)"; direction: "muita atenção a requisitos de acessibilidade"

## Problem

`@decaf-ts/for-angular/scrum` still ships the upstream `SprintSelectorComponent` (`decaf-sprint-selector`), `SprintBoardComponent` (`decaf-scrum-sprint-board`) and `BacklogComponent` (`decaf-scrum-backlog`): `host:` metadata on all three, three SCSS files with no Tailwind theme, no `theme.ts`, no component README, no `IDecafComponent` members and no palette reaction, hardcoded English for every label and status text, native `<select>` controls, all files in one flat `components/` folder, no unit spec and no story in this repository. It does not follow the repository component contract. Its kanban imports were only renamed by the kanban spec (P-015).

When this ships, scrum is `ngx-decaf-sprint-selector`, `ngx-decaf-scrum-sprint-board` and `ngx-decaf-scrum-backlog` (`DcfSprintSelectorComponent`, `DcfScrumSprintBoardComponent`, `DcfScrumBacklogComponent`) under the contract, one folder per component, translated by default in `en`/`pt`, with sprint choice and sprint assignment through `ngx-decaf-select`, accessible per WCAG 2.2 AA, its behaviour proven by Vitest specs written from this contract, and a story set that covers the three upstream stories.

Upstream contract (read from `src/scrum/components/*` at 178cd02): selector inputs `sprints`, `selectedSprintId`, `label`, `placeholder`, `disabled`, `loading`, `instanceId`, output `sprintSelected` (`sprintId` or `null`); controlled (the control snaps back to `selectedSprintId` after every change); status text while loading and when there is no sprint. Sprint board inputs `items`, `config` (required), `sprintId` (required), `selectedId`, `readonly`, `disabled`, `loading`, `error`, `filter`, `label`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`, `showDragHandles`, `instanceId`; outputs `taskMoved`, `taskReordered`, `taskSelected`, `taskEditRequested`, `selectionCleared`, `taskMoveRejected`, `retryRequested`; it shows only the items of `sprintId` on a kanban board and adds `sprintId` to every kanban event. Backlog inputs `items`, `config` (required), `sprints`, `selectedId`, `readonly`, `disabled`, `loading`, `error`, `filter`, `label`, `columnTitle`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`, `assignmentLabel`, `assignmentPlaceholder`, `showDragHandles`, `instanceId`; outputs `backlogReordered`, `backlogReorderRejected`, `sprintAssignmentRequested`, `sprintAssignmentRejected`, `taskSelected`, `taskEditRequested`, `selectionCleared`, `retryRequested`; it shows the items without a sprint in one kanban column (`SCRUM_BACKLOG_COLUMN_ID`) with a sprint assignment control per card; assignment is controlled and refused with `disabled`, `readonly`, `loading`, `error`, `unchanged`, `unknown-sprint`. Both boards project the host card template (`[ngx-decaf-kanban-card]`). Public helper `scrumSprintIdOf`, constant `SCRUM_BACKLOG_COLUMN_ID` and the types of `scrum.types.ts`.

## Shape

Reuses `DcfKanbanBoardComponent` and `DcfKanbanCardDirective` from `@decaf-ts/for-angular/kanban`, `ngx-decaf-select` (`DcfSelectComponent`) from the root lib, `IDecafComponent`, `NgxMediaService`, the translate pipe and `getStoryMeta`. The kanban rules are proven by the kanban specs; this spec proves what scrum adds.

1. `sprint-selector` (exists) moves to `src/scrum/components/sprint-selector/` with the six contract files
2. `scrum-sprint-board` (exists) moves to `src/scrum/components/scrum-sprint-board/` with the six contract files
3. `scrum-backlog` (exists) moves to `src/scrum/components/scrum-backlog/` with the six contract files
4. `shared scrum types` (exists) `scrum.types.ts` becomes `src/scrum/types.ts`, `src/scrum/interfaces.ts`, `src/scrum/constants.ts` and `src/scrum/helpers.ts` (`scrumSprintIdOf`), same public names
5. `public-api` (exists) exports the three components, their themes, the types, the constant and the helper
6. `stories` (new) `src/stories/scrum.stories.ts`
7. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/scrum/**/*.spec.ts`
8. i18n catalogs (exist) get the `component.scrum.*` keys in `en` and `pt`

```mermaid
flowchart LR
  A[scrum-backlog] -->|1 composes| K[kanban board]
  B[scrum-sprint-board] -->|2 composes| K
  C[sprint-selector] -->|3 renders| S[ngx-decaf-select]
  A -->|3 renders| S
  D[shared scrum types] -->|4 typed by| A
  A -->|5 exports| P[public-api]
  P -->|6 rendered by| H[stories]
  T[test config] -->|7 runs| A
  I[i18n catalogs] -->|8 keys| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the three components are renamed (AD-007); label and status texts default to translated keys (AD-005); sprint choice and sprint assignment use `ngx-decaf-select` instead of a native `<select>` (AD-012); a11y defects are fixed (AD-010); `host:` metadata is replaced by template bindings |
| stored data | none |
| readers | none in the repo outside `src/scrum` |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfScrumBacklogComponent } from '@decaf-ts/for-angular/scrum'` | alias exports of the upstream names: rejected by AD-007 |
| `ngx-decaf-select` for sprint choice and assignment | `<ngx-decaf-select [options]="sprintOptions()" ...>` inside the selector and inside each backlog card | the native `<select>` of upstream: rejected by AD-012 |
| Shared types at the entry root | `import type { ScrumConfig } from '@decaf-ts/for-angular/scrum'` (names unchanged) | types inside one component `theme.ts`: three components share them |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export `DcfSprintSelectorComponent` (`ngx-decaf-sprint-selector`), `DcfScrumSprintBoardComponent` (`ngx-decaf-scrum-sprint-board`), `DcfScrumBacklogComponent` (`ngx-decaf-scrum-backlog`), each with `@Dynamic()`, OnPush and `IDecafComponent`, their three themes, `scrumSprintIdOf`, `SCRUM_BACKLOG_COLUMN_ID` and every upstream type name from `src/scrum/public-api.ts`; no upstream class name or `decaf-*` selector SHALL remain in `src/scrum/**`.
2. Each component folder SHALL contain exactly its `README.md`, `.component.html`, `.component.scss`, `.component.spec.ts`, `.component.ts` and `theme.ts`; the components SHALL use `templateUrl`/`styleUrl`, no `host:` metadata, no decorator-style inputs/outputs, `imports: [CommonModule, ...]`; `src/scrum/components/` SHALL hold no loose file.
3. Each component SHALL expose its upstream inputs and outputs as signals with the upstream names (the `readonly` alias kept) and the `IDecafComponent` members `className`, `uid`, `locale` (model), `refreshing` (model), `enableDarkMode`, with `elementClass` joining theme and caller classes; the id prefix SHALL be `instanceId()` when set, else `uid()`.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular` and from kanban `@decaf-ts/for-angular/kanban`; no relative import SHALL reach `src/lib` or `src/kanban`.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. WHEN a sprint is chosen in the selector THEN `sprintSelected` SHALL emit its id, or `null` for the placeholder, and the control SHALL keep showing `selectedSprintId` until the host changes it; WHILE `loading` or `disabled` the control SHALL be disabled; WHILE `loading` a status text SHALL be shown and WHEN there is no sprint THEN the no-sprints status SHALL be shown, each referenced by the control's description.
6. WHEN the sprint board renders THEN it SHALL show only the items whose sprint is `sprintId` on a kanban board with the configured columns, forward every kanban input, project the host card template, and re-emit `taskMoved`, `taskReordered`, `taskSelected`, `taskEditRequested` and `taskMoveRejected` with `sprintId` added, and `selectionCleared` and `retryRequested` unchanged.
   - items of sprint-1 and sprint-2 with `sprintId` sprint-1 → only sprint-1 cards; an item with no sprint → not shown
7. WHEN the backlog renders THEN it SHALL show only the items without a sprint (`null`, `undefined` or empty) in one column titled by `columnTitle` with the id `SCRUM_BACKLOG_COLUMN_ID`, project the host card template, re-emit a kanban reorder as `backlogReordered` and a kanban rejection as `backlogReorderRejected`, and forward selection, edit, clear and retry.
8. WHEN a sprint is chosen in a card's assignment control THEN `sprintAssignmentRequested` SHALL emit the task, the sprint id and the previous sprint id, and the control SHALL keep showing the task's current sprint (controlled); IF the request is refused THEN `sprintAssignmentRejected` SHALL emit the reason and no request SHALL emit; interacting with the control SHALL NOT select, grab or move the card.
   - disabled → `disabled`; read-only → `readonly`; loading → `loading`; error set → `error`; placeholder or the same sprint → `unchanged`; a sprint id not in `sprints` → `unknown-sprint`; the control is disabled while assignment is not possible or `sprints` is empty

### S3: our contracts (P1)

**Acceptance Criteria**

9. WHEN the label inputs (selector `label`, `placeholder`; board `label`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`; backlog the same plus `columnTitle`, `assignmentLabel`, `assignmentPlaceholder`) are empty THEN the translated defaults from `component.scrum.*` SHALL be shown; WHEN an input is set THEN it SHALL override; the selector status texts and the per-card assignment accessible name (with the task title as parameter) SHALL come from the catalog (AD-005); the keys SHALL exist in `en.json` and `pt.json` with identical key sets.
10. Sprint choice and sprint assignment SHALL render `ngx-decaf-select` (no native `<select>` in `src/scrum/**` templates), keeping criterion 5 and criterion 8 (AD-012).
11. WHILE the app palette is dark and `enableDarkMode` is true each component host SHALL carry the dark palette class; WHILE `enableDarkMode` is false the palette SHALL be ignored.
12. The `theme.ts` contract of the three components SHALL be proven through the DOM: every slot renders with its tokens; a state that overrides a property the base also sets SHALL apply exactly one utility for that property (rule 14); the upstream CSS intent SHALL be kept (rule 15); signal inputs SHALL be proven with `isSignal`.
13. The accessibility contract SHALL be proven against the rendered DOM (AD-010): the selector control has a visible label programmatically associated with it and is described by its status text with no dangling id; the loading status is a polite `status`; every assignment control has an accessible name that includes the task title; the assignment control is reachable and operable by keyboard without triggering the card's keyboard shortcuts; each board is a named region (through the kanban board) and exposes its sprint through a data attribute on its root; focus indicators are visible and controls are at least 24 by 24 CSS pixels.

### S4: stories, docs and gates (P1)

**Acceptance Criteria**

14. `src/stories/scrum.stories.ts` SHALL exist, built with `getStoryMeta`, importing from `@decaf-ts/for-angular/scrum`, title `Components/Scrum`, with the three upstream stories `Overview` (selector, backlog and sprint board wired through a controlled host that commits selection, assignment, moves and reorders), `Backlog`, `SprintBoard`, plus `SprintSelector`, `ReadOnly`, `Loading`, `ErrorState`, `CallerClasses` and a closing `DarkMode`; every output wired with `fn()`.
15. Each component folder SHALL carry a README (30-110 lines, English) documenting API, contracts, accessibility behaviour and "do not regress" notes; `src/scrum/README.md` SHALL use the new names and paths.
16. The gates of the series README SHALL pass and `dist/lib` SHALL expose `./scrum` with `DcfScrumBacklogComponent` while the root fesm and the kanban fesm contain none of it.

### S5: series rule 16

17. The three components SHALL render lib components for every control and state (series README rule 16, AD-015): selects `ngx-decaf-select`, buttons `ngx-decaf-button`, loading `ngx-decaf-spinner`, empty states `ngx-decaf-empty-state` where scrum renders its own; no native `<button>`, `<select>`, `<input>` or hand-made spinner SHALL remain.

## Out of scope

| Excluded | Why |
| --- | --- |
| changes to `src/kanban` or to `ngx-decaf-select` | finished contracts; a gap found there is flagged, not patched |
| sprint planning features (capacity, velocity, burndown) | not in upstream |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `instanceId` vs `uid` | `instanceId` stays; prefix = `instanceId() \|\| uid()` | series precedent | y |
| Controlled select | `ngx-decaf-select` is bound to the host value and reset to it after each change request, as the native control was | upstream controlled contract | y |
| Select gap | if `ngx-decaf-select` cannot satisfy a criterion (controlled reset, accessible name per card, event isolation inside a draggable card) the implementer stops and flags it instead of changing the select or falling back to a native control | AD-012 is the owner's choice; `src/lib` is out of scope | y |
| Status texts | become translated keys with no new input | upstream had literals with no input | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| selectors `decaf-sprint-selector`, `decaf-scrum-sprint-board`, `decaf-scrum-backlog`, classes `SprintSelectorComponent`, `SprintBoardComponent`, `BacklogComponent` | `ngx-decaf-*`, `DcfSprintSelectorComponent`, `DcfScrumSprintBoardComponent`, `DcfScrumBacklogComponent` | y - AD-007 |
| labels and status texts are English literals | translated keys, input overrides | y - AD-005 |
| native `<select>` for sprint choice and assignment | `ngx-decaf-select` | y - AD-012 |
| upstream output names | unchanged | y - AD-008 |

## Sources

- upstream `for-angular` `src/scrum` as merged (three components, types) and `src/stories/scrum.stories.ts` in the upstream repository - binding - behaviour to preserve
- `src/kanban/**` as rebuilt by the kanban spec (698135e) - binding - the composed board
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
- `workdocs/ai/specs/STATE.md` AD-005, AD-007, AD-008, AD-009, AD-010, AD-012
