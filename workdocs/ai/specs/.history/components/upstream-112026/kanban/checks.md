# Kanban checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/kanban/**/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/kanban/plan.md`

25 checks in 5 slices · 3 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - The three components, three directives, three themes, the helper and every upstream type name are exported under the new names; no upstream name or selector remains in kanban or scrum (AC 1)
Proof: `K=src/kanban && P=$K/public-api.ts && for c in board column card; do F=$K/components/kanban-$c/kanban-$c.component.ts; grep -q "selector: 'ngx-decaf-kanban-$c'" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q 'IDecafComponent' $F && grep -q "kanban-$c/kanban-$c.component'" $P && grep -q "kanban-$c/theme'" $P || { echo "bad $c"; exit 1; }; done && D=$K/directives/kanban-template.directives.ts && for s in "DcfKanbanCardDirective:ngx-decaf-kanban-card" "DcfKanbanColumnHeaderDirective:ngx-decaf-kanban-column-header" "DcfKanbanEmptyDirective:ngx-decaf-kanban-empty"; do grep -q "export class ${s%%:*}\b" $D && grep -q "selector: '\[${s##*:}\]'" $D || { echo "bad $s"; exit 1; }; done && for n in KanbanMoveRejectionReason KanbanRetryHandler KanbanFilter; do grep -qE "export type $n\b" $K/types.ts || { echo "missing $n"; exit 1; }; done && for n in KanbanColumnConfig KanbanConfig TaskMoveEvent TaskReorderEvent KanbanSelectionEvent TaskMoveRejectedEvent KanbanCardTemplateContext KanbanColumnHeaderTemplateContext KanbanEmptyTemplateContext KanbanCardKeyboardEvent KanbanColumnDropEvent KanbanFieldMap; do grep -qE "export interface $n\b" $K/interfaces.ts || { echo "missing $n"; exit 1; }; done && grep -q 'export function kanbanConfigFromFields' $K/helpers.ts && ! grep -rnP "(?<![\w-])(Kanban(Board|Column|Card)Component|DecafKanban\w+|decaf-kanban-\w+|decafKanban\w+)\b" src/kanban src/scrum | grep -vE "DcfKanban|ngx-decaf-kanban"`

**C2** - Each folder holds exactly its contract files; templateUrl/styleUrl, no `host:`, no decorator inputs/outputs, `CommonModule` imported, no loose file under `components/` (AC 2)
Proof: `K=src/kanban/components && test "$(ls $K | LC_ALL=C sort | tr '\n' ' ')" = "kanban-board kanban-card kanban-column " && for c in column card; do test "$(ls $K/kanban-$c | LC_ALL=C sort | tr '\n' ' ')" = "README.md kanban-$c.component.html kanban-$c.component.scss kanban-$c.component.spec.ts kanban-$c.component.ts theme.ts " || { echo "bad folder $c"; exit 1; }; done && test "$(ls $K/kanban-board | LC_ALL=C sort | tr '\n' ' ')" = "README.md kanban-board.component.html kanban-board.component.scss kanban-board.component.spec.ts kanban-board.component.ts kanban-board.utils.spec.ts kanban-board.utils.ts theme.ts " && for c in board column card; do F=$K/kanban-$c/kanban-$c.component.ts; grep -q "templateUrl: './kanban-$c.component.html'" $F && grep -q "styleUrl: './kanban-$c.component.scss'" $F && grep -q 'CommonModule' $F && ! grep -nE "^\s*host:|@Input|@Output|@ViewChild|@ContentChild|EventEmitter" $F || { echo "bad contract $c"; exit 1; }; done`

**C3** - Upstream inputs/outputs and `IDecafComponent` members exist as signals on the three components; `elementClass` joins theme and caller classes; id prefix is `instanceId()` else `uid()` (AC 3)
Proof: run unit | ✓ DcfKanbanBoardComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfKanbanBoardComponent > joins the theme root classes with the caller className in elementClass
Proof: run unit | ✓ DcfKanbanBoardComponent > prefixes template ids with instanceId when set and with uid otherwise
Proof: run unit | ✓ DcfKanbanBoardComponent > binds readOnly through the readonly template alias
Proof: run unit | ✓ DcfKanbanColumnComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfKanbanCardComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals

**C4** - Root imports use the package path and no entry-internal name is public (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes)" src/kanban && grep -q "from '@decaf-ts/for-angular'" src/kanban/components/kanban-board/kanban-board.component.ts && ! grep -nE "utils|export \*.*directives/\.\./" src/kanban/public-api.ts && npm run build:lib >/dev/null 2>&1 && ! grep -qE "export \{[^}]*\b(KanbanPreview|ResolvedMove|resolveMoveIndices|applyPreview|groupByStatus)\b" dist/lib/fesm2022/decaf-ts-for-angular-kanban.mjs`

### S2 - behaviour preserved from upstream

**C5** - Grouping, column order, counts, over-limit mark, projected templates, items never mutated (AC 5)
Proof: run unit | ✓ DcfKanbanBoardComponent > rendering > groups seven items into four configured columns in order
Proof: run unit | ✓ DcfKanbanBoardComponent > rendering > does not render an item whose status matches no column
Proof: run unit | ✓ DcfKanbanBoardComponent > rendering > never mutates the items input across a move
Proof: run unit | ✓ DcfKanbanBoardComponent > rendering > renders the projected card, column header and empty templates with their contexts
Proof: run unit | ✓ DcfKanbanColumnComponent > shows the count and the count over the wip limit and marks an over-limit column
Proof: run unit | ✓ kanban-board.utils > groupByStatus > keeps host order inside each column and drops unknown statuses

**C6** - Accepted moves emit `taskMoved` or `taskReordered` with indices against the unfiltered lists; each refusal emits `taskMoveRejected` with its reason and no move output (AC 6)
Proof: run unit | ✓ DcfKanbanBoardComponent > moves > emits taskMoved with full-list indices when a card is dropped on another column
Proof: run unit | ✓ DcfKanbanBoardComponent > moves > emits taskReordered when a card is dropped in its own column at another index
Proof: run unit | ✓ DcfKanbanBoardComponent > moves > resolves indices against the unfiltered lists while a filter hides cards
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with wip-limit and the limit when the target column is full
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with readonly and with disabled
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with unchanged for the same column and index
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with unknown-column for a foreign drop list
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with invalid-index when the index cannot be resolved
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > rejects with cancelled when a keyboard move is cancelled
Proof: run unit | ✓ DcfKanbanBoardComponent > rejections > emits no move output on any rejection
Proof: run unit | ✓ kanban-board.utils > resolveMoveIndices > maps visible indices to full-list indices across columns

**C7** - Keyboard flow: grab, preview moves (clamped, full column refused), drop, cancel with focus restored; ungrabbed select, edit, clear and focus moves (AC 7)
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > Space picks a card up and Enter drops it at the previewed position
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > arrow keys move the preview by position and by column and clamp at the edges
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > refuses to preview into a column at its wip limit
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > Escape and Space cancel a grab and restore focus to the card
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > Enter selects and a second Enter requests edit
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > Escape emits selectionCleared and E or F2 request edit
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > arrow keys move focus between cards and columns when nothing is grabbed

**C8** - Loading, error with retry, disabled, read-only and filter states (AC 8)
Proof: run unit | ✓ DcfKanbanBoardComponent > states > shows the loading status instead of the columns
Proof: run unit | ✓ DcfKanbanBoardComponent > states > shows the error alert and emits retryRequested from the retry button
Proof: run unit | ✓ DcfKanbanBoardComponent > states > emits no selection and no edit request while disabled
Proof: run unit | ✓ DcfKanbanBoardComponent > states > allows selection, refuses edit and hides the drag handles while readonly
Proof: run unit | ✓ DcfKanbanBoardComponent > states > hides non-matching cards and keeps every column when filtered
Proof: run unit | ✓ DcfKanbanCardComponent > emits cardSelected on click and cardEditRequested on double click unless disabled or readonly

**C9** - The upstream story-spec behaviours are proven (AC 9)
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > Default renders four columns and seven cards
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > Empty renders four columns without cards
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > ReadOnly removes drag handles and rejects moves
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > Disabled exposes no interactive drag handles and no selection
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > Loading renders the loading status instead of the board
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > ErrorState renders the error alert
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > WipLimitReached shows the over-limit column state
Proof: run unit | ✓ DcfKanbanBoardComponent > upstream story contract > Filtered hides non-matching cards but keeps all columns

### S3 - our contracts

**C10** - Translated defaults, input override, translated announcements and card label with parameters, keys in both catalogs with identical key sets (AC 10, AD-005)
Proof: run unit | ✓ DcfKanbanBoardComponent > i18n > shows the translated default messages from a catalog that differs from the literals
Proof: run unit | ✓ DcfKanbanBoardComponent > i18n > lets each message input override its translation
Proof: run unit | ✓ DcfKanbanBoardComponent > i18n > announces pick up, position, move and each rejection from the catalog with their parameters
Proof: run unit | ✓ DcfKanbanCardComponent > builds the accessible label from the catalog with title, column, position and selected state
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.kanban||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['label','empty','loading','error','retry','keyboard_help','drag_handle','card_label']) if(!e.split(',').includes(n)) process.exit(2)" && ! grep -rnE "'(No tasks|Loading tasks|Unable to load|Retry|Kanban board|Drag)|picked up in|Cannot move|was not moved|is empty\." src/kanban --include=*.ts --include=*.html --exclude=*.spec.ts`

**C11** - Dark palette class on each host with the media service; ignored when `enableDarkMode` is false (AC 11)
Proof: run unit | ✓ DcfKanbanBoardComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfKanbanBoardComponent > ignores the media service color scheme when enableDarkMode is false
Proof: run unit | ✓ DcfKanbanColumnComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfKanbanCardComponent > receives the dark palette class from NgxMediaService

**C12** - Every theme slot of the three components renders through the DOM; state slots apply exactly one utility per overridden property; CSS intent kept (AC 12, rules 14 and 15)
Proof: run unit | ✓ DcfKanbanBoardComponent > renders every theme slot
Proof: run unit | ✓ DcfKanbanColumnComponent > renders every theme slot including the over-limit, read-only and empty states
Proof: run unit | ✓ DcfKanbanCardComponent > renders every theme slot including the selected, grabbed, read-only and disabled states
Proof: run unit | ✓ DcfKanbanCardComponent > applies exactly one border, background and text colour utility per state
Proof: `K=src/kanban/components && grep -rqE "forced-colors" $K && grep -rqE "motion-reduce|prefers-reduced-motion" $K && grep -rqE "focus-visible" $K && grep -rq "cdk-drag-preview\|kanban-drag-preview" $K`

**C13** - Accessibility contract against the rendered DOM (AC 13, AD-010)
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > names the region with the label input and the translated default
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > names each column group by its heading and keeps list and listitem ownership valid
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > gives every focusable card an accessible name and references the keyboard help without a dangling id
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > renders no aria-grabbed and announces the grab through one polite live region
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > exposes loading as status and error as alert
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > leaves no focusable card while disabled and hides the drag handle from assistive technology
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > restores focus to the moved card after a commit
Proof: `! grep -rn "aria-grabbed" src/kanban --include=*.ts --include=*.html --exclude=*.spec.ts && grep -rqE "min-(h|w)-(6|\[24px\]|[7-9]|1[0-9])" src/kanban/components/kanban-card/theme.ts`

### S4 - stories, docs and gates

**C14** - The story file has the eight upstream stories and ours, every one controlled (AC 14)
Proof: `F=src/stories/kanban.stories.ts && grep -q "@decaf-ts/for-angular/kanban" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Kanban'" $F && for s in Default Empty ReadOnly Disabled Loading ErrorState WipLimitReached Filtered CustomTemplates CallerClasses DarkMode; do grep -q "export const $s\b" $F || { echo "missing $s"; exit 1; }; done && grep -q 'fn()' $F && for d in ngx-decaf-kanban-card ngx-decaf-kanban-column-header ngx-decaf-kanban-empty; do grep -q "$d" $F || { echo "missing $d"; exit 1; }; done`

**C15** - Component READMEs within their size and the entry README use the new names (AC 15)
Proof: `K=src/kanban && n=$(wc -l < $K/components/kanban-board/README.md) && test $n -ge 60 && test $n -le 140 && for c in column card; do m=$(wc -l < $K/components/kanban-$c/README.md); test $m -ge 30 && test $m -le 90 || { echo "bad readme $c"; exit 1; }; done && grep -qi 'accessib' $K/components/kanban-board/README.md && grep -q 'ngx-decaf-kanban-board' $K/README.md && ! grep -nP '(?<![\w-])(decaf-kanban-\w+|decafKanban\w+)\b' $K/README.md | grep -v ngx-decaf-kanban`

**C16** - The full suite passes, the exclusion is gone and `dist/lib` exposes `./kanban` with the board while the root fesm has none of it (AC 16)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `! grep -n 'src/kanban' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/kanban && node -e "if(!require('./dist/lib/package.json').exports['./kanban']) process.exit(1)" && grep -q DcfKanbanBoardComponent dist/lib/fesm2022/decaf-ts-for-angular-kanban.mjs && ! grep -l DcfKanbanBoardComponent dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C17** - Announcements are visually hidden through `sr-only` and remain in the accessibility tree (AC 17, Verifier finding 1)
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > keeps the live region visually hidden with sr-only
Proof: `grep -q "sr-only" src/kanban/components/kanban-board/theme.ts && ! grep -rn "dcf-kanban__sr-only" src/kanban`

**C18** - A click or double click on the move button or a menu item only moves (AC 18, finding 2)
Proof: run unit | ✓ DcfKanbanCardComponent > move menu > a double click on the move button or a menu item emits no edit request and no selection

**C19** - One move button opens a menu with the four directions; same outcome as the keyboard flow; closes and returns focus; isolated from card shortcuts (AC 19, finding 3, AD-016)
Proof: run unit | ✓ DcfKanbanBoardComponent > move menu > moves up, down, to the previous and to the next column with the same events as the keyboard flow
Proof: run unit | ✓ DcfKanbanBoardComponent > move menu > rejects a move into a full column with wip-limit
Proof: run unit | ✓ DcfKanbanCardComponent > move menu > names the move button with the task and position, exposes aria-expanded and opens the four directions
Proof: run unit | ✓ DcfKanbanCardComponent > move menu > closes on choice, Escape and outside click and returns focus to the move button

**C20** - An empty or fully filtered board is a focusable named group with a visible focus indicator (AC 20, finding 4)
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > makes an empty or fully filtered board a focusable group named by the label

**C21** - Error alert follows upstream truthiness and text order (AC 21, finding 5)
Proof: run unit | ✓ DcfKanbanBoardComponent > states > shows the error text before errorMessage and renders no alert for an empty error

**C22** - Strengthened tests (AC 22, finding 6)
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > drops with the full event payload and clamps the preview at the first and last position
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > moves real focus to the adjacent card with the arrow keys
Proof: run unit | ✓ DcfKanbanBoardComponent > states > refuses an edit request while disabled
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > hides the rendered drag handle from assistive technology
Proof: run unit | ✓ DcfKanbanBoardComponent > accessibility contract > restores focus to the moved card after a host commits the move
Proof: run unit | ✓ DcfKanbanColumnComponent > shows the visible count over the wip limit text

**C23** - Every Default story control changes the board (AC 23, finding 7)
Proof: `F=src/stories/kanban.stories.ts && for i in label emptyMessage loadingMessage errorMessage retryLabel keyboardHelp showDragHandles enableDarkMode; do grep -qE "\[$i\]" $F || { echo "unbound $i"; exit 1; }; done`

**C24** - Lib components for every control and state; no native control or hand-made spinner (AC 24, AD-015)
Proof: run unit | ✓ DcfKanbanBoardComponent > lib components > renders ngx-decaf-button for retry, ngx-decaf-spinner for loading and ngx-decaf-empty-state for the empty board and columns
Proof: `! grep -rnE "<(button|select|input|textarea)\b" src/kanban --include=*.html && grep -rq "ngx-decaf-button" src/kanban/components && grep -rq "ngx-decaf-dropdown" src/kanban/components && grep -rq "ngx-decaf-spinner" src/kanban/components && grep -rq "ngx-decaf-empty-state" src/kanban/components`

**C25** - Re-verification findings: the `E` key requests edit (test sends E, not only F2); the menu is not clipped by the column and has a usable width; loading text is announced once; no dead focus-visible utilities remain on the non-focusable board root (re-verification findings 6, 10, 11, 12)
Proof: run unit | ✓ DcfKanbanBoardComponent > keyboard > E and F2 both request edit on a selected card
Proof: run unit | ✓ DcfKanbanCardComponent > move menu > renders the menu panel in the overlay container with a minimum width so labels do not wrap per word
Proof: run unit | ✓ DcfKanbanBoardComponent > states > announces the loading text once
Proof: `! grep -nE "focus-visible" src/kanban/components/kanban-board/theme.ts | grep -i "board\b"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| board inputs (16) | items C3 · config C3 · selectedId C3 · readonly C3 · disabled C8 · loading C8 · error C8 · filter C8 · label C10 · emptyMessage C10 · loadingMessage C10 · errorMessage C10 · retryLabel C10 · keyboardHelp C10 · showDragHandles C3 · instanceId C3 | - |
| board outputs (7) | taskMoved C6 · taskReordered C6 · taskSelected C7 · taskEditRequested C7 · selectionCleared C7 · taskMoveRejected C6 · retryRequested C8 | - |
| rejection reasons (7) | cancelled C6 · disabled C6 · invalid-index C6 · readonly C6 · unchanged C6 · unknown-column C6 · wip-limit C6 | - |
| components (3) | board C1 · column C1 · card C1 | - |
| directives (3) | card C1 · column-header C1 · empty C1 | - |
| IDecafComponent members (5) | className C3 · uid C3 · locale C3 · refreshing C3 · enableDarkMode C11 | - |
| upstream story behaviours (8) | Default C9 · Empty C9 · ReadOnly C9 · Disabled C9 · Loading C9 · ErrorState C9 · WipLimitReached C9 · Filtered C9 | - |
| stories (11) | Default C14 · Empty C14 · ReadOnly C14 · Disabled C14 · Loading C14 · ErrorState C14 · WipLimitReached C14 · Filtered C14 · CustomTemplates C14 · CallerClasses C14 · DarkMode C14 | - |
| doors (3) | rename without alias C1 · directive selectors C1 · shared types at the entry root C1 | - |
| spec exclusions (2) | angular.json C16 · tsconfig.spec.json C16 | - |

## Swept

- validation: C6 (unknown column, unresolved index, unknown status)
- failure modes: C8 (error state with retry)
- idempotency: C6 (unchanged drop is refused, no event)
- authorization: n/a - client component
- concurrency: C7 (a new grab replaces a pending preview)
- data lifecycle: C5 (controlled: the host owns the items)
- dependency failure: n/a - no remote dependency
- state transitions: C7 C8 (grab, preview, drop, cancel; loading, error, disabled, readonly)
- observability: C10 C13 (announcements through the live region)

## Handoff

- **Settled mid-build:** answers 2026-11-12: directive selectors kebab `ngx-decaf-*` (AD-009); accessibility defects are fixed and listed (AD-010)
- **Dispatched:** Codex Luna (gpt-6-luna, high) 2026-11-12 in worktree `.claude/worktrees/kanban` (branch `wt/kanban`) from 11918d5
- **Boundary:** C1-C16 closed at 5f48a05 (implementation 698135e, test fix 2cf8d58); check_proofs 77 pass
- **Abandoned:** none
- **Walked:** n/a - no capture binds
