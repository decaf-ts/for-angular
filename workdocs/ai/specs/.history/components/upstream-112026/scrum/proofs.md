# ../components/upstream-112026/scrum proofs

**HEAD**: 6fdaee8
**Tree**: clean
**Shell**: /bin/sh
**Result**: 62 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `S=src/scrum && P=$S/public-api.ts && for c in sprint-selector scrum-sprint-board scrum-backlog; do F=$S/compon` | pass |
| C2 | `K=src/scrum/components && test "$(ls $K / LC_ALL=C sort / tr '\n' ' ')" = "scrum-backlog scrum-sprint-board sp` | pass |
| C3 | `run unit / ✓ DcfSprintSelectorComponent > exposes the upstream inputs and outputs and the IDecafComponent memb` | pass |
| C3 | `run unit / ✓ DcfSprintSelectorComponent > prefixes template ids with instanceId when set and with uid otherwis` | pass |
| C3 | `run unit / ✓ DcfScrumSprintBoardComponent > exposes the upstream inputs and outputs and the IDecafComponent me` | pass |
| C3 | `run unit / ✓ DcfScrumBacklogComponent > exposes the upstream inputs and outputs and the IDecafComponent member` | pass |
| C3 | `run unit / ✓ DcfScrumBacklogComponent > joins the theme root classes with the caller className in elementClass` | pass |
| C4 | `! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes/kanban)" src/scrum && grep -rq "from '@decaf-ts/f` | pass |
| C5 | `run unit / ✓ DcfSprintSelectorComponent > emits sprintSelected with the chosen sprint id and with null for the` | pass |
| C5 | `run unit / ✓ DcfSprintSelectorComponent > keeps showing selectedSprintId until the host changes it` | pass |
| C5 | `run unit / ✓ DcfSprintSelectorComponent > disables the control while loading or disabled` | pass |
| C5 | `run unit / ✓ DcfSprintSelectorComponent > shows the loading status and the no-sprints status and references th` | pass |
| C6 | `run unit / ✓ DcfScrumSprintBoardComponent > shows only the items of its sprint and none without a sprint` | pass |
| C6 | `run unit / ✓ DcfScrumSprintBoardComponent > forwards the kanban inputs to the board` | pass |
| C6 | `run unit / ✓ DcfScrumSprintBoardComponent > projects the host card template with its context` | pass |
| C6 | `run unit / ✓ DcfScrumSprintBoardComponent > adds sprintId to taskMoved, taskReordered, taskSelected, taskEditR` | pass |
| C6 | `run unit / ✓ DcfScrumSprintBoardComponent > re-emits selectionCleared and retryRequested` | pass |
| C7 | `run unit / ✓ DcfScrumBacklogComponent > shows only items with a null, undefined or empty sprint in one column ` | pass |
| C7 | `run unit / ✓ DcfScrumBacklogComponent > projects the host card template with its context` | pass |
| C7 | `run unit / ✓ DcfScrumBacklogComponent > maps a kanban reorder to backlogReordered and a rejection to backlogRe` | pass |
| C7 | `run unit / ✓ DcfScrumBacklogComponent > forwards selection, edit request, selection cleared and retry` | pass |
| C7 | `run unit / ✓ scrum helpers > scrumSprintIdOf returns null for null, undefined and empty and the string id othe` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > emits sprintAssignmentRequested with the task, the sprint` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > keeps the control on the task's current sprint after a re` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > rejects with disabled, readonly, loading and error` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > rejects the placeholder and the same sprint with unchange` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > emits no request on any rejection` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > disables the control when assignment is not possible or t` | pass |
| C8 | `run unit / ✓ DcfScrumBacklogComponent > assignment > does not select, grab or move the card when the control i` | pass |
| C9 | `run unit / ✓ DcfSprintSelectorComponent > i18n > shows the translated defaults and status texts from a catalog` | pass |
| C9 | `run unit / ✓ DcfScrumSprintBoardComponent > i18n > passes the translated defaults to the board and lets each i` | pass |
| C9 | `run unit / ✓ DcfScrumBacklogComponent > i18n > shows the translated defaults and lets each input override them` | pass |
| C9 | `node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` | pass |
| C10 | `run unit / ✓ DcfSprintSelectorComponent > renders ngx-decaf-select with the sprints as options` | pass |
| C10 | `run unit / ✓ DcfScrumBacklogComponent > assignment > renders one ngx-decaf-select per card with the sprints as` | pass |
| C10 | `! grep -rn "<select" src/scrum --include=*.html && grep -q "ngx-decaf-select" src/scrum/components/sprint-sele` | pass |
| C11 | `run unit / ✓ DcfSprintSelectorComponent > receives the dark palette class from NgxMediaService` | pass |
| C11 | `run unit / ✓ DcfSprintSelectorComponent > ignores the media service color scheme when enableDarkMode is false` | pass |
| C11 | `run unit / ✓ DcfScrumSprintBoardComponent > receives the dark palette class from NgxMediaService` | pass |
| C11 | `run unit / ✓ DcfScrumBacklogComponent > receives the dark palette class from NgxMediaService` | pass |
| C12 | `run unit / ✓ DcfSprintSelectorComponent > renders every theme slot` | pass |
| C12 | `run unit / ✓ DcfScrumSprintBoardComponent > renders every theme slot` | pass |
| C12 | `run unit / ✓ DcfScrumBacklogComponent > renders every theme slot` | pass |
| C13 | `run unit / ✓ DcfSprintSelectorComponent > accessibility contract > associates the visible label with the contr` | pass |
| C13 | `run unit / ✓ DcfSprintSelectorComponent > accessibility contract > exposes the loading text as a polite status` | pass |
| C13 | `run unit / ✓ DcfScrumBacklogComponent > accessibility contract > names every assignment control with the label` | pass |
| C13 | `run unit / ✓ DcfScrumBacklogComponent > accessibility contract > operates the assignment control by keyboard w` | pass |
| C13 | `run unit / ✓ DcfScrumSprintBoardComponent > accessibility contract > names the board region and exposes its sp` | pass |
| C14 | `F=src/stories/scrum.stories.ts && grep -q "@decaf-ts/for-angular/scrum" $F && grep -q "getStoryMeta" $F && gre` | pass |
| C15 | `S=src/scrum && for c in sprint-selector scrum-sprint-board scrum-backlog; do m=$(wc -l < $S/components/$c/READ` | pass |
| C16 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C16 | `! grep -n 'src/scrum' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/scrum && node -e "if(!require` | pass |
| C17 | `! grep -rnE "<(button/select/input/textarea)\b" src/scrum --include=*.html && grep -rq "ngx-decaf-select" src/` | pass |
| C18 | `run unit / ✓ DcfScrumBacklogComponent > assignment > does not start a card drag from a touch or pointer gestur` | pass |
| C18 | `run unit / ✓ DcfScrumBacklogComponent > accessibility contract > keeps Enter and Space on the assignment contr` | pass |
| C19 | `run unit / ✓ DcfSprintSelectorComponent > applies the control slot to the select control and not to its label` | pass |
| C20 | `run unit / ✓ DcfSprintSelectorComponent > accessibility contract > removes aria-describedby when the status te` | pass |
| C20 | `run unit / ✓ DcfScrumSprintBoardComponent > forwards the exact filter function to the board` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```
   Duration  4.46s (transform 4.73s, setup 666ms, import 8.11s, tests 1.41s, environment 1.15s)

The 'buildTarget' is configured to use '@angular-builders/custom-esbuild:application', which is not supported. The 'unit-test' builder is designed to work with '@angular/build:application' or '@angular/build:ng-packagr'. Unexpected behavior or build failures may occur.
▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DashboardPage [plugin angular-compiler]

    src/app/pages/dashboard/dashboard.page.ts:19:24:
      19 │   imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, D...
         ╵                         ~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfLayoutComponent [plugin angular-compiler]

    src/lib/components/layout/layout.component.ts:45:4:
      45 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~
```

`S=src/scrum && P=$S/public-api.ts && for c in sprint-selector scrum-sprint-board scrum-backlog; do F=$S/compon` - exit 0

```
(no output)
```

`K=src/scrum/components && test "$(ls $K / LC_ALL=C sort / tr '\n' ' ')" = "scrum-backlog scrum-sprint-board sp` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes/kanban)" src/scrum && grep -rq "from '@decaf-ts/f` - exit 0

```
(no output)
```

`node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` - exit 0

```
(no output)
```

`! grep -rn "<select" src/scrum --include=*.html && grep -q "ngx-decaf-select" src/scrum/components/sprint-sele` - exit 0

```
(no output)
```

`F=src/stories/scrum.stories.ts && grep -q "@decaf-ts/for-angular/scrum" $F && grep -q "getStoryMeta" $F && gre` - exit 0

```
(no output)
```

`S=src/scrum && for c in sprint-selector scrum-sprint-board scrum-backlog; do m=$(wc -l < $S/components/$c/READ` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 0

```
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
```

`! grep -n 'src/scrum' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/scrum && node -e "if(!require` - exit 0

```
(no output)
```

`! grep -rnE "<(button/select/input/textarea)\b" src/scrum --include=*.html && grep -rq "ngx-decaf-select" src/` - exit 0

```
(no output)
```
