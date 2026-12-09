# Gantt checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/gantt/**/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/gantt/plan.md`

21 checks in 5 slices · 4 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - The component, three directives, theme, types, constants and helpers are exported under the new names; no upstream class or selector remains (AC 1)
Proof: `G=src/gantt && D=$G/components/gantt && P=$G/public-api.ts && F=$D/gantt.component.ts && grep -q "selector: 'ngx-decaf-gantt'" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q 'IDecafComponent' $F && for f in gantt.component theme gantt.utils; do grep -q "gantt/$f'" $P || { echo "not exported $f"; exit 1; }; done && grep -q "directives/gantt-template.directives'" $P && T=$G/directives/gantt-template.directives.ts && for s in "DcfGanttBarDirective:ngx-decaf-gantt-bar" "DcfGanttTaskDetailDirective:ngx-decaf-gantt-task-detail" "DcfGanttEmptyDirective:ngx-decaf-gantt-empty"; do grep -q "export class ${s%%:*}\b" $T && grep -q "selector: '\[${s##*:}\]'" $T || { echo "bad $s"; exit 1; }; done && for n in ganttConfigFromFields normalizeGanttDate ganttDateOnly toGanttDateRange addGanttDays startOfGanttDay sameGanttInstant ganttDependencyType validateGanttModel; do grep -q "export function $n\b" $D/gantt.utils.ts || { echo "missing $n"; exit 1; }; done && for n in GanttDateInput GanttViewScale GanttDependencyType GanttDependency GanttDependencyInput GanttConfig GanttFieldMap GanttTaskDateRange GanttDateChangeReason GanttDateChangeMode GanttDateChangeRejectionReason GanttProgressChangeReason GanttProgressChangeRejectionReason GanttTaskSelectionEvent GanttTaskDateChangeEvent GanttTaskDateChangeRejectedEvent GanttTaskProgressChangeEvent GanttTaskProgressChangeRejectedEvent GanttBarTemplateContext GanttTaskDetailTemplateContext GanttModelIssueCode GanttModelIssue; do grep -qE "export (type|interface) $n\b" $D/theme.ts || { echo "missing type $n"; exit 1; }; done && grep -q 'export const GANTT_VIEW_SCALES' $D/theme.ts && grep -q 'export const GANTT_DEPENDENCY_TYPES' $D/theme.ts && grep -q 'export const ganttTheme' $D/theme.ts && grep -q 'export interface IGanttTheme' $D/theme.ts && ! grep -rnP "(?<![\w-])(GanttComponent|Gantt(Bar|TaskDetail|Empty)Directive|decaf-gantt|decafGantt\w+)\b" src/gantt | grep -vE "DcfGantt|ngx-decaf-gantt|NgxGanttComponent"`

**C2** - The folder holds exactly the thirteen files; templateUrl/styleUrl, no `host:`, no decorator inputs/outputs, `CommonModule` imported, no loose file under `components/` (AC 2)
Proof: `D=src/gantt/components && test "$(ls $D | tr '\n' ' ')" = "gantt " && test "$(ls $D/gantt | LC_ALL=C sort | tr '\n' ' ')" = "README.md gantt-locale.spec.ts gantt-locale.ts gantt-mapping.spec.ts gantt-mapping.ts gantt-theme.scss gantt.component.html gantt.component.scss gantt.component.spec.ts gantt.component.ts gantt.utils.spec.ts gantt.utils.ts theme.ts " && F=$D/gantt/gantt.component.ts && grep -q "templateUrl: './gantt.component.html'" $F && grep -q "styleUrl: './gantt.component.scss'" $F && grep -q 'CommonModule' $F && ! grep -nE "^\s*host:|@Input|@Output|@ViewChild|@ContentChild|EventEmitter" $F`

**C3** - Upstream inputs, outputs, public methods and `IDecafComponent` members exist as signals; `elementClass` joins classes; id prefix is `instanceId()` else `uid()` (AC 3)
Proof: run unit | ✓ DcfGanttComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfGanttComponent > joins the theme root classes with the caller className in elementClass
Proof: run unit | ✓ DcfGanttComponent > prefixes template ids with instanceId when set and with uid otherwise
Proof: run unit | ✓ DcfGanttComponent > binds readOnly through the readonly template alias and viewType two-way

**C4** - Root imports use the package path; mapping and locale internals stay private (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes)" src/gantt && grep -q "from '@decaf-ts/for-angular'" src/gantt/components/gantt/gantt.component.ts && ! grep -nE "gantt-mapping|gantt-locale" src/gantt/public-api.ts`

### S2 - behaviour preserved from upstream

**C5** - Toolbar, loading, error with retry, empty state and timeline branches; scale change announced; items never mutated (AC 5)
Proof: run unit | ✓ DcfGanttComponent > states > shows the toolbar with five scale buttons and hides it when showToolbar is false, loading or error
Proof: run unit | ✓ DcfGanttComponent > states > shows the loading status instead of the timeline
Proof: run unit | ✓ DcfGanttComponent > states > shows the error alert and emits retryRequested from the retry button
Proof: run unit | ✓ DcfGanttComponent > states > shows the projected empty template, else the empty label, when no task maps
Proof: run unit | ✓ DcfGanttComponent > states > changes viewType from a scale button and announces the scale
Proof: run unit | ✓ DcfGanttComponent > states > never mutates the items input across a date and a progress change

**C6** - Date changes emit with previous, current, reason and mode; each refusal emits its reason and no change (AC 6)
Proof: run unit | ✓ DcfGanttComponent > date changes > applyDateChange emits taskDateChanged with reason control and the requested mode
Proof: run unit | ✓ DcfGanttComponent > date changes > Alt+ArrowRight on a bar moves the task one day with reason keyboard
Proof: run unit | ✓ DcfGanttComponent > date changes > a drag end emits reason drag and derives move or resize from the day deltas
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects with readonly and with disabled, including a non-editable task
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects a milestone resize with milestone
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects a missing date and an end before the start with invalid-date
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects the same range with unchanged
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects a range that breaks a dependency with dependency-violation
Proof: run unit | ✓ DcfGanttComponent > date rejections > rejects an unknown id with unknown-task and a null task
Proof: run unit | ✓ DcfGanttComponent > date rejections > emits no taskDateChanged on any rejection

**C7** - Progress changes emit previous and current with the reason; each refusal emits its reason (AC 7)
Proof: run unit | ✓ DcfGanttComponent > progress > setProgress emits taskProgressChanged with reason control
Proof: run unit | ✓ DcfGanttComponent > progress > the bracket keys step progress by a tenth, clamped between zero and one, with reason keyboard
Proof: run unit | ✓ DcfGanttComponent > progress > rejects with disabled, readonly, invalid-progress, unknown-task and unchanged

**C8** - Selection, edit request, detail panel open and close, panel closes when its task leaves (AC 8)
Proof: run unit | ✓ DcfGanttComponent > selection and detail > Enter and Space on a bar emit taskSelected
Proof: run unit | ✓ DcfGanttComponent > selection and detail > E, a double click and requestTaskEdit emit taskEditRequested and open the detail with the projected template
Proof: run unit | ✓ DcfGanttComponent > selection and detail > Escape and the close button close the detail and return focus to the bar
Proof: run unit | ✓ DcfGanttComponent > selection and detail > closes the detail when the edited task leaves the items

**C9** - Validation issues are emitted and listed; the pure helpers and the mapping keep the upstream results (AC 9)
Proof: run unit | ✓ DcfGanttComponent > model issues > emits modelIssuesChange and renders one warning per issue
Proof: run unit | ✓ gantt.utils > validateGanttModel > reports each of the eleven issue codes
Proof: run unit | ✓ gantt.utils > normalizeGanttDate > accepts dates, ISO strings and timestamps and rejects invalid input
Proof: run unit | ✓ gantt.utils > date helpers > builds ranges, adds days across month and year boundaries and compares instants
Proof: run unit | ✓ gantt.utils > ganttDependencyType > resolves the four types and falls back for an unknown one
Proof: run unit | ✓ gantt.utils > ganttConfigFromFields > builds accessors from a field map
Proof: run unit | ✓ gantt-mapping > buildGanttMapping > maps tasks, parents, milestones, dependencies and editability
Proof: run unit | ✓ gantt-mapping > view scales > converts between our scales and the vendor view types

**C10** - Bars are decorated as focusable buttons with label, pressed, disabled and the state classes (AC 10)
Proof: run unit | ✓ DcfGanttComponent > bars > decorates each bar as a focusable button with an accessible label
Proof: run unit | ✓ DcfGanttComponent > bars > marks the selected bar pressed and every bar disabled while busy
Proof: run unit | ✓ DcfGanttComponent > bars > toggles the selected, milestone and read-only classes

### S3 - our contracts

**C11** - Translated defaults, input override, translated scale labels, close, warnings label, bar label and announcements; keys in both catalogs with identical key sets (AC 11, AD-005)
Proof: run unit | ✓ DcfGanttComponent > i18n > shows the translated default labels from a catalog that differs from the literals
Proof: run unit | ✓ DcfGanttComponent > i18n > lets each label input and viewTypeLabels override the translation
Proof: run unit | ✓ DcfGanttComponent > i18n > builds the bar accessible label and every announcement from the catalog with their parameters
Proof: `node -e "const f=(o,p='')=>Object.entries(o||{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); const k=l=>f(require('./src/lib/i18n/data/'+l+'.json').component?.gantt).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['label','empty','loading','retry','task_column','progress_column','toolbar','keyboard_help','view_day','view_week','view_month','view_quarter','view_year','close','issues','bar_label']) if(!e.split(',').includes(n)) process.exit(2)" && ! grep -rnE "'(Gantt|No tasks to display|Loading timeline|Retry|Task|Progress|Timeline scale|Day|Week|Month|Quarter|Year)'|>\s*Close\s*<|Timeline data warnings|percent complete|no start date| scale\`|Moving \$" src/gantt --include=*.ts --include=*.html --exclude=*.spec.ts --exclude=gantt-locale.ts`

**C12** - The vendor locale follows the app language, reacts to a language change, uses the `pt` table and lets a set `locale` win (AC 12, AD-011)
Proof: run unit | ✓ gantt-locale > resolves en, de, ja, ru, zh and zh-Hant to the vendor tables and anything else to en-US
Proof: run unit | ✓ gantt-locale > provides a pt table with every key the vendor en-US table has
Proof: run unit | ✓ DcfGanttComponent > locale > follows pt when the app language is pt before mount
Proof: run unit | ✓ DcfGanttComponent > locale > updates the vendor locale when the language changes
Proof: run unit | ✓ DcfGanttComponent > locale > uses the set locale over the app language

**C13** - Dark palette class on the host with the media service; ignored when `enableDarkMode` is false (AC 13)
Proof: run unit | ✓ DcfGanttComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfGanttComponent > ignores the media service color scheme when enableDarkMode is false

**C14** - Every theme slot renders through the DOM; state slots apply one utility per overridden property; CSS intent kept (AC 14, rules 14 and 15)
Proof: run unit | ✓ DcfGanttComponent > renders every theme slot
Proof: run unit | ✓ DcfGanttComponent > applies exactly one border, background and text colour utility to the active and inactive scale buttons
Proof: `D=src/gantt/components/gantt && grep -qE "forced-colors" $D/theme.ts $D/gantt.component.scss && grep -qE "motion-reduce|prefers-reduced-motion" $D/theme.ts $D/gantt.component.scss && grep -qE "focus-visible" $D/theme.ts $D/gantt.component.scss`

**C15** - Accessibility contract against the rendered DOM (AC 15, AD-010)
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > names the region with the label and describes it by the keyboard help without a dangling id
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > names the toolbar and exposes aria-pressed on the scale buttons
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > exposes loading as status, the error as alert and one polite live region
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > names the warnings list and the detail dialog and its close button from the catalog
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > moves focus into the detail when it opens and back to the bar when it closes
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > offers a keyboard equivalent for selecting, editing, moving, resizing and progress
Proof: `grep -rqE "min-(h|w)-(6|\[24px\]|[7-9]|1[0-9])" src/gantt/components/gantt/theme.ts`

### S4 - stories, docs and gates

**C16** - Both story files carry the upstream stories and ours (AC 16)
Proof: `F=src/stories/gantt.stories.ts && V=src/stories/gantt-verification.stories.ts && grep -q "@decaf-ts/for-angular/gantt" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Gantt'" $F && for s in Default Empty ReadOnly Disabled Loading ErrorState Milestones Dependencies ViewScales CustomTemplates Locales CallerClasses DarkMode; do grep -q "export const $s\b" $F || { echo "missing $s"; exit 1; }; done && grep -q 'fn()' $F && for d in ngx-decaf-gantt-bar ngx-decaf-gantt-task-detail ngx-decaf-gantt-empty; do grep -q "$d" $F || { echo "missing $d"; exit 1; }; done && grep -q "@decaf-ts/for-angular/gantt" $V && grep -q "Tests/Gantt Verification" $V && for s in Verification VerificationReadOnly VerificationDisabled VerificationLoading VerificationError; do grep -q "export const $s\b" $V || { echo "missing $s"; exit 1; }; done`

**C17** - Component README (80-160 lines, accessibility, keyboard map, locale rule) and the entry README use the new names (AC 17)
Proof: `R=src/gantt/components/gantt/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'ngx-decaf-gantt' $R && grep -qi 'accessib' $R && grep -qi 'keyboard' $R && grep -qi 'app language' $R && grep -q 'ngx-decaf-gantt' src/gantt/README.md && ! grep -nP '(?<![\w-])(decaf-gantt|decafGantt\w+)\b' src/gantt/README.md | grep -v ngx-decaf-gantt`

**C18** - The full suite passes, the exclusion is gone and `dist/lib` exposes `./gantt` with the component while the root fesm has none of it (AC 18)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `! grep -n 'src/gantt' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/gantt && node -e "if(!require('./dist/lib/package.json').exports['./gantt']) process.exit(1)" && grep -q DcfGanttComponent dist/lib/fesm2022/decaf-ts-for-angular-gantt.mjs && ! grep -l DcfGanttComponent dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C19** - Detail panel date and progress fields: lib form elements, same rules and outputs, rejections shown, milestone single date, read-only (AC 20, AD-014)
Proof: run unit | ✓ DcfGanttComponent > detail fields > prefills start, end and progress from the task with translated labels
Proof: run unit | ✓ DcfGanttComponent > detail fields > committing a new range emits taskDateChanged with reason control
Proof: run unit | ✓ DcfGanttComponent > detail fields > committing a progress emits taskProgressChanged with reason control
Proof: run unit | ✓ DcfGanttComponent > detail fields > shows the rejection reason next to the field and emits the rejection output
Proof: run unit | ✓ DcfGanttComponent > detail fields > offers a single date for a milestone and read-only fields while read-only or disabled

**C20** - Lib components for every control and state (AC 21, AD-015)
Proof: run unit | ✓ DcfGanttComponent > lib components > renders ngx-decaf-button for retry and close, ngx-decaf-spinner for loading and ngx-decaf-empty-state for the empty state
Proof: `grep -rq "ngx-decaf-button" src/gantt/components/gantt/gantt.component.html && grep -q "ngx-decaf-spinner" src/gantt/components/gantt/gantt.component.html && grep -q "ngx-decaf-empty-state" src/gantt/components/gantt/gantt.component.html && test "$(grep -cE '<(button|select|input|textarea)\b' src/gantt/components/gantt/gantt.component.html)" -le 1`

**C21** - Re-verification findings 8-10, 12-14: the detail panel always edits the current task (two consecutive commits keep both changes), a tap or click opens the editor through a visible edit control, Escape inside a date input closes only the picker, a single live region during loading, and no dark progress overlay invisible on the bar
Proof: run unit | ✓ DcfGanttComponent > detail fields > two consecutive commits keep both the new start and the new end
Proof: run unit | ✓ DcfGanttComponent > detail fields > opens the editor from a visible edit control on the selected task without double click or keyboard shortcut
Proof: run unit | ✓ DcfGanttComponent > detail fields > Escape inside a date input does not close the dialog
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > keeps one polite live region while loading
Proof: run unit | ✓ DcfGanttComponent > accessibility contract > asserts the announcement after its microtask instead of a synchronous negative
Proof: run unit | ✓ DcfGanttComponent > palette > keeps the progress overlay visible on the bar in dark mode

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| inputs (25) | items C3 · config C3 · selectedId C10 · readonly C3 · disabled C6 · loading C5 · error C5 · viewType C3 · start C3 · end C3 · showToolbar C5 · draggable C3 · selectable C3 · showTodayLine C3 · sideWidth C3 · label C11 · emptyLabel C11 · loadingLabel C11 · retryLabel C11 · taskColumnLabel C11 · progressColumnLabel C11 · toolbarLabel C11 · keyboardHelp C11 · instanceId C3 · viewTypeLabels C11 | - |
| outputs (8) | taskSelected C8 · taskEditRequested C8 · taskDateChanged C6 · taskDateChangeRejected C6 · taskProgressChanged C7 · taskProgressChangeRejected C7 · modelIssuesChange C9 · retryRequested C5 | - |
| public methods (3) | applyDateChange C6 · setProgress C7 · requestTaskEdit C8 | - |
| date rejection reasons (7) | disabled C6 · readonly C6 · invalid-date C6 · milestone C6 · dependency-violation C6 · unknown-task C6 · unchanged C6 | - |
| progress rejection reasons (5) | disabled C7 · readonly C7 · invalid-progress C7 · unknown-task C7 · unchanged C7 | - |
| public helpers (9) | ganttConfigFromFields C9 · normalizeGanttDate C9 · ganttDateOnly C9 · toGanttDateRange C9 · addGanttDays C9 · startOfGanttDay C9 · sameGanttInstant C9 · ganttDependencyType C9 · validateGanttModel C9 | - |
| directives (3) | bar C1 · task-detail C1 · empty C1 | - |
| locales (8) | en C12 · de C12 · ja C12 · ru C12 · zh C12 · zh-Hant C12 · pt C12 · other C12 | - |
| IDecafComponent members (5) | className C3 · uid C3 · locale C12 · refreshing C3 · enableDarkMode C13 | - |
| stories (18) | Default C16 · Empty C16 · ReadOnly C16 · Disabled C16 · Loading C16 · ErrorState C16 · Milestones C16 · Dependencies C16 · ViewScales C16 · CustomTemplates C16 · Locales C16 · CallerClasses C16 · DarkMode C16 · Verification C16 · VerificationReadOnly C16 · VerificationDisabled C16 · VerificationLoading C16 · VerificationError C16 | - |
| doors (4) | rename without alias C1 · directive selectors C1 · vendor locale follows the app language C12 · types merged into theme C1 | - |
| spec exclusions (2) | angular.json C18 · tsconfig.spec.json C18 | - |

## Swept

- validation: C6 C7 C9 (invalid dates, progress, ids and model issues)
- failure modes: C5 (error state with retry)
- idempotency: C6 C7 (an unchanged request is refused, no event)
- authorization: n/a - client component
- concurrency: C6 (a drag end without its start falls back to the mapped range)
- data lifecycle: C5 C8 (controlled: the host owns the items; the detail closes when its task leaves)
- dependency failure: C12 (an unknown language falls back to en-US)
- state transitions: C5 C8 (loading, error, empty, timeline; detail open and close)
- observability: C11 C15 (announcements through the live region)

## Handoff

- **Settled mid-build:** answers 2026-11-12: directive selectors kebab `ngx-decaf-*` (AD-009); accessibility defects are fixed and listed (AD-010); vendor locale follows the app language with a `pt` table (AD-011)
- **Dispatched:** Codex Luna (gpt-6-luna, high) 2026-11-12 in worktree `.claude/worktrees/gantt` (branch `wt/gantt`) from 11918d5
- **Boundary:** C1-C18 closed at 178cd02 (implementation bc066d5); check_proofs 70 pass
- **Abandoned:** none
- **Walked:** n/a - no capture binds
