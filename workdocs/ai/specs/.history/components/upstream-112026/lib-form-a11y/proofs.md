# ../components/upstream-112026/lib-form-a11y proofs

**HEAD**: cb03822
**Tree**: clean
**Shell**: /bin/sh
**Result**: 10 pass, 1 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ form-field focus > the shared field classes produce a visible focus-visible outline in light and ` | pass |
| C1 | `! grep -n "focus:outline-hidden" src/lib/directives/form-field/config.ts` | pass |
| C2 | `run unit / ✓ form-field focus > puts the focus indicator on the focusable control of every field family` | pass |
| C3 | `run unit / ✓ DcfLabelComponent > renders label text as text and never as markup` | pass |
| C3 | `run unit / ✓ DcfLabelComponent > still resolves a translation key` | pass |
| C3 | `! grep -rn "innerHTML" src/lib/components/form-elements/label` | pass |
| C4 | `NO_COLOR=1 npx ng test app --watch=false` | **fail** |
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

`! grep -n "focus:outline-hidden" src/lib/directives/form-field/config.ts` - exit 0

```
(no output)
```

`! grep -rn "innerHTML" src/lib/components/form-elements/label` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 1

```
    443|       const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles…
    444|       bubble().dispatchEvent(event);
    445|       expect(document.activeElement).toBe(focusableButtons()[0]);
       |                                      ^
    446|       expect(event.defaultPrevented).toBe(true);
    447|       outside.remove();
 ❯ fulfilled chunk-VFOBA57V.js:115:24
 ❯ _ZoneDelegate.invoke node_modules/zone.js/fesm2015/zone.js:356:158
 ❯ _ZoneImpl2.run node_modules/zone.js/fesm2015/zone.js:125:35
 ❯ node_modules/zone.js/fesm2015/zone.js:2083:30
 ❯ _ZoneDelegate.invokeTask node_modules/zone.js/fesm2015/zone.js:382:171
 ❯ _ZoneImpl2.runTask node_modules/zone.js/fesm2015/zone.js:163:37
 ❯ drainMicroTaskQueueSynchronously node_modules/zone.js/fesm2015/zone.js:549:23

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯
```
