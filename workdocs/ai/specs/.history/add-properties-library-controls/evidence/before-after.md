# BEFORE / AFTER — add-properties rebuilt on library controls

Surface: Storybook dev server `http://localhost:6006` (reused; already running), story
`For Angular/Add Properties` — `readonly-properties` for viewport measurements
(`inputObject: { id: '42', name: 'Alice', role: 'admin' }`, `readonlyProperties: ['id', 'name']`),
`empty` for the keyboard/focus walk and the real Enter/Space activation, `dark-mode` for the
dark axe run (the story renders the component on the `darkModeTemplate` dark card; the bare story
canvas is transparent over `color-scheme: dark`, which axe misreads as white background).

Base commit for BEFORE: `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea`.
AFTER measurements: `evidence/measurements-after.json`. BEFORE: `evidence/measurements-before.json`.

## Viewports — BEFORE vs AFTER

| State | BEFORE | AFTER |
| --- | --- | --- |
| 1280x900 light | raw `<input>` x8, raw `<button>` x6, 6 `.dcf-touch-target`, 0 `ngx-decaf-input`, 0 `ngx-decaf-button`, 0 live regions; bare names `Save property` / `Delete property` on every row | 3 native inputs inside `ngx-decaf-input`, 6 round buttons inside `ngx-decaf-button`; inner input box height 36px, round button box 36x36px; unique ids; no `.dcf-touch-target`; polite `sr-only` status region; names `Save property id`, `Delete property id`, `Save property name`, `Delete property name`, `Save property role`, `Delete property role` |
| 1280x900 dark | same raw controls, dark palette class on host, contrast not applicable to raw styling | dark palette active (`dcf-palette-dark`); 36px field / 36x36px round buttons; same unique names; axe dark (on `dark-mode` story): 0 violations |
| 390x844 light | same raw controls | field box height 44px; round button box 44x44px; no horizontal overflow (`scrollWidth === clientWidth`, 390 = 390) |
| 390x844 dark | same raw controls | 44px field / 44x44px round buttons; dark palette active; no horizontal overflow (390 = 390) |

Overflow: `documentElement.scrollWidth === clientWidth` true in all four states (1280/1280,
390/390).

## Accessibility tree (1280 light, `readonly-properties` story)

```
- text: Prop name id Prop value 42
- button "Save property id" [disabled]
- button "Delete property id" [disabled]
- text: Prop name name Prop value Alice
- button "Save property name" [disabled]
- button "Delete property name" [disabled]
- text: Prop name role Prop value
- textbox "Prop value":
  - /placeholder: property value
  - text: admin
- button "Clear field"
- button "Save property role"
- button "Delete property role"
- text: New Prop name
- textbox "New Prop name":
  - /placeholder: property name
- text: New Prop value
- textbox "New Prop value":
  - /placeholder: property value
- status
```

Editable fields are labelled through `ngx-decaf-label [for]` resolving to the native input id;
read-only rows render the library read-only text view with visible captions without `for`.

## Keyboard / focus walk (`empty` story, rows added through the UI)

- Add `a`, `b`, `c`: after the last add, `document.activeElement` is the new row's value
  `ngx-decaf-input` inner input (value `3`); live region text `Property c added`.
- Delete middle row `b` (Enter/Space activation on the focused native delete button): focus lands
  on `Delete property c`; live region `Property b removed`; rows `a`, `c`.
- Delete last row `c`: focus lands on `Delete property a`; live region `Property c removed`;
  rows `a`.
- Delete only remaining row `a`: focus lands on the add-row name input; live region
  `Property a removed`; rows empty.
- Save row `a` (value typed to `10`, Enter on focused save button): value committed; focus stays on
  the save action.
- Discard draft (Space on focused discard button): add inputs cleared, add/discard actions
  removed.
- DOM tab order (real `Tab`): each row's value input -> its clear affordance (when filled) -> save
  -> delete, then add-row name -> add-row value -> add -> discard. Inputs show the library focus
  ring (`focus:outline-hidden focus:ring-3 focus:border-primary-500`); buttons show the
  `focus-visible:ring-2` primary ring; clear affordances keep the solid 2px outline.

Real keyboard activation (`page.keyboard.press`, not synthetic events):
`Enter` on add -> row added, focus on new row value input, `Property k1 added`;
`Enter` on save -> committed; `Space` on delete -> row removed, `Property k1 removed`, focus on
add-row name input; `Space` on discard -> draft cleared.

## axe-core (WCAG 2.0/2.1/2.2 A/AA tags, color-contrast ENABLED)

| Palette | Host surface | Violations | Serious/critical | Passed rules |
| --- | --- | --- | --- | --- |
| light | `readonly-properties` story (white row on white canvas), one editable row, two readonly rows, typed draft, live region | 0 | 0 | 17 |
| dark | `dark-mode` story (dark card `bg-gray-900`), one editable row, one readonly row, typed draft, live region | 0 | 0 | 17 |

Note: running axe with `color-contrast` on the bare `readonly-properties` story under the dark
toolbar global reports a false `color-contrast` violation because the story canvas has no painted
background (transparent over `color-scheme: dark`); axe assumes white. The painted dark surface is
the `dark-mode` story card and the real dark consumer surface, where the run is clean.

## Screenshots (git-ignored, under `workdocs/ai/reports/add-properties-shots/`)

- BEFORE: `BEFORE-1280-light.png`, `BEFORE-1280-dark.png`, `BEFORE-390-light.png`,
  `BEFORE-390-dark.png`
- AFTER: `AFTER-1280-light.png`, `AFTER-1280-dark.png`, `AFTER-390-light.png`,
  `AFTER-390-dark.png`, `AFTER-axe-dark-draft.png`

Dark shots checked: `AFTER-1280-dark.png` and `AFTER-390-dark.png` render the dark palette
(dark canvas, dark fields, light text).
