# Reviewer live walk at HEAD — add-properties rebuilt on library controls

Surface: Storybook dev server `http://localhost:6006` (reused, already up) —
`For Angular/Add Properties` stories; dev app `http://localhost:8110/builders/model` (reused).
Full structured probe output: `review-head-probe.json`. Screenshots (git-ignored, never
committed): `workdocs/ai/reports/add-properties-shots/review-head-*.png`.

## 1. Viewports, labels, ids, overflow (C7, C10, C11, C15)

Story `readonly-properties` (`inputObject { id: '42', name: 'Alice', role: 'admin' }`,
`readonlyProperties ['id', 'name']`), measured with headless Chromium (Playwright 1.65.2):

| Viewport / palette | inner input box h | round button box w x h | overflow | `.dcf-touch-target` | duplicate ids | dangling refs |
| --- | --- | --- | --- | --- | --- | --- |
| 1280x900 light | 36, 36, 36 px | 36x36 px (6 buttons) | false | 0 | none | none |
| 1280x900 dark | 36, 36, 36 px | 36x36 px (6 buttons) | false | 0 | none | none |
| 390x844 light | 44, 44, 44 px | 44x44 px (6 buttons) | false | 0 | none | none |
| 390x844 dark | 44, 44, 44 px | 44x44 px (6 buttons) | false | 0 | none | none |

`isDark` was true only in the two dark runs (the host carries `dcf-palette-dark`).
Editable inputs resolve their label through `for` (`Prop value`, `New Prop name`,
`New Prop value`). Every rendered button icon carries `aria-hidden="true"`. Row action names
are unique and include the property: `Save property id`, `Delete property id`,
`Save property name`, `Delete property name`, `Save property role`, `Delete property role`.

Accessibility tree (1280 light): read-only rows expose text views (`Prop name id
Prop value 42`) with disabled buttons, the editable row exposes a labelled textbox and
`Clear field`, and the live region is a `status` node. Captured snapshot in
`review-head-probe.json` `a11yTree.snapshot`.

## 2. axe-core (C12) — color-contrast ENABLED

`axe-core` WCAG tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, injected from
`node_modules/axe-core/axe.min.js`.

| Palette | Story / target | Violations | Serious/critical | Passed rules |
| --- | --- | --- | --- | --- |
| light | `readonly-properties` host, typed draft `age`/`30` | 0 | 0 | 17 |
| dark | `dark-mode` story (painted dark card, typed draft) host and card | 0 / 0 | 0 | 17 |

## 3. Keyboard / focus walk (C9, C10)

Story `empty`, 1280px light, real `page.keyboard` (Playwright) — `Enter`/`Space` on focused
native buttons, `document.activeElement` and live region read after each action:

| Step | Focused element after | Live region |
| --- | --- | --- |
| add `alpha` (`1`) via Enter | new row's value input (`key=alpha`) | `Property alpha added` |
| add `beta` (`2`) via Enter | new row's value input (`key=beta`) | `Property beta added` |
| add `gamma` (`3`) via Enter | new row's value input (`key=gamma`) | `Property gamma added` |
| delete middle `beta` via Enter | `Delete property gamma` button | `Property beta removed` |
| delete last `gamma` via Space | `Delete property alpha` button | `Property gamma removed` |
| delete only `alpha` via Enter | add-row name input | `Property alpha removed` |
| add `delta` (`4`) via Enter | new row's value input (`key=delta`) | `Property delta added` |
| save `delta` (typed `40`) via Enter | `Save property delta` button | (unchanged) |
| discard `tmp` via Space | `BODY` (see note N1) | (unchanged) |

Save via Enter committed `delta = '40'` and cleared the draft (`builtObjectValue('delta')`
`"40"`, `rowDrafts()` `{}`). Tab order from the add-row name input reaches, in DOM order,
each row's value input (focus ring: `focus:ring-3` box-shadow, `focus:outline-hidden`), its
`Clear field` affordance (solid outline), save and delete buttons (primary ring), then the
add-row name/value inputs and their clear affordance.

## 4. Refusing finding F1 — focus lost deleting a row next to a read-only row

Reached on the shipped `ReadonlyProperties` story (`id`, `name` read-only; `role` editable)
and on the default consumer shape (`readonlyProperties` always includes `name`).

Repro (Playwright against `http://localhost:6006/iframe.html?id=for-angular-add-properties--readonly-properties&viewMode=story`):

```js
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:6006/iframe.html?id=for-angular-add-properties--readonly-properties&viewMode=story');
await page.waitForSelector('ngx-decaf-add-properties ngx-decaf-input');
const del = page.locator('[data-add-properties-key="role"] [data-add-properties-action="delete"] button');
await del.focus();               // activeElement: BUTTON "Delete property role"
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
// document.activeElement -> BODY
```

Observed at HEAD:

```json
{
  "rows": [
    { "key": "id", "deleteDisabled": true },
    { "key": "name", "deleteDisabled": true },
    { "key": "role", "deleteDisabled": false }
  ],
  "before": { "tag": "BUTTON", "ariaLabel": "Delete property role", "dataKey": "role", "dataAction": "delete" },
  "after": { "tag": "BODY", "isBody": true },
  "live": "Property role removed"
}
```

Required (plan AC 9 / C10 and the component README contract): after a delete, focus moves to
the next row's delete action, else the previous row's delete action, else the add-row name
input — never left on a removed node. Here `deleteProperty` resolves the previous key
`name` and `applyFocus` focuses its `button`, which is `disabled` for a read-only row
(`focus()` on a disabled button is a no-op), so focus falls to `<body>`.

Trigger also exists in the other direction: deleting a row whose next row is read-only
resolves that row's disabled delete button the same way. In the consumer
`DcfModelBuilderComponent` the child-extra editor binds `[readonlyProperties]="['name',
'multiple']"`, so deleting the last editable extra property hits it.

## 5. Refusing finding F2 — add-row value field not cleared / stale value under rapid activation

Reached on the shipped `Empty` story with a real keyboard sequence (focus moves to the add
button with `Tab`, then `Enter` with no artificial wait):

```js
const inputs = page.locator('[data-add-properties-add-row] ngx-decaf-input input');
await inputs.nth(0).click(); await page.keyboard.type('tmp');
await inputs.nth(1).click(); await page.keyboard.type('x');
await page.keyboard.press('Tab');    // focus: Add property tmp
await page.keyboard.press('Enter');  // add the row
await page.waitForTimeout(400);
```

Observed at HEAD (3/3 runs):

```json
{
  "rows": [{ "key": "tmp", "value": "x" }],
  "addDom": ["", "x"],
  "newKey": "undefined",
  "newValue": "undefined",
  "live": "Property tmp added"
}
```

The row commit is correct (`tmp = 'x'`), but the add-row value input still displays `x`
while `newValue()` is `undefined` (the name input cleared, the value input did not). The
same sequence through the discard action leaves `addDom ["", "x"]` after discard. Typing the
next property's value then appends to the stale text:

```json
[
  { "step": "add alpha=1 via Enter", "dom": ["", "1"] },
  { "step": "type beta / 2", "dom": ["beta", "12"], "newValue": "12" },
  { "step": "add beta", "built": { "alpha": "1", "beta": "12" } }
]
```

and after a discard the next add commits an empty value while the field still shows the old
text (`zeta` added with value `""`, field still `x`).

Required (README "add merges the pair and clears the draft, discard clears both signals";
checks.md C5; AC 5): both add-row fields clear after add and discard, and the displayed
value equals the committed draft.

Timing: the window is the change-detection coalescing turn — with a 5 ms delay between `Tab`
and `Enter` the fields clear cleanly (probe matrix: 0 ms failed, 5/16/30/50 ms passed). Root
cause: the component binds `[value]="newKey() ?? ''"` / `[value]="newValue() ?? ''"` on the
`model()` input of `ngx-decaf-input` and calls `resetNewProperty()`/`constructObject()` in
the same turn as the child's local `value.set(...)`. The child's local model signal holds
`x`, the parent signal returns to `undefined` before the parent's binding slot ever observed
`x` (its last bound expression was `''`), so the reset expression `''` compares equal to the
stored slot and Angular never pushes the reset into the child's model signal.

## 6. Dev app route `/builders/model`

`http://localhost:8110/builders/model` loads the model builder with zero console errors.
The embedded `ngx-decaf-add-properties` appears only after configuring a property's
list-item/child extra surface (`uilistpropOn` toggle, model-builder template lines 462/602);
the Storybook stories are the live surface used for the measurements above. Screenshots:
`review-head-devapp-builders-model.png`.

## 7. checks.md proof coverage (reviewer rerun)

| Check | Reviewer evidence |
| --- | --- |
| C1 | template zero raw tags + 4 inputs / 4 buttons live; spec passes |
| C2 | 5 slots DOM-asserted, override/restore, removed slots absent; `theme-contract.spec.ts` passes |
| C3 | draft binding, save commits by key, no `#propValue`; spec passes; live save committed `40` |
| C4 | read-only view, disabled actions, method guards; spec + live AX tree |
| C5 | consumers/handlers unchanged; model-builder spec passes; add/discard flow proven except F2 timing repro |
| C6 | `model-builder.component.spec.ts` 33 tests pass |
| C7 | labels resolve `for` to input ids; no duplicate/dangling; live + spec |
| C8 | unique row-specific names en/pt; icons `aria-hidden`; live AX tree + spec |
| C9 | DOM order, focus rings, Enter/Space activation; live walk + spec |
| C10 | add/middle/last/only focus + live region; live walk + spec; **readonly-adjacent delete fails (F1)** |
| C11 | 36 px at 1280, 44 px at 390, no `.dcf-touch-target`; live 4 viewport runs + spec |
| C12 | axe light/dark with color-contrast: 0 violations live; jsdom axe (color-contrast disabled, repo analog) spec |
| C13 | 7 stories, `getStoryMeta`, `enterDarkMode()`, toggle, data-attribute queries; `storybook:build` exit 0 |
| C14 | README / class JSDoc / theme JSDoc match the code and plan criteria (walked manually) |
| C15 | AFTER live walk above (1280/390, light/dark, AX names, focus walk, overflow, shots) |
