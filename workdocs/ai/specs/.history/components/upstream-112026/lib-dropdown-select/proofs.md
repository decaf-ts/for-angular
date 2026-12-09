# ../components/upstream-112026/lib-dropdown-select proofs

**HEAD**: eee3d45
**Tree**: clean
**Shell**: /bin/sh
**Result**: 26 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `grep -q "export \* from './dropdown/dropdown.component';" src/lib/components/index.ts && grep -q "export \* fr` | pass |
| C2 | `run unit / ✓ DcfDropdownComponent > accessibility > renders each item with role menuitem inside the role menu ` | pass |
| C2 | `run unit / ✓ DcfDropdownComponent > accessibility > applies the ariaLabel or ariaLabelledBy input to the menu` | pass |
| C3 | `run unit / ✓ DcfDropdownComponent > keyboard > focuses the first enabled item when the menu opens` | pass |
| C3 | `run unit / ✓ DcfDropdownComponent > keyboard > moves focus with ArrowDown, ArrowUp, Home and End, wrapping and` | pass |
| C3 | `run unit / ✓ DcfDropdownComponent > keyboard > keeps a roving tabindex with only the focused item at tabindex ` | pass |
| C4 | `run unit / ✓ DcfDropdownComponent > closing > returns focus to the trigger after a choice, Escape or outside c` | pass |
| C4 | `run unit / ✓ DcfDropdownComponent > closing > closes on Tab and lets focus move on` | pass |
| C5 | `run unit / ✓ DcfDropdownComponent > keeps the existing open, close and item click behaviour` | pass |
| C5 | `git diff --quiet HEAD~0 -- src/lib/components/utils/lang-toggle && NO_COLOR=1 npx ng test app --watch=false --` | pass |
| C6 | `run unit / ✓ DcfSelectComponent > accessibility > forwards ariaDescribedBy to the select and merges it with th` | pass |
| C7 | `run unit / ✓ DcfSelectComponent > controlled > emits the requested value and restores the host value when the ` | pass |
| C7 | `run unit / ✓ DcfSelectComponent > controlled > shows the new value when the host accepts it` | pass |
| C7 | `run unit / ✓ DcfSelectComponent > controlled > keeps the uncontrolled default behaviour unchanged` | pass |
| C8 | `grep -qi "menuitem" src/lib/components/dropdown/README.md && grep -qi "Arrow" src/lib/components/dropdown/READ` | pass |
| C9 | `test -z "$(git diff --name-only HEAD -- src/lib / grep -vE '^src/lib/components/(index\.ts/dropdown//form-elem` | pass |
| C9 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C10 | `run unit / ✓ DcfSelectComponent > controlled > keeps the FormControl and the DOM on the host value when bound ` | pass |
| C10 | `run unit / ✓ DcfSelectComponent > controlled > restores the ion select after it was set to the requested value` | pass |
| C11 | `run unit / ✓ DcfDropdownComponent > keyboard > moves to the last item with ArrowUp and the first with ArrowDow` | pass |
| C12 | `run unit / ✓ DcfDropdownComponent > accessibility > forwards ariaLabelledBy to the menu` | pass |
| C12 | `run unit / ✓ DcfDropdownComponent > opens on isOpen, closes on choice and emits the item click` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```

  It looks like you're using the disabled attribute with a reactive form directive. If you set disabled to true
  when you set up this control in your component class, the disabled attribute will actually be set in the DOM for
  you. We recommend using this approach to avoid 'changed after checked' errors.

  Example:
  // Specify the `disabled` property at control creation time:
  form = new FormGroup({
    first: new FormControl({value: 'Nancy', disabled: true}, Validators.required),
    last: new FormControl('Drew', Validators.required)
  });

  // Controls can also be enabled/disabled after creation:
  form.get('first')?.enable();
  form.get('last')?.disable();
```

`grep -q "export \* from './dropdown/dropdown.component';" src/lib/components/index.ts && grep -q "export \* fr` - exit 0

```
(no output)
```

`git diff --quiet HEAD~0 -- src/lib/components/utils/lang-toggle && NO_COLOR=1 npx ng test app --watch=false --` - exit 0

```
   Duration  1.82s (transform 610ms, setup 201ms, import 1.07s, tests 170ms, environment 276ms)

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

`grep -qi "menuitem" src/lib/components/dropdown/README.md && grep -qi "Arrow" src/lib/components/dropdown/READ` - exit 0

```
(no output)
```

`test -z "$(git diff --name-only HEAD -- src/lib / grep -vE '^src/lib/components/(index\.ts/dropdown//form-elem` - exit 0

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
