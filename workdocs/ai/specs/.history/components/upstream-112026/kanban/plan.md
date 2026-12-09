# Kanban

**Approved**: 2026-11-12 - user: "blza, vamos fazer o seguinte, agora você manda 2 agents paralelos 1 para cada componente diferente"; answers to the kanban questions: "ngx-decaf-* kebab (Recomendado)" and "Corrige e lista (Recomendado)"; direction the same day: "muita atenção a requisitos de acessibilidade"

## Problem

`@decaf-ts/for-angular/kanban` still ships the upstream `KanbanBoardComponent`, `KanbanColumnComponent` and `KanbanCardComponent` (`decaf-kanban-board/column/card`) and the template directives `[decafKanbanCard]`, `[decafKanbanColumnHeader]`, `[decafKanbanEmpty]`: `host:` metadata (classes, ARIA, listeners) on all three components, three SCSS files (320 lines) with no Tailwind theme, no `theme.ts`, no component README, no `IDecafComponent` members and no palette reaction, hardcoded English for every visible label and every screen-reader announcement, the deprecated `aria-grabbed`, all files in one flat `components/` folder, no unit spec at all (only a nine-test Jest-era story spec upstream) and no story in this repository. It does not follow the repository component contract.

When this ships, the kanban is `ngx-decaf-kanban-board`, `ngx-decaf-kanban-column` and `ngx-decaf-kanban-card` (`DcfKanban*Component`) under the contract, one folder per component, translated by default in `en`/`pt` including the announcements, accessible per WCAG 2.2 AA, with its behaviour proven by Vitest specs written from this contract, and a story set that covers the eight upstream stories.

Upstream contract (read from `src/kanban/components/*` at 75d500a): board inputs `items`, `config` (required), `selectedId`, `readonly` (alias of `readOnly`), `disabled`, `loading`, `error`, `filter`, `label`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`, `keyboardHelp`, `showDragHandles`, `instanceId`; outputs `taskMoved`, `taskReordered`, `taskSelected`, `taskEditRequested`, `selectionCleared`, `taskMoveRejected`, `retryRequested`; fully controlled (never mutates host data); pointer drag through `@angular/cdk/drag-drop`; keyboard flow (Space picks up or cancels, arrows move the preview, Enter drops, Escape cancels; not grabbed: Enter selects then requests edit, Escape clears, `E`/`F2` request edit, arrows move focus); rejection reasons `cancelled`, `disabled`, `invalid-index`, `readonly`, `unchanged`, `unknown-column`, `wip-limit`; WIP limit checked against the unfiltered column; filter hides cards while indices are resolved against the full lists; three template directives; public helpers `kanbanConfigFromFields` and the types of `kanban.types.ts`.

## Shape

Reuses `IDecafComponent`, `NgxMediaService`, the translate pipe and `TranslateService`, `@angular/cdk/drag-drop` (already a dependency) and `getStoryMeta`. The pure list rules stay in `kanban-board.utils.ts` and are proven by its spec; the rules that change an outcome in a component are proven by that component's spec.

1. `kanban-board` (exists) moves to `src/kanban/components/kanban-board/`: `kanban-board.component.{ts,html,scss,spec.ts}`, `theme.ts`, `kanban-board.utils.ts`, `kanban-board.utils.spec.ts`, `README.md`
2. `kanban-column` (exists) moves to `src/kanban/components/kanban-column/` with the same six contract files
3. `kanban-card` (exists) moves to `src/kanban/components/kanban-card/` with the same six contract files
4. `shared kanban types` (exists) `kanban.types.ts` becomes `src/kanban/types.ts` (type aliases), `src/kanban/interfaces.ts` (interfaces) and `src/kanban/helpers.ts` (`kanbanConfigFromFields`), same public names
5. `template directives` (exists) move to `src/kanban/directives/kanban-template.directives.ts` with the AD-009 names
6. `public-api` (exists) exports the three components, their themes, the directives, the types and the helper
7. `scrum consumer` (exists) `src/scrum/**` is repointed to the new names by rename only
8. `stories` (new) `src/stories/kanban.stories.ts`
9. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/kanban/**/*.spec.ts`
10. i18n catalogs (exist) get the `component.kanban.*` keys in `en` and `pt`

```mermaid
flowchart LR
  A[kanban-board] -->|1 renders| B[kanban-column]
  B -->|2 renders| C[kanban-card]
  D[shared kanban types] -->|4 typed by| A
  E[template directives] -->|5 projected into| A
  A -->|6 exports| F[public-api]
  F -->|7 consumed by| G[scrum consumer]
  A -->|8 rendered by| H[stories]
  I[test config] -->|9 runs| A
  J[i18n catalogs] -->|10 keys| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the three components and three directives are renamed (AD-007, AD-009); message inputs default to translated keys and announcements are translated (AD-005); `aria-grabbed` is removed and other a11y defects are fixed (AD-010); `host:` metadata is replaced by template bindings |
| stored data | none |
| readers | `src/scrum/**` (imports `KanbanBoardComponent`, `DecafKanbanCardDirective` and kanban types) is repointed by rename only; its rebuild is the scrum spec (P-015) |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfKanbanBoardComponent } from '@decaf-ts/for-angular/kanban'` | alias export of `KanbanBoardComponent`: rejected by AD-007 |
| Directive selectors | `<ng-template ngx-decaf-kanban-card let-task>` | `[dcfKanbanCard]` or the upstream `[decafKanbanCard]`: rejected by AD-009 |
| Shared types at the entry root | `import type { KanbanConfig } from '@decaf-ts/for-angular/kanban'` (names unchanged, declared in `src/kanban/types.ts` and `interfaces.ts`) | types inside the board `theme.ts`: three components share them |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export `DcfKanbanBoardComponent` (`ngx-decaf-kanban-board`), `DcfKanbanColumnComponent` (`ngx-decaf-kanban-column`), `DcfKanbanCardComponent` (`ngx-decaf-kanban-card`), each with `@Dynamic()`, OnPush and `IDecafComponent`, the directives `DcfKanbanCardDirective` (`[ngx-decaf-kanban-card]`), `DcfKanbanColumnHeaderDirective` (`[ngx-decaf-kanban-column-header]`), `DcfKanbanEmptyDirective` (`[ngx-decaf-kanban-empty]`), the three themes, `kanbanConfigFromFields` and every upstream type name from `src/kanban/public-api.ts`; no upstream class name or `decaf-kanban-*` / `decafKanban*` selector SHALL remain in `src/kanban/**` or `src/scrum/**`.
2. Each component folder SHALL contain exactly its `README.md`, `.component.html`, `.component.scss`, `.component.spec.ts`, `.component.ts` and `theme.ts` (the board folder also `kanban-board.utils.ts` and `kanban-board.utils.spec.ts`); the components SHALL use `templateUrl`/`styleUrl`, no `host:` metadata, no decorator-style inputs/outputs, `imports: [CommonModule, ...]`; `src/kanban/components/` SHALL hold no loose file.
3. The board SHALL expose the sixteen upstream inputs and seven upstream outputs as signals with the upstream names (the `readonly` alias kept) and the `IDecafComponent` members `className`, `uid`, `locale` (model), `refreshing` (model), `enableDarkMode`, with `elementClass` joining theme and caller classes; the id prefix SHALL be `instanceId()` when set, else `uid()`. Column and card SHALL keep their upstream inputs and outputs as signals.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`; no entry-internal name (`KanbanPreview`, `ResolvedMove`, the board utils) SHALL be exported from the public API.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. WHEN the board renders THEN it SHALL group items by `config.status` into the configured columns in order, show each column's count and `count / wipLimit`, mark a column over its limit, render the card template, the column header template and the empty template when projected, and never mutate `items`.
   - 7 items in 4 columns → 4 columns and 7 cards; an item whose status matches no column → not rendered
6. WHEN a card is dropped (pointer) or a keyboard move is committed THEN the board SHALL emit `taskMoved` (other column) or `taskReordered` (same column) with indices resolved against the unfiltered lists; IF the move is refused THEN it SHALL emit `taskMoveRejected` with the reason and emit neither move output.
   - target column at its `wipLimit` → `wip-limit` with `wipLimit`; `readonly` → `readonly`; `disabled` → `disabled`; same column and index → `unchanged`; unknown drop list → `unknown-column`; unresolved index → `invalid-index`; Space or Escape while grabbed → `cancelled`
7. WHEN the keyboard is used on a card THEN Space SHALL pick the card up, arrows SHALL move the preview by position and column (clamped, refusing a full column), Enter SHALL drop and Escape SHALL cancel and restore focus; WHILE no card is grabbed Enter SHALL select and a second Enter SHALL request edit, Escape SHALL emit `selectionCleared`, `E` or `F2` SHALL request edit and arrows SHALL move focus between cards and columns.
8. WHILE `loading` is true the board SHALL show the loading status instead of the columns; WHILE `error` is set it SHALL show the alert with a retry button that emits `retryRequested`; WHILE `disabled` it SHALL emit no selection and no edit request; WHILE `readonly` it SHALL allow selection, refuse edit requests and hide the drag handles; WHEN `filter` is set THEN non-matching cards SHALL be hidden and every column SHALL stay.
9. The nine behaviours of the upstream story spec (`kanban.stories.spec.ts`) SHALL be proven by the component specs.

### S3: our contracts (P1)

**Acceptance Criteria**

10. WHEN the message inputs (`label`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`, `keyboardHelp`) are empty THEN the board SHALL show the translated defaults from `component.kanban.*`; WHEN an input is set THEN it SHALL override; every announcement, the card accessible label and the drag-handle title SHALL come from the catalog with the task title, column title, position and limit as parameters (AD-005); the keys SHALL exist in `en.json` and `pt.json` with identical key sets.
11. WHILE the app palette is dark and `enableDarkMode` is true each component host SHALL carry the dark palette class; WHILE `enableDarkMode` is false the palette SHALL be ignored.
12. The `theme.ts` contract of the three components SHALL be proven through the DOM: every slot renders with its tokens, including the states selected, grabbed, read-only, disabled, over-limit and empty; a state that overrides a property the base also sets SHALL apply exactly one utility for that property (series README rule 14) and the upstream CSS intent (focus-visible outline, `forced-colors`, `prefers-reduced-motion`, responsive steps, the drag preview) SHALL be kept (rule 15); signal inputs SHALL be proven with `isSignal`.
13. The accessibility contract SHALL be proven against the rendered DOM (AD-010): the board is a named region; each column is a group named by its heading; cards sit in a list with valid list/listitem ownership; every focusable card has an accessible name that includes title, column, position and the selected state; no `aria-grabbed` is rendered; the keyboard help is referenced by `aria-describedby` with no dangling id; announcements go through one polite live region; the loading state is a `status`, the error an `alert`; the drag handle is hidden from assistive technology; a disabled board exposes no focusable card; focus is restored to the moved card after a commit or a cancel; focus indicators are visible (WCAG 2.4.7) and the card target is at least 24 by 24 CSS pixels (WCAG 2.5.8).

### S4: stories, docs and gates (P1)

**Acceptance Criteria**

14. `src/stories/kanban.stories.ts` SHALL exist, built with `getStoryMeta`, importing from `@decaf-ts/for-angular/kanban`, title `Components/Kanban`, with the eight upstream stories `Default` (driven by Controls through a controlled host that commits moves and selection), `Empty`, `ReadOnly`, `Disabled`, `Loading`, `ErrorState`, `WipLimitReached`, `Filtered`, plus `CustomTemplates` (the three directives), `CallerClasses` and a closing `DarkMode`; every output wired with `fn()`.
15. Each component folder SHALL carry a README (board 60-140 lines, column and card 30-90 lines, English) documenting API, contracts, accessibility behaviour and "do not regress" notes; `src/kanban/README.md` SHALL use the new names and paths.
16. The gates of the series README SHALL pass and `dist/lib` SHALL expose `./kanban` with `DcfKanbanBoardComponent` while the root fesm contains none of it.

### S5: findings of the verification round

17. The live announcements SHALL be visually hidden and still read by assistive technology (Tailwind `sr-only`), never rendered as visible text.
18. WHEN a card's move button is clicked or double-clicked THEN only the move SHALL happen: no selection, no edit request.
19. WHILE the card is neither read-only nor disabled it SHALL offer ONE move button (`ngx-decaf-button`, translated name with the task title and position, `aria-expanded`, at least 24 by 24 CSS pixels) that opens a menu (`ngx-decaf-dropdown`) with the four directions up, down, previous column and next column; each menu item SHALL produce the same accepted or rejected move as the keyboard flow, the menu SHALL close on choice, on Escape and on outside click and return focus to the move button, and the button and menu SHALL be keyboard isolated from the card shortcuts (WCAG 2.5.7, AD-010, AD-016).
20. WHEN the board has no visible card (empty or fully filtered) THEN its container SHALL be a focusable group named by `label` with a visible focus indicator, as upstream.
21. WHEN `error` is truthy THEN the alert SHALL show the `error` text, falling back to `errorMessage` (upstream order); an empty string SHALL NOT render the alert.
22. The tests of C5-C8 and C13 SHALL prove their criterion: drop payloads, preview edges and Up/Down, `E` and `F2`, real focus after arrow moves, a filter that is applied, the disabled edit refusal, the drag handle hidden when rendered, focus restore with a host that commits the move, and the visible `count / limit` text.
23. Every Control of the `Default` story SHALL change the rendered board.
24. The three components SHALL render lib components for every control and state (series README rule 16, AD-015): the retry action and the move button `ngx-decaf-button`, the move menu `ngx-decaf-dropdown`, the loading state `ngx-decaf-spinner`, the board and column empty states `ngx-decaf-empty-state` (unless a projected empty template replaces them), icons `ngx-decaf-icon`; no native `<button>`, `<select>`, `<input>` or hand-made spinner SHALL remain.

## Out of scope

| Excluded | Why |
| --- | --- |
| swimlane rendering beyond what upstream renders, card editing UI, persistence | not in upstream; the board is controlled presentation |
| rebuilding `src/scrum` | its own spec (P-015); only the rename needed to keep the build green happens here |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `instanceId` vs `uid` | `instanceId` stays (upstream API); prefix = `instanceId() \|\| uid()` | calendar precedent | y |
| `loading` vs `refreshing` | both exist: `loading` is the upstream state input, `refreshing` the contract model | no behaviour is moved between them | y |
| Card semantics without `host:` | the implementer chooses where role, tabindex and listeners live (card root element or the column template), keeping list ownership valid and `cdkDrag` working | the contract forbids `host:` metadata; the outcome is proven by criterion 13 | y |
| Column heading level | `h2` as upstream | no heading-level input exists upstream; flagged if the a11y audit objects | y |
| Drag handle glyph | may become `ngx-decaf-icon` when it renders an equivalent glyph, else the inline SVG stays `aria-hidden` | reuse the lib icon when equivalent | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| selectors `decaf-kanban-board/column/card`, classes `Kanban*Component` | `ngx-decaf-kanban-board/column/card`, `DcfKanban*Component` | y - AD-007 |
| directives `[decafKanbanCard]`, `[decafKanbanColumnHeader]`, `[decafKanbanEmpty]`, classes `DecafKanban*Directive` | `[ngx-decaf-kanban-card]`, `[ngx-decaf-kanban-column-header]`, `[ngx-decaf-kanban-empty]`, `DcfKanban*Directive` | y - AD-009 |
| message inputs and announcements are English literals | translated keys, input overrides | y - AD-005 |
| `aria-grabbed` on the card | not rendered; the grabbed state is announced through the live region | y - AD-010 |
| upstream output names | unchanged | y - AD-008 |
| moving a card needs a drag or the keyboard | one move button per editable card opening a menu with the four directions, as the single-pointer alternative (WCAG 2.5.7) | y - AD-016 |

## Sources

- upstream `for-angular` `src/kanban` as merged at 75d500a (three components, directives, types, utils) and `src/stories/kanban.stories.ts` + `kanban.stories.spec.ts` in the upstream repository - binding - behaviour to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
- `workdocs/ai/specs/STATE.md` AD-005, AD-007, AD-008, AD-009, AD-010
