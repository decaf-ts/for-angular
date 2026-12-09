# ../components/upstream-112026/kanban proofs

**HEAD**: c443622
**Tree**: clean
**Shell**: /bin/sh
**Result**: 94 pass, 1 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `K=src/kanban && P=$K/public-api.ts && for c in board column card; do F=$K/components/kanban-$c/kanban-$c.compo` | pass |
| C2 | `K=src/kanban/components && test "$(ls $K / LC_ALL=C sort / tr '\n' ' ')" = "kanban-board kanban-card kanban-co` | pass |
| C3 | `run unit / ✓ DcfKanbanBoardComponent > exposes the upstream inputs and outputs and the IDecafComponent members` | pass |
| C3 | `run unit / ✓ DcfKanbanBoardComponent > joins the theme root classes with the caller className in elementClass` | pass |
| C3 | `run unit / ✓ DcfKanbanBoardComponent > prefixes template ids with instanceId when set and with uid otherwise` | pass |
| C3 | `run unit / ✓ DcfKanbanBoardComponent > binds readOnly through the readonly template alias` | pass |
| C3 | `run unit / ✓ DcfKanbanColumnComponent > exposes the upstream inputs and outputs and the IDecafComponent member` | pass |
| C3 | `run unit / ✓ DcfKanbanCardComponent > exposes the upstream inputs and outputs and the IDecafComponent members ` | pass |
| C4 | `! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/kanban && grep -q "from '@decaf-ts/for-angu` | pass |
| C5 | `run unit / ✓ DcfKanbanBoardComponent > rendering > groups seven items into four configured columns in order` | pass |
| C5 | `run unit / ✓ DcfKanbanBoardComponent > rendering > does not render an item whose status matches no column` | pass |
| C5 | `run unit / ✓ DcfKanbanBoardComponent > rendering > never mutates the items input across a move` | pass |
| C5 | `run unit / ✓ DcfKanbanBoardComponent > rendering > renders the projected card, column header and empty templat` | pass |
| C5 | `run unit / ✓ DcfKanbanColumnComponent > shows the count and the count over the wip limit and marks an over-lim` | pass |
| C5 | `run unit / ✓ kanban-board.utils > groupByStatus > keeps host order inside each column and drops unknown status` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > moves > emits taskMoved with full-list indices when a card is dropped o` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > moves > emits taskReordered when a card is dropped in its own column at` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > moves > resolves indices against the unfiltered lists while a filter hi` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with wip-limit and the limit when the target colum` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with readonly and with disabled` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with unchanged for the same column and index` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with unknown-column for a foreign drop list` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with invalid-index when the index cannot be resolv` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > rejects with cancelled when a keyboard move is cancelled` | pass |
| C6 | `run unit / ✓ DcfKanbanBoardComponent > rejections > emits no move output on any rejection` | pass |
| C6 | `run unit / ✓ kanban-board.utils > resolveMoveIndices > maps visible indices to full-list indices across column` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > Space picks a card up and Enter drops it at the previewed po` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > arrow keys move the preview by position and by column and cl` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > refuses to preview into a column at its wip limit` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > Escape and Space cancel a grab and restore focus to the card` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > Enter selects and a second Enter requests edit` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > Escape emits selectionCleared and E or F2 request edit` | pass |
| C7 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > arrow keys move focus between cards and columns when nothing` | pass |
| C8 | `run unit / ✓ DcfKanbanBoardComponent > states > shows the loading status instead of the columns` | pass |
| C8 | `run unit / ✓ DcfKanbanBoardComponent > states > shows the error alert and emits retryRequested from the retry ` | pass |
| C8 | `run unit / ✓ DcfKanbanBoardComponent > states > emits no selection and no edit request while disabled` | pass |
| C8 | `run unit / ✓ DcfKanbanBoardComponent > states > allows selection, refuses edit and hides the drag handles whil` | pass |
| C8 | `run unit / ✓ DcfKanbanBoardComponent > states > hides non-matching cards and keeps every column when filtered` | pass |
| C8 | `run unit / ✓ DcfKanbanCardComponent > emits cardSelected on click and cardEditRequested on double click unless` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > Default renders four columns and seven cards` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > Empty renders four columns without cards` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > ReadOnly removes drag handles and rejects mov` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > Disabled exposes no interactive drag handles ` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > Loading renders the loading status instead of` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > ErrorState renders the error alert` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > WipLimitReached shows the over-limit column s` | pass |
| C9 | `run unit / ✓ DcfKanbanBoardComponent > upstream story contract > Filtered hides non-matching cards but keeps a` | pass |
| C10 | `run unit / ✓ DcfKanbanBoardComponent > i18n > shows the translated default messages from a catalog that differ` | pass |
| C10 | `run unit / ✓ DcfKanbanBoardComponent > i18n > lets each message input override its translation` | pass |
| C10 | `run unit / ✓ DcfKanbanBoardComponent > i18n > announces pick up, position, move and each rejection from the ca` | pass |
| C10 | `run unit / ✓ DcfKanbanCardComponent > builds the accessible label from the catalog with title, column, positio` | pass |
| C10 | `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.kanban//{}).sort().join()` | pass |
| C11 | `run unit / ✓ DcfKanbanBoardComponent > receives the dark palette class from NgxMediaService` | pass |
| C11 | `run unit / ✓ DcfKanbanBoardComponent > ignores the media service color scheme when enableDarkMode is false` | pass |
| C11 | `run unit / ✓ DcfKanbanColumnComponent > receives the dark palette class from NgxMediaService` | pass |
| C11 | `run unit / ✓ DcfKanbanCardComponent > receives the dark palette class from NgxMediaService` | pass |
| C12 | `run unit / ✓ DcfKanbanBoardComponent > renders every theme slot` | pass |
| C12 | `run unit / ✓ DcfKanbanColumnComponent > renders every theme slot including the over-limit, read-only and empty` | pass |
| C12 | `run unit / ✓ DcfKanbanCardComponent > renders every theme slot including the selected, grabbed, read-only and ` | pass |
| C12 | `run unit / ✓ DcfKanbanCardComponent > applies exactly one border, background and text colour utility per state` | pass |
| C12 | `K=src/kanban/components && grep -rqE "forced-colors" $K && grep -rqE "motion-reduce/prefers-reduced-motion" $K` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > names the region with the label input and the ` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > names each column group by its heading and kee` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > gives every focusable card an accessible name ` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > renders no aria-grabbed and announces the grab` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > exposes loading as status and error as alert` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > leaves no focusable card while disabled and hi` | pass |
| C13 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > restores focus to the moved card after a commi` | pass |
| C13 | `! grep -rn "aria-grabbed" src/kanban --include=*.ts --include=*.html --exclude=*.spec.ts && grep -rqE "min-(h/` | pass |
| C14 | `F=src/stories/kanban.stories.ts && grep -q "@decaf-ts/for-angular/kanban" $F && grep -q "getStoryMeta" $F && g` | pass |
| C15 | `K=src/kanban && n=$(wc -l < $K/components/kanban-board/README.md) && test $n -ge 60 && test $n -le 140 && for ` | pass |
| C16 | `NO_COLOR=1 npx ng test app --watch=false` | **fail** |
| C16 | `! grep -n 'src/kanban' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/kanban && node -e "if(!requi` | pass |
| C17 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > keeps the live region visually hidden with sr-` | pass |
| C17 | `grep -q "sr-only" src/kanban/components/kanban-board/theme.ts && ! grep -rn "dcf-kanban__sr-only" src/kanban` | pass |
| C18 | `run unit / ✓ DcfKanbanCardComponent > move menu > a double click on the move button or a menu item emits no ed` | pass |
| C19 | `run unit / ✓ DcfKanbanBoardComponent > move menu > moves up, down, to the previous and to the next column with` | pass |
| C19 | `run unit / ✓ DcfKanbanBoardComponent > move menu > rejects a move into a full column with wip-limit` | pass |
| C19 | `run unit / ✓ DcfKanbanCardComponent > move menu > names the move button with the task and position, exposes ar` | pass |
| C19 | `run unit / ✓ DcfKanbanCardComponent > move menu > closes on choice, Escape and outside click and returns focus` | pass |
| C20 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > makes an empty or fully filtered board a focus` | pass |
| C21 | `run unit / ✓ DcfKanbanBoardComponent > states > shows the error text before errorMessage and renders no alert ` | pass |
| C22 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > drops with the full event payload and clamps the preview at ` | pass |
| C22 | `run unit / ✓ DcfKanbanBoardComponent > keyboard > moves real focus to the adjacent card with the arrow keys` | pass |
| C22 | `run unit / ✓ DcfKanbanBoardComponent > states > refuses an edit request while disabled` | pass |
| C22 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > hides the rendered drag handle from assistive ` | pass |
| C22 | `run unit / ✓ DcfKanbanBoardComponent > accessibility contract > restores focus to the moved card after a host ` | pass |
| C22 | `run unit / ✓ DcfKanbanColumnComponent > shows the visible count over the wip limit text` | pass |
| C23 | `F=src/stories/kanban.stories.ts && for i in label emptyMessage loadingMessage errorMessage retryLabel keyboard` | pass |
| C24 | `run unit / ✓ DcfKanbanBoardComponent > lib components > renders ngx-decaf-button for retry, ngx-decaf-spinner ` | pass |
| C24 | `! grep -rnE "<(button/select/input/textarea)\b" src/kanban --include=*.html && grep -rq "ngx-decaf-button" src` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```
   Duration  4.05s (transform 3.02s, setup 726ms, import 5.22s, tests 2.06s, environment 1.21s)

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

`K=src/kanban && P=$K/public-api.ts && for c in board column card; do F=$K/components/kanban-$c/kanban-$c.compo` - exit 0

```
(no output)
```

`K=src/kanban/components && test "$(ls $K / LC_ALL=C sort / tr '\n' ' ')" = "kanban-board kanban-card kanban-co` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/kanban && grep -q "from '@decaf-ts/for-angu` - exit 0

```
(no output)
```

`node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.kanban//{}).sort().join()` - exit 0

```
(no output)
```

`K=src/kanban/components && grep -rqE "forced-colors" $K && grep -rqE "motion-reduce/prefers-reduced-motion" $K` - exit 0

```
(no output)
```

`! grep -rn "aria-grabbed" src/kanban --include=*.ts --include=*.html --exclude=*.spec.ts && grep -rqE "min-(h/` - exit 0

```
(no output)
```

`F=src/stories/kanban.stories.ts && grep -q "@decaf-ts/for-angular/kanban" $F && grep -q "getStoryMeta" $F && g` - exit 0

```
(no output)
```

`K=src/kanban && n=$(wc -l < $K/components/kanban-board/README.md) && test $n -ge 60 && test $n -le 140 && for ` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 1

```
    100|       handlers: instances.map((c) => Object.keys(c.handlers())),
    101|       rootHandlers: Object.keys(
    102|         fixture.debugElement.query(By.directive(DcfLayoutComponent)).c…
       |                                                                    ^
    103|       ),
    104|     };
 ❯ fulfilled chunk-VFOBA57V.js:115:24
 ❯ _ZoneDelegate.invoke node_modules/zone.js/fesm2015/zone.js:356:158
 ❯ _ZoneImpl2.run node_modules/zone.js/fesm2015/zone.js:125:35
 ❯ node_modules/zone.js/fesm2015/zone.js:2083:30
 ❯ _ZoneDelegate.invokeTask node_modules/zone.js/fesm2015/zone.js:382:171
 ❯ _ZoneImpl2.runTask node_modules/zone.js/fesm2015/zone.js:163:37
 ❯ drainMicroTaskQueueSynchronously node_modules/zone.js/fesm2015/zone.js:549:23

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯
```

`! grep -n 'src/kanban' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/kanban && node -e "if(!requi` - exit 0

```
(no output)
```

`grep -q "sr-only" src/kanban/components/kanban-board/theme.ts && ! grep -rn "dcf-kanban__sr-only" src/kanban` - exit 0

```
(no output)
```

`F=src/stories/kanban.stories.ts && for i in label emptyMessage loadingMessage errorMessage retryLabel keyboard` - exit 0

```
(no output)
```

`! grep -rnE "<(button/select/input/textarea)\b" src/kanban --include=*.html && grep -rq "ngx-decaf-button" src` - exit 0

```
(no output)
```
