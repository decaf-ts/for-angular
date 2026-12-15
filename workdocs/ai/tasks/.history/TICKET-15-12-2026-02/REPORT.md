# TICKET-15-12-2026-02 - Implementer report

Port of upstream `AddPropertiesComponent` to the local component standard, resolving
`workdocs/ai/artifacts/TICKET-15-12-2026-02-port-add-properties-to-the-new-component.md`.

Restart context: this is the second run of this role. The cherry-pick (`26f0d9e0` as `193c1a7f`)
was already done; it was not repeated. The first run's uncommitted work (component rewrite,
theme, spec, story, README) was reviewed, kept where sound, corrected and finished.

## Files changed

- `src/lib/components/add-properties/add-properties.component.ts` - signals API rewrite
  (`input`/`model`/`output`, no `@Input`/`@Output`/`EventEmitter`/`ngOnChanges`), `IDecafComponent`
  contract, `@Dynamic()`, OnPush, dark palette through `NgxMediaService`, defect 2 and 3 fixes
  (deleted-keys tombstone, readonly guard in the methods).
- `src/lib/components/add-properties/add-properties.component.html` - theme slots, i18n keys
  (`component.add_properties.*`), translated `aria-label`s, labels wrapping every input, defect 1
  fix (save calls `modifyProperty(key, propValue.value)`).
- `src/lib/components/add-properties/add-properties.component.scss` - upstream stylesheet dropped
  (401 lines of `.model-builder` page styles never referenced by this template); only
  `:host { display: block; }` remains.
- `src/lib/components/add-properties/theme.ts` - NEW: `IAddPropertiesTheme` + `addPropertiesTheme`
  with nine Tailwind slots (`root`, `row`, `field`, `label`, `input`, `actions`, `saveButton`,
  `removeButton`, `addRow`), `dcf-add-properties*` hooks, touch targets, both palettes.
- `src/lib/components/add-properties/README.md` - NEW: consumer API, behavior contracts, do-not-regress
  gotchas, spec/story pointers.
- `src/lib/components/add-properties/add-properties.component.spec.ts` - NEW: 13 tests (below).
- `src/lib/i18n/data/en.json`, `src/lib/i18n/data/pt.json` - NEW `component.add_properties` keys in
  both catalogs (labels, placeholders, aria labels).
- `src/lib/components/index.ts` - barrel export (alphabetical, first entry); `public-apis.ts`
  re-exports it through the existing `./components` barrel line (no change needed there).
- `src/stories/add-properties.stories.ts` - NEW: story in the `getStoryMeta` pattern.

## Per-defect outcome (fails before / passes after proven)

Proof method: with the fixes committed, each defect's upstream behavior was reintroduced in the
working tree all at once (template calling `modifyProperty('' + $index, ...)`, `deleteProperty`
without the tombstone, both methods without the readonly guard); the scoped spec run then failed
exactly the three defect tests (3 failed | 10 passed). `git checkout --` restored the committed
fixes and the same scoped run passed 13/13.

1. **Wrong first argument on row edit** - template passes the row `key` and the value input only;
   editing row 0 is no longer swallowed and the value input is no longer dropped. Spec:
   `defect 1: modifies the row by key using the value input only, never the row index`.
2. **Delete ignores inputObject keys** - `deleteProperty` tombstones the key in `deletedKeys`;
   `snapshot()` drops it from `objectKeys()`, the rendered rows and every later emit; adding the
   key again through the new-property row re-enables it. Spec: `defect 2: deleting a key inherited
   from inputObject removes it from the list and the emitted object`.
3. **Readonly enforced only in the template** - `modifyProperty` and `deleteProperty` no-op for
   keys in `readonlyProperties`. Spec: `defect 3: readonly keys cannot be edited or deleted through
   the methods`.

## Gate results

- Scoped spec (first run of this run's work): 13 failed (`[class]="elementClass"` bound the signal
  uncalled - fixed to `elementClass()`; then the no-inline-style assertion counted the
  `ngx-decaf-icon` child's internal `style` attributes - assertion scoped to elements outside the
  icon child). After fixes: `Test Files 1 passed (1) / Tests 13 passed (13)`.
- Fails-before proof: `Tests 3 failed | 10 passed (13)` (only the three defect tests).
  After restore: `Tests 13 passed (13)`.
- `rtk proxy npm run lint`: `All files pass linting.`
- `npx tsc -p tsconfig.app.json --noEmit`: clean.
- `npx tsc -p tsconfig.spec.json --noEmit`: clean.
- `npm run build:lib`: succeeded (`Writing FESM and DTS bundles` through all entry points);
  `DcfAddPropertiesComponent` present in `dist/lib/types/decaf-ts-for-angular.d.ts`.
- Full suite (`npm run test:fast`, one run, no include): JUnit totals `failures=0 errors=0`
  (7599+1+23 tests across suites).
- Storybook dev server on free port 6007 (6006 already answered 200, not mine - own server per
  prompt), live reload; stopped by its listening PID (1315178) afterwards; browser closed.

## Visual verification (screenshots opened and confirmed)

Under `workdocs/ai/reports/TICKET-15-12-2026-02-shots/` (gitignored, never committed):

- `default-light.png` - `Default` story, light: two rows (name/Alice, role/admin) with labels
  "Prop name"/"Prop value", new-property row with "property name"/"property value" placeholders,
  check/x icon buttons; the readonly row's buttons visibly dimmed/disabled.
- `readonly-light.png` - `Readonly properties` story, light: id and name rows read-only with
  disabled actions, role row editable.
- `dark-mode.png` - `Dark mode` story: enters dark, dark surfaces/borders/inputs on both
  instances, in-canvas theme toggle rendered.

Console on all three stories: only the documented `favicon.ico` 404 of the static server and the
global `useDefaultLang` deprecation warning; no story errors.

## Flagged decisions

- `DECISION FLAGGED FOR REVIEW: upstream .scss deleted vs commented out - the styling skill keeps
  migrated CSS as commented consultation blocks, but the deleted 401 lines styled upstream
  .model-builder page markup this component's template never renders, and the visuals now live in
  theme.ts Tailwind slots; the local model-builder owns its own theme and imports nothing from
  this folder.`
- `DECISION FLAGGED FOR REVIEW: barrel exports the component only vs also theme.ts - editable-table
  and input-field export their themes; no consumer needs IAddPropertiesTheme yet, so it stays
  internal until one does.`
- `DECISION FLAGGED FOR REVIEW: story commit typed feat(stories) vs the recent docs(stories)
  convention - recent story-only commits use docs(stories) for docs-only edits; this one adds the
  new component's story set, so feat was used.`
- `DECISION FLAGGED FOR REVIEW: no-input [style] assertion scoped to elements outside
  ngx-decaf-icon vs whole DOM - the icon child component sets style.width/height/color on its
  internal SVG by contract; the component's own template renders no style attribute.`

## Notes

- The model-builder wiring item of the ticket is not applicable: the local model builder
  (`src/lib/components/builders/model`) owns its own property editor and does not reference this
  component (verified: no import, no `styleUrls`).
- The artifact `workdocs/ai/artifacts/TICKET-15-12-2026-02-port-add-properties-to-the-new-component.md`
  was NOT moved to `.history/` (stays for the orchestrator's closing commit after review, per the
  prompt).
- Token usage: not available.

STATUS: DONE
