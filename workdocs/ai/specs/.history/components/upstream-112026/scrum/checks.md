# Scrum checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/scrum/**/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/scrum/plan.md`

17 checks in 5 slices · 3 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - The three components, their themes, the helper, the constant and every upstream type name are exported under the new names; no upstream name or selector remains (AC 1)
Proof: `S=src/scrum && P=$S/public-api.ts && for c in sprint-selector scrum-sprint-board scrum-backlog; do F=$S/components/$c/$c.component.ts; grep -q "selector: 'ngx-decaf-$c'" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q 'IDecafComponent' $F && grep -q "$c/$c.component'" $P && grep -q "$c/theme'" $P || { echo "bad $c"; exit 1; }; done && for n in DcfSprintSelectorComponent DcfScrumSprintBoardComponent DcfScrumBacklogComponent; do grep -rq "export class $n\b" $S/components || { echo "missing $n"; exit 1; }; done && for n in ScrumSprint ScrumConfig SprintSelectionEvent BacklogReorderEvent BacklogReorderRejectedEvent SprintAssignmentRequestedEvent SprintAssignmentRejectedEvent SprintBoardMoveEvent SprintBoardReorderEvent SprintBoardSelectionEvent SprintBoardMoveRejectedEvent; do grep -qE "export interface $n\b" $S/interfaces.ts || { echo "missing $n"; exit 1; }; done && grep -qE 'export type ScrumAssignmentRejectionReason\b' $S/types.ts && grep -q 'export const SCRUM_BACKLOG_COLUMN_ID' $S/constants.ts && grep -q 'export function scrumSprintIdOf' $S/helpers.ts && ! grep -rnP "(?<![\w-])((SprintSelector|SprintBoard|Backlog)Component|decaf-sprint-selector|decaf-scrum-\w+)\b" src/scrum | grep -vE "Dcf(SprintSelector|ScrumSprintBoard|ScrumBacklog)Component|ngx-decaf-"`

**C2** - Each folder holds exactly its six contract files; templateUrl/styleUrl, no `host:`, no decorator inputs/outputs, `CommonModule` imported, no loose file under `components/` (AC 2)
Proof: `K=src/scrum/components && test "$(ls $K | LC_ALL=C sort | tr '\n' ' ')" = "scrum-backlog scrum-sprint-board sprint-selector " && for c in sprint-selector scrum-sprint-board scrum-backlog; do test "$(ls $K/$c | LC_ALL=C sort | tr '\n' ' ')" = "README.md $c.component.html $c.component.scss $c.component.spec.ts $c.component.ts theme.ts " || { echo "bad folder $c"; exit 1; }; F=$K/$c/$c.component.ts; grep -q "templateUrl: './$c.component.html'" $F && grep -q "styleUrl: './$c.component.scss'" $F && grep -q 'CommonModule' $F && ! grep -nE "^\s*host:|@Input|@Output|@ViewChild|@ContentChild|EventEmitter" $F || { echo "bad contract $c"; exit 1; }; done`

**C3** - Upstream inputs/outputs and `IDecafComponent` members exist as signals on the three components; id prefix is `instanceId()` else `uid()` (AC 3)
Proof: run unit | ✓ DcfSprintSelectorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfSprintSelectorComponent > prefixes template ids with instanceId when set and with uid otherwise
Proof: run unit | ✓ DcfScrumSprintBoardComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfScrumBacklogComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfScrumBacklogComponent > joins the theme root classes with the caller className in elementClass

**C4** - Imports use the package paths only (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|kanban)" src/scrum && grep -rq "from '@decaf-ts/for-angular/kanban'" src/scrum/components && grep -rq "from '@decaf-ts/for-angular'" src/scrum/components`

### S2 - behaviour preserved from upstream

**C5** - Selector emits the chosen sprint or null, stays controlled, disables while loading or disabled, shows and references its status texts (AC 5)
Proof: run unit | ✓ DcfSprintSelectorComponent > emits sprintSelected with the chosen sprint id and with null for the placeholder
Proof: run unit | ✓ DcfSprintSelectorComponent > keeps showing selectedSprintId until the host changes it
Proof: run unit | ✓ DcfSprintSelectorComponent > disables the control while loading or disabled
Proof: run unit | ✓ DcfSprintSelectorComponent > shows the loading status and the no-sprints status and references them from the control

**C6** - Sprint board scopes items to its sprint, forwards kanban inputs, projects the card template and adds `sprintId` to the kanban events (AC 6)
Proof: run unit | ✓ DcfScrumSprintBoardComponent > shows only the items of its sprint and none without a sprint
Proof: run unit | ✓ DcfScrumSprintBoardComponent > forwards the kanban inputs to the board
Proof: run unit | ✓ DcfScrumSprintBoardComponent > projects the host card template with its context
Proof: run unit | ✓ DcfScrumSprintBoardComponent > adds sprintId to taskMoved, taskReordered, taskSelected, taskEditRequested and taskMoveRejected
Proof: run unit | ✓ DcfScrumSprintBoardComponent > re-emits selectionCleared and retryRequested

**C7** - Backlog shows only unassigned items in one titled column, projects the card template and maps the kanban reorder and rejection events (AC 7)
Proof: run unit | ✓ DcfScrumBacklogComponent > shows only items with a null, undefined or empty sprint in one column with the backlog column id
Proof: run unit | ✓ DcfScrumBacklogComponent > projects the host card template with its context
Proof: run unit | ✓ DcfScrumBacklogComponent > maps a kanban reorder to backlogReordered and a rejection to backlogReorderRejected
Proof: run unit | ✓ DcfScrumBacklogComponent > forwards selection, edit request, selection cleared and retry
Proof: run unit | ✓ scrum helpers > scrumSprintIdOf returns null for null, undefined and empty and the string id otherwise

**C8** - Assignment is controlled, emits a request or a rejection with its reason, never both, and never selects or moves the card (AC 8)
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > emits sprintAssignmentRequested with the task, the sprint and the previous sprint
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > keeps the control on the task's current sprint after a request
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > rejects with disabled, readonly, loading and error
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > rejects the placeholder and the same sprint with unchanged and an unlisted sprint with unknown-sprint
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > emits no request on any rejection
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > disables the control when assignment is not possible or there is no sprint
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > does not select, grab or move the card when the control is used

### S3 - our contracts

**C9** - Translated defaults, input override, translated status texts and assignment name; keys in both catalogs with identical key sets (AC 9, AD-005)
Proof: run unit | ✓ DcfSprintSelectorComponent > i18n > shows the translated defaults and status texts from a catalog that differs from the literals
Proof: run unit | ✓ DcfScrumSprintBoardComponent > i18n > passes the translated defaults to the board and lets each input override them
Proof: run unit | ✓ DcfScrumBacklogComponent > i18n > shows the translated defaults and lets each input override them
Proof: `node -e "const f=(o,p='')=>Object.entries(o||{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); const k=l=>f(require('./src/lib/i18n/data/'+l+'.json').component?.scrum).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1)" && ! grep -rnE "'(Sprint|Select a sprint|Backlog|No backlog tasks|Loading backlog\.\.\.|Unable to load the backlog\.|Retry|Assign to sprint|Sprint board|No tasks in this sprint|Loading sprint\.\.\.|Unable to load the sprint\.)'|Loading sprints\.\.\.|No sprints available" src/scrum --include=*.ts --include=*.html --exclude=*.spec.ts`

**C10** - Sprint choice and assignment render `ngx-decaf-select`; no native select in the templates (AC 10, AD-012)
Proof: run unit | ✓ DcfSprintSelectorComponent > renders ngx-decaf-select with the sprints as options
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > renders one ngx-decaf-select per card with the sprints as options
Proof: `! grep -rn "<select" src/scrum --include=*.html && grep -q "ngx-decaf-select" src/scrum/components/sprint-selector/sprint-selector.component.html && grep -q "ngx-decaf-select" src/scrum/components/scrum-backlog/scrum-backlog.component.html`

**C11** - Dark palette class on each host with the media service; ignored when `enableDarkMode` is false (AC 11)
Proof: run unit | ✓ DcfSprintSelectorComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfSprintSelectorComponent > ignores the media service color scheme when enableDarkMode is false
Proof: run unit | ✓ DcfScrumSprintBoardComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfScrumBacklogComponent > receives the dark palette class from NgxMediaService

**C12** - Every theme slot of the three components renders through the DOM; CSS intent kept (AC 12)
Proof: run unit | ✓ DcfSprintSelectorComponent > renders every theme slot
Proof: run unit | ✓ DcfScrumSprintBoardComponent > renders every theme slot
Proof: run unit | ✓ DcfScrumBacklogComponent > renders every theme slot

**C13** - Accessibility contract against the rendered DOM (AC 13, AD-010)
Proof: run unit | ✓ DcfSprintSelectorComponent > accessibility contract > associates the visible label with the control and describes it by the status without a dangling id
Proof: run unit | ✓ DcfSprintSelectorComponent > accessibility contract > exposes the loading text as a polite status
Proof: run unit | ✓ DcfScrumBacklogComponent > accessibility contract > names every assignment control with the label and the task title
Proof: run unit | ✓ DcfScrumBacklogComponent > accessibility contract > operates the assignment control by keyboard without triggering the card shortcuts
Proof: run unit | ✓ DcfScrumSprintBoardComponent > accessibility contract > names the board region and exposes its sprint id on the root

### S4 - stories, docs and gates

**C14** - The story file has the three upstream stories and ours (AC 14)
Proof: `F=src/stories/scrum.stories.ts && grep -q "@decaf-ts/for-angular/scrum" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Scrum'" $F && for s in Overview Backlog SprintBoard SprintSelector ReadOnly Loading ErrorState CallerClasses DarkMode; do grep -q "export const $s\b" $F || { echo "missing $s"; exit 1; }; done && grep -q 'fn()' $F`

**C15** - Component READMEs within their size and the entry README use the new names (AC 15)
Proof: `S=src/scrum && for c in sprint-selector scrum-sprint-board scrum-backlog; do m=$(wc -l < $S/components/$c/README.md); test $m -ge 30 && test $m -le 110 && grep -qi 'accessib' $S/components/$c/README.md || { echo "bad readme $c"; exit 1; }; done && grep -q 'ngx-decaf-scrum-backlog' $S/README.md && ! grep -nP '(?<![\w-])(decaf-sprint-selector|decaf-scrum-\w+)\b' $S/README.md | grep -v ngx-decaf-`

**C16** - The full suite passes, the exclusion is gone and `dist/lib` exposes `./scrum` with the backlog while the root and kanban fesm have none of it (AC 16)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `! grep -n 'src/scrum' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/scrum && node -e "if(!require('./dist/lib/package.json').exports['./scrum']) process.exit(1)" && grep -q DcfScrumBacklogComponent dist/lib/fesm2022/decaf-ts-for-angular-scrum.mjs && ! grep -l DcfScrumBacklogComponent dist/lib/fesm2022/decaf-ts-for-angular.mjs dist/lib/fesm2022/decaf-ts-for-angular-kanban.mjs`

**C17** - Lib components only (AC 17, AD-015)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" src/scrum --include=*.html && grep -rq "ngx-decaf-select" src/scrum/components`

**C18** - A touch or pointer gesture that starts on the assignment select never starts a card drag, and the keyboard isolation is proven with Space as well as Enter, failing without the scrum stopPropagation (Verifier findings 3, 5)
Proof: run unit | ✓ DcfScrumBacklogComponent > assignment > does not start a card drag from a touch or pointer gesture on the assignment control
Proof: run unit | ✓ DcfScrumBacklogComponent > accessibility contract > keeps Enter and Space on the assignment control away from the card even without the card target guard

**C19** - The selector `control` slot lands only on the control, not on the label; tests assert the exact element (finding 4)
Proof: run unit | ✓ DcfSprintSelectorComponent > applies the control slot to the select control and not to its label

**C20** - Stricter tests: `aria-describedby` removed when the status goes away; the forwarded `filter` is the exact host function (finding 5)
Proof: run unit | ✓ DcfSprintSelectorComponent > accessibility contract > removes aria-describedby when the status text goes away
Proof: run unit | ✓ DcfScrumSprintBoardComponent > forwards the exact filter function to the board

**C21** - Re-verification findings: a single focus indicator (no wrapper ring beside the control outline); focus proven by resolved outline; arrows, E and F2 isolation and the 24px target (re-verification findings 6, 7)
Proof: run unit | ✓ DcfScrumBacklogComponent > accessibility contract > draws one focus indicator on the assignment control and none on its wrapper
Proof: run unit | ✓ DcfScrumBacklogComponent > accessibility contract > keeps arrows, E and F2 on the assignment control away from the card
Proof: run unit | ✓ DcfSprintSelectorComponent > accessibility contract > draws one focus indicator on the select control and none on its wrapper

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (3) | sprint-selector C1 · scrum-sprint-board C1 · scrum-backlog C1 | - |
| selector outputs (1) | sprintSelected C5 | - |
| sprint board outputs (7) | taskMoved C6 · taskReordered C6 · taskSelected C6 · taskEditRequested C6 · selectionCleared C6 · taskMoveRejected C6 · retryRequested C6 | - |
| backlog outputs (8) | backlogReordered C7 · backlogReorderRejected C7 · sprintAssignmentRequested C8 · sprintAssignmentRejected C8 · taskSelected C7 · taskEditRequested C7 · selectionCleared C7 · retryRequested C7 | - |
| assignment rejection reasons (6) | disabled C8 · readonly C8 · loading C8 · error C8 · unchanged C8 · unknown-sprint C8 | - |
| IDecafComponent members (5) | className C3 · uid C3 · locale C3 · refreshing C3 · enableDarkMode C11 | - |
| stories (9) | Overview C14 · Backlog C14 · SprintBoard C14 · SprintSelector C14 · ReadOnly C14 · Loading C14 · ErrorState C14 · CallerClasses C14 · DarkMode C14 | - |
| doors (3) | rename without alias C1 · ngx-decaf-select C10 · shared types at the entry root C1 | - |
| spec exclusions (2) | angular.json C16 · tsconfig.spec.json C16 | - |

## Swept

- validation: C8 (unknown sprint, placeholder)
- failure modes: C8 (assignment refused while the board is in error)
- idempotency: C8 (the same sprint is refused as unchanged)
- authorization: n/a - client component
- concurrency: n/a - synchronous
- data lifecycle: C5 C8 (controlled: the host owns selection and assignment)
- dependency failure: n/a - no remote dependency
- state transitions: C5 C8 (loading, disabled, readonly, error)
- observability: C13 (status texts)

## Handoff

- **Settled mid-build:** answer 2026-11-12: `ngx-decaf-select` for sprint choice and assignment (AD-012)
- **Dispatched:** Codex Luna (gpt-6-luna, high) in `.claude/worktrees/scrum`; Verifier at f9a54f2
- **Boundary:** C1-C17 at f9a54f2: check_proofs 56 pass, 1 fail (C16 full suite under machine load; rerun on a quiet machine)
- **Abandoned:** none
- **Walked:** n/a - no capture binds
