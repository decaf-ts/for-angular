# a11y-svg-port proofs

**HEAD**: 9a5959a
**Tree**: clean
**Shell**: /bin/sh
**Result**: 20 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `npx ng test app --watch=false --include='**/media.service.spec.ts'` | pass |
| C2 | `npx ng test app --watch=false --include='**/media.service.spec.ts'` | pass |
| C3 | `npx ng test app --watch=false --include='**/media.service.spec.ts'` | pass |
| C4 | `npx ng test app --watch=false --include='**/modal.component.spec.ts'` | pass |
| C5 | `npx ng test app --watch=false --include='**/modal-confirm.component.spec.ts'` | pass |
| C6 | `npx ng test app --watch=false --include='**/modal-confirm.component.spec.ts'` | pass |
| C6 | `walk - focus the code input with Tab and read the computed outline` | pass (Walked) |
| C7 | `npx ng test app --watch=false --include='**/file-upload.component.spec.ts'` | pass |
| C8 | `npx ng test app --watch=false --include='**/list-item.component.spec.ts'` | pass |
| C9 | `npx ng test app --watch=false --include='**/filter.component.spec.ts'` | pass |
| C10 | `npx ng test app --watch=false --include='**/filter.component.spec.ts'` | pass |
| C11 | `npx ng test app --watch=false --include='**/select.component.spec.ts'` | pass |
| C12 | `grep -c "^/ *\(1\/2\/5\/7\/10\/11\/12\) " workdocs/ai/artifacts/.history/TICKET-06-11-2026-01-port-for-angular` | pass |
| C13 | `node -e "const e=require('./src/assets/i18n/en.json'),p=require('./src/assets/i18n/pt.json');const f=(o,k='')=` | pass |
| C14 | `walk - diff shows no rule declared in two component scss files` | pass (Walked) |
| C15 | `npx ng test app --watch=false` | pass |
| C16 | `walk - open each demo route in the browser and exercise the control` | pass (Walked) |
| Build | `npx ng build lib` | pass |
| Build | `npx ng lint lib` | pass |
| Build | `npx tsc -p tsconfig.app.json --noEmit` | pass |

## Output

`npx ng test app --watch=false --include='**/media.service.spec.ts'` - exit 0

```
   Duration  908ms (transform 86ms, setup 191ms, import 89ms, tests 244ms, environment 280ms)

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

`npx ng test app --watch=false --include='**/modal.component.spec.ts'` - exit 0

```
   Duration  7.20s (transform 1.17s, setup 188ms, import 2.11s, tests 4.51s, environment 278ms)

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

`npx ng test app --watch=false --include='**/modal-confirm.component.spec.ts'` - exit 0

```
   Duration  2.03s (transform 714ms, setup 186ms, import 1.25s, tests 206ms, environment 283ms)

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

`npx ng test app --watch=false --include='**/file-upload.component.spec.ts'` - exit 0

```

    src/app/pages/dashboard/dashboard.page.ts:19:24:
      19 │   imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, D...
         ╵                         ~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfLayoutComponent [plugin angular-compiler]

    src/lib/components/layout/layout.component.ts:45:4:
      45 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~


Could not parse CSS stylesheet
Could not parse CSS stylesheet
```

`npx ng test app --watch=false --include='**/list-item.component.spec.ts'` - exit 0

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

`npx ng test app --watch=false --include='**/filter.component.spec.ts'` - exit 0

```
   Duration  4.19s (transform 1.49s, setup 189ms, import 2.72s, tests 890ms, environment 285ms)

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

`npx ng test app --watch=false --include='**/select.component.spec.ts'` - exit 0

```
   Duration  2.03s (transform 709ms, setup 183ms, import 1.24s, tests 218ms, environment 276ms)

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

`grep -c "^/ *\(1\/2\/5\/7\/10\/11\/12\) " workdocs/ai/artifacts/.history/TICKET-06-11-2026-01-port-for-angular` - exit 0

```
7
```

`node -e "const e=require('./src/assets/i18n/en.json'),p=require('./src/assets/i18n/pt.json');const f=(o,k='')=` - exit 0

```
(no output)
```

`npx ng test app --watch=false` - exit 0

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
