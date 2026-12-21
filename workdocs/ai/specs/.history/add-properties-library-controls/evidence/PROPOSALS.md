# Fix proposals — add-properties rebuilt on library controls

Three proposals for resolving the verified gaps in `DcfAddPropertiesComponent` described in
`trace.md`. All three keep the accepted external shape: four library input roles and four library
button roles (`ngx-decaf-input` standalone for existing name, existing value, new name, new
value; `ngx-decaf-button` `shape="round"` `fill="clear"` for row save, row delete, add, discard),
the existing property name read-only, draft state instead of the `#propValue` template ref,
control/button class slots removed from `theme.ts`, and the `inputObject`, `readonlyProperties`,
`className` inputs and `objectBuildEvent` output preserved. All three also carry the mandatory
WCAG 2.2 AA work: programmatically associated labels, row-identifying translated names on
every icon button, full keyboard operation with the library focus rings, focus after add/delete,
a polite live region, token-derived target sizes and contrast, and axe light/dark proof in the
spec. All three touch the same primary files — `add-properties.component.ts`, its template,
`theme.ts`, its spec, its `README.md`, `src/stories/add-properties.stories.ts`, and both i18n
catalogs — and leave `DcfModelBuilderComponent` bindings unchanged.

## P1 — Minimal and local

### Where it changes

Only inside `src/lib/components/add-properties/` plus its story and the two locale catalogs.
The component imports `DcfInputFieldComponent` and `DcfButtonComponent` directly; the template
replaces every raw input/button with the library controls. A per-row draft signal map and an
announcement signal live in the same component class; `modifyProperty`, `deleteProperty`,
`buildObject`, `resetNewProperty` and the new row handlers trigger focus and announcements
directly. `theme.ts` loses the input/label/button slots and keeps the layout slots. The spec,
README, stories and i18n update with the template. No shared module, directive or helper is
introduced, and no other component changes.

### Blast radius

The component folder (TS, template, theme, spec, README), its story and the `en`/`pt` catalogs.
The consumer `DcfModelBuilderComponent` needs no change, though its spec is re-run as the
consumer guard. Any external consumer that overrides the removed `label`, `input`, `saveButton`
or `removeButton` theme keys loses that override (a type error where the type is imported, a
silent no-op otherwise); this is the accepted public contract change. Tests and stories that
query raw inputs, raw buttons, static no-id assertions or the old theme slot list must be
rewritten because `ngx-decaf-input` emits its own ids and renders the read-only branch as text.

### Pros

Smallest diff and fastest delivery; all state and behavior stay local and easy to trace; the
existing public signals and methods (`newKey`, `newValue`, `builtObject`, `constructObject`,
`modifyProperty`, `deleteProperty`, `buildObject`, `objectKeys`, `builtObjectValue`) can remain
in place, minimizing consumer risk beyond the documented theme-slot removal; no new library
surface to review or maintain.

### Cons

Focus restoration, live-region text and row-specific naming are handwritten in one component and
will be copied again by the next repeated-row component; the template still carries per-row
conditionals and DOM lookups; test selectors are coupled to the library control internals; no
structural check prevents a future return of raw controls. The `field` layout wrapper remains a
consumer-overridable slot even though it now only positions library controls.

### Risk

Low to medium. Main risks are focus timing (the focus target must be resolved after change
detection, not before Angular removes the row), stale draft entries if `inputObject` changes
under an untouched draft, and the DOM change from native readonly inputs to the library read-only
text view; each is contained and directly testable in the component spec. Theme-slot removal is
the only public contract break and is already recorded as accepted.

### Open design forks

1. **Readonly rendering with `ngx-decaf-input`.** Bind the library `readonly` input to true on
   the existing property name field always, and on the existing value field whenever the key is
   listed in `readonlyProperties`. This selects the library read-only text view (label plus text
   or a dash for empty), not a focusable control. Never use `disabled` for read-only semantics,
   and never keep a raw readonly native input; readonly keys keep their save/delete buttons
   rendered but disabled, and the method guards stay in place.
2. **Surviving `IAddPropertiesTheme` slots.** Keep `root`, `row`, `field`, `actions` and
   `addRow`; drop `label`, `input`, `saveButton` and `removeButton`. `field` stays as the
   minimal column wrapper around each input so the row layout still works; input, label and
   button appearance belongs to `input-field` and `button` themes. The spec slot sweep and
   override test assert the five surviving slots and the removal, and the README documents the
   new shape.
3. **Per-row draft state shape.** Use one signal holding a `Record<string, string>` keyed by
   property key for existing-row drafts, alongside the kept `newKey`/`newValue` signals for the
   add row. The displayed value is the draft entry when present, otherwise `builtObjectValue(key)`.
   Input changes write the map; save commits through `modifyProperty` and removes the entry;
   delete removes the entry with the key, so a later re-add starts fresh from the newly added
   value; external `inputObject` updates remain visible whenever no draft entry exists.
4. **Focus after add and after deleting the last row.** After add, focus the new row's value
   input, because the name field is a non-focusable read-only text view and the value input is
   the row's first editable control. After delete, focus the next row's delete button, else the
   previous row's delete button, else the add-row name input; the add button is conditionally
   rendered only after a name is typed, so it cannot be a stable fallback without changing the
   existing reveal behavior. Resolve the target after change detection using a row marker or
   keyed lookup, matching the fieldset analog.
5. **Accessible-name i18n key shape and live-region copy.** Reuse the existing `save` and
   `delete` keys with named interpolation for the row's property name (for example, save
   reads "Save property {name}" and delete reads "Delete property {name}"), so every row action
   carries its row identity. Keep `add` and `cancel` unchanged because there is one add row and
   the existing strings already name the action. Add two keys under `component.add_properties`
   for the live region, `added` ("Property {name} added") and `deleted` ("Property {name}
   deleted"), with Portuguese equivalents. Render one screen-reader-only polite live region with
   atomic announcements, update it after add/delete, and clear then set the text so repeating
   the same action re-announces. The catalog spec checks every static key in both locales.
6. **Visible field labels.** Keep the existing visible labels "Prop name", "Prop value",
   "New Prop name" and "New Prop value" per row, passed to `ngx-decaf-input` so its label
   component associates each label with the generated control id. Do not add row-specific text
   to visible field labels and do not interpolate property names into them; row identity is on
   the repeated action buttons, which is the skill's repeated-row requirement. Accepted
   limitation: screen readers hear the same generic field label per row, with the read-only name
   text adjacent supplying context.

## P2 — At the boundary

### Where it changes

Same component folder, story and catalogs, but the component TS gains a typed row view model as
the single boundary between inputs/state and the template. It is a computed list derived from
`inputObject`, `builtObject`, `deletedKeys`, `readonlyProperties` and the draft map; each row
exposes a stable key, displayed value, draft value, readonly flag, action availability and the
translation keys/parameters needed to render it. The template becomes declarative over that
list: it binds the row's draft value and emits keyed change/commit/delete calls instead of
reading template refs or calling per-row helpers. Existing public inputs, outputs, signals and
methods stay as thin facades over the boundary operations so the model-builder consumer and
documented hosts keep working. `theme.ts` shrinks to the component chrome only. Focus and
announcement are requested by the boundary operations (keyed add/save/delete/discard) rather
than by template expressions.

### Blast radius

The component folder, story and both catalogs; internal DOM shape changes for all tests and
stories. Because the draft map, readonly normalization and row rendering are centralized, the
spec can assert boundary behavior (rows, drafts, keyed actions, focus requests, announcements)
as well as the rendered controls. The model-builder consumer keeps its bindings; its spec stays
the integration guard. The theme contract is narrower than P1: consumers lose the `field` slot
in addition to the control slots. No shared library file changes.

### Pros

One place normalizes data, readonly state, drafts and i18n parameters, so the template has no
raw value reads and no duplicated per-row predicates; fewer template bugs and easier testing of
state transitions independent of DOM order; draft cleanup can be tied to the derived row set;
still largely local, with no new public component or shared module; keeps backward-compatible
method facades.

### Cons

More component-class code and a richer internal model than P1 for the same user-visible result;
the computed row list must be carefully memoized so Angular does not treat every row as changed
or lose focus during input updates; removing `field` from the public theme surface is a larger
override break without a clear consumer requirement to justify it; focus resolution still needs
a small DOM lookup because the target is a rendered control.

### Risk

Medium. The main risk is a computed row model that rebuilds row identities on every keystroke
and breaks focus or input caret while typing; stable keys and keeping the draft map as the only
mutable row state avoid this, and must be proven by typing tests. A second risk is facade drift:
existing public signals/methods must delegate to the same boundary or tests will see two sources
of truth. Theme-shape breakage is wider than P1 but still limited to the documented contract.

### Open design forks

1. **Readonly rendering with `ngx-decaf-input`.** Normalize `readonlyProperties` once at the
   boundary into a set and expose a `readonly` flag per row. The existing row's name field is
   always read-only; its value field is read-only when the row flag is true. Both use the
   library `readonly` input, which renders its read-only text branch, never a disabled input
   and never a raw native input. Save/delete for readonly rows are rendered disabled from the
   same row flag; the boundary methods still reject readonly keys.
2. **Surviving `IAddPropertiesTheme` slots.** Keep only component chrome: `root`, `row`,
   `actions` and `addRow`. Drop `field` together with `label`, `input`, `saveButton` and
   `removeButton`; the field column wrapper becomes internal template layout around each
   library input, because it is implementation detail rather than a consumer-facing visual
   slot. Spec and README update the override contract to the four slots.
3. **Per-row draft state shape.** The draft map remains a single keyed map, but it is owned by
   the boundary row model rather than read directly by the template. Each derived row exposes
   its draft value (or committed value when absent); template value changes call one keyed draft
   setter at the boundary. Save and delete prune the entry; adding a previously deleted key
   starts with no stale draft; derived rows only include keys still in the object snapshot, so
   stale entries for externally removed keys are pruned at the boundary. The add-row draft stays
   in `newKey`/`newValue` behind the same boundary facade.
4. **Focus after add and after deleting the last row.** Boundary operations produce a focus
   request descriptor: after add, the new row's value input (first editable control, since the
   name is read-only text); after delete, the next row's delete action, else the previous row's
   delete action, else the add-row name input. The component resolves that descriptor after
   change detection against keyed row markers. The add button stays conditionally revealed as
   today, so the add-row name input is the deterministic last-row fallback.
5. **Accessible-name i18n key shape and live-region copy.** The boundary carries the row key and
   interpolation parameters; all action keys under `component.add_properties` share the same
   named-interpolation contract: `save`, `delete`, `add` and `cancel` all include `{name}`
   (the add/discard row uses the draft name when present). The live region gets new keys
   `added` and `deleted` with `{name}`, translated through the same pipe; the boundary sets the
   announcement text after the operation and clears it before repeating the same message.
   Catalog coverage asserts every key and both locales.
6. **Visible field labels.** Keep the four generic visible labels unchanged and supply their
   translation keys from the boundary row model; do not put the property name into visible
   field labels and do not add a second hidden field name. The row identity for assistive
   technology comes from the read-only name text and the row-specific action labels; this keeps
   the visible design and the existing label keys stable.

## P3 — Structural

### Where it changes

Extract a reusable repeated-row editing primitive (a shared row editor/controller plus its
layout theme and accessibility behavior) into the library shared/component layer, and make
`DcfAddPropertiesComponent` its first consumer. The primitive owns: composing
`ngx-decaf-input` and `ngx-decaf-button` per row, row ids derived from the host `uid`, the focus
policy after add/remove, the polite live region rendering and the row-identifying accessible
name binding. Add-properties keeps only its properties-object data logic (merge/tombstone/
commit), its add-row draft, its root chrome and its i18n key configuration. Its template becomes
a configuration of the primitive rather than a hand-built row loop. As part of the structural
fix, add a conformance guard (spec or lint-style template check) that rejects raw form
controls in library component templates outside the skill's allowed exceptions, so the class of
failure cannot reappear elsewhere. Existing repeated-row components can adopt the primitive as a
follow-up, not necessarily in this change.

### Blast radius

Largest: a new shared primitive with its own theme, tests, JSDoc and README, plus the
add-properties rebuild, spec, README, stories and catalogs. The row/field/actions layout slots
leave `IAddPropertiesTheme` and move to the shared primitive's theme; add-properties keeps only
its root and add-row chrome. If the conformance guard is repo-wide it touches the test or lint
configuration and may surface existing non-conforming templates in other components, which must
be triaged or explicitly exempted. Model-builder bindings stay unchanged, but the full suite,
build, lint, generated CSS check and Storybook gate are all affected. Adopting the primitive in
other repeated-row components would expand the blast radius further.

### Pros

Removes the whole class of failure: one implementation of repeated-row accessibility (names,
focus restoration, live announcements), one place for row control composition and token sizes,
and one guard against raw controls returning. Future repeated-row components inherit WCAG 2.2 AA
behavior instead of re-deriving it; add-properties becomes mostly data logic and easier to
review; the live-region and focus code can be tested once and reused.

### Cons

A new abstraction with real API and theme design cost for a single current consumer; risk of
over-generalizing around one component's shapes (readonly rows, conditional add action, string
drafts); greater review and documentation load; migrating the theme surface and potentially
other components lengthens delivery; the conformance guard may need a curated exception list
for the skill's allowed raw-native cases.

### Risk

High. Shared-primitive design churn can delay the actual defect fix, and a bad abstraction
becomes a maintenance burden for every later consumer; the guard can produce false positives in
legitimate primitive and navigation components. Mitigation is to keep the primitive internal
(not exported from the public entry point) until a second consumer adopts it, land the
add-properties migration as the first proof, and scope the guard to the component template
patterns the skill actually forbids. State the shared API, theme and focus policy explicitly
before editing to avoid rework.

### Open design forks

1. **Readonly rendering with `ngx-decaf-input`.** The shared row primitive treats readonly as a
   first-class row state: readonly fields always go through the library `readonly` input and its
   read-only text view, never a disabled input and never a raw native; the primitive also
   applies the read-only state to the name field of an existing row and to both fields of a
   readonly property. Row action buttons stay rendered but disabled from the same state, and the
   data guards remain in add-properties.
2. **Surviving `IAddPropertiesTheme` slots.** `IAddPropertiesTheme` keeps only the component's
   own chrome, `root` and `addRow`. `row`, `field` and `actions` move to the shared repeated-row
   primitive's theme; `label`, `input`, `saveButton` and `removeButton` disappear entirely
   because controls own their themes. Consumers override shared row layout once through the
   primitive's theme (and root/add-row through add-properties); the README records the full
   contract change.
3. **Per-row draft state shape.** The shared row controller owns a single keyed draft map
   (key to string) and exposes derived rows; add-properties supplies the initial committed
   values and commit/delete callbacks. The template never reads or writes drafts directly.
   Deleting a row clears its entry; saving clears it; re-adding a key starts from the new value;
   keys removed from the object are pruned from the map.
4. **Focus after add and after deleting the last row.** The shared primitive standardizes one
   focus policy for all consumers: after add, focus the new row's first editable control (the
   value input, since the name field is read-only text); after delete, focus the next row's
   delete action, else the previous row's delete action, else the add action. To make that last
   fallback always exist, the add action renders permanently and is disabled until the draft
   name is non-empty (a deliberate UI change from the current reveal-only add button), with the
   discard action following the draft state. The primitive resolves the target after change
   detection through its row registry.
5. **Accessible-name i18n key shape and live-region copy.** The primitive accepts a configured
   action-key map and renders one screen-reader-only polite, atomic live region using
   component-supplied announcement keys. Under `component.add_properties`, all four action keys
   `save`, `delete`, `add` and `cancel` use named `{name}` interpolation (draft name for add/
   discard), and new `added` and `deleted` keys carry `{name}`; optional `discarded` can be added
   if discard is announced. The primitive clears and re-sets the message for repeated
   announcements; equal-but-different components keep separate regions because the region id is
   per instance.
6. **Visible field labels.** Keep the visible labels generic ("Prop name", "Prop value", "New
   Prop name", "New Prop value") unchanged, but the shared row primitive adds programmatic row
   context for fields: each editable row field references a per-row visually hidden translated
   "Property {name}" context element through the input's described-by input, using ids derived
   from the host `uid`, so fields are row-identifiable to assistive technology without altering
   the visible copy. Action buttons continue to carry the row name; the add row uses the generic
   labels until a draft name exists.
