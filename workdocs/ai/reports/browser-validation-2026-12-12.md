# Browser validation list for the owner (2026-12-12)

Kept by the orchestrator during the overnight run. One section per delivery: where to look, what to check.
Nothing here was validated by the owner yet.

## 1. `findElement` + `session` on `DcfBaseDirective` (commit 0100ea82)

No visual change expected. Full suite passed (430 files, 6688 tests). Smoke check only:

- `http://localhost:8110/features/form-elements`: wrapped and unwrapped forms render, submit and show errors as before.
- A page with a multiple fieldset (`/layouts` group) and the stepped form (`/features/steps-form`): fields render, add/remove item works, wizard pages change.
- Consumer check (LavCarpet / cleancrew `@uionrender` hook): replace the `session().componentRefs.find(...)` plumbing with `instance.findElement('<property name>')` and confirm it returns the host element. At hook time the refs may not be populated yet (documented caveat).

## 2. `ngx-decaf-offcanvas` (commit 36f82570)

Storybook `Components/Offcanvas`, light and dark, wide and 390 px:

- Default: right side, slides over the page, close button, footer.
- Left side: mirrored border and direction.
- Push: panel in flow, the sibling column shrinks; clicking the sibling does NOT close the panel (orchestrator decision, please confirm).
- No animation: opens instantly.
- Overlay: mask covers the page, page scroll locked, Tab stays inside the panel, Escape closes.
- Projected slots: header chip and footer actions.
- Renderer content: kit component rendered by `tag`.
- Closed: only the trigger is visible; a toggle button opens and closes with one click each (no reopen).
- Focus: closing with the close button returns focus to the trigger; closing by clicking another control leaves focus there.

Open owner decisions on the component: header/footer slot names (`offcanvasHeader` / `offcanvasFooter`), panel always full height, default width 290px, outside click ignored in `push`.

Checked by the orchestrator in the built Storybook (static build, light, dark, 375 px): the panel renders, opens from the trigger, closes on an outside click, focus goes to the first field and returns to the trigger, `aria-modal` only with overlay, body scroll locked with overlay. Known cosmetic leftover: the closed panel leaks a faint shadow on the viewport edge (fix included in the form-elements run).

## 3. Runner skill changes (repository `saaskit/utils`, NOT committed: the tree holds other changes of yours)

- `ai/skills/runner/scripts/finish-claude-provider.sh` + selftest (13/13): finishes a blocked `--bg` delegate in print mode with route proof.
- `ai/skills/runner/references/claude-provider.md`, `ai/skills/runner/SKILL.md`, `ai/skills/skt-teams/SKILL.md`, `ai/commands/dmc-orquestrator.md` (v1.4.0): attach rule, show the Terminal panel, cheap-subagent gates, order of recourse.
- Review the claudez model table in `claude-provider.md`: it now says every alias (`opus`, `fable` included) routes to `glm-5.3-flash`.

## 4. Form elements error/helper pattern (commit 55ccd7f0)

`http://localhost:8110/features/form-elements`, every field, wrapped and unwrapped: empty submit shows error and helper together below the field; typing clears the error; disabled and read-only states; unwrapped password now validates the password pattern.

## 5. Grid directive port (running: claudep `grid-directive-k1`)

Nothing visual until a component imports the directive. The report will list the `dcf-grid` templates that are wiring candidates: owner decides.

### Grid directive: delivered (see commit "Port grid margin directive ...")

Spec 11/11, lint and `build:lib` green. `getRows` is identical to your source. Skip constant: `GRID_SKIP_SELECTORS = ['ngx-decaf-grid']`.

OWNER DECISION NEEDED: the selector `.dcf-grid` only matches a STATIC class in a template, and only inside a component that imports the directive. In the library every `dcf-grid` comes from a dynamic `[class]` binding (`filter.component.html:9,217`, `crud-form.component.html:53,119`), so nothing activates by itself. To make it effective choose where to wire it: add the `dcf-grid` attribute on those elements and import the directive there, or apply it as a host directive. Also flagged: interfaces renamed `IGridRowItem` / `IGridOffset`; helpers moved to `helpers.ts`; no story.

### Form elements: delivered

Gates: `test:fast` 431 files / 6708 tests, `test:app` 58 / 363, lint, all green. Orchestrator check in the dev server (`/features/form-elements`, light): empty submit shows the error and the helper together below each field, 17 invalid fields, every `aria-describedby` id resolves. Still for you: dark palette, typing clears the error, disabled and read-only, unwrapped password pattern message.

OWNER DECISIONS on this delivery:
- New public input `ariaDescribedBy` on nine form elements (the text input already had it; the crud-field uses it to pass the helper id).
- `multi-select` lost its `[formGroup]` wrapper element in the DOM.
- Not converged to one template, by design of their binding: `select` (Ionic branch needs `formControlName`), `checkbox`, `radio`, `range`, `date-picker`, `time-picker`, `file-input`.
- `getErrors(_parent?)` keeps its parameter: `file-upload` and `math-input` still pass an argument.
- No code change for "disabled without formControl": the element is already disabled through the internal control.

## 6. TICKET-11-12-2026-05, items 5, 1, 2 (delivered, see commit "Unique field ids ...")

`/features/form-elements`: no duplicate ids between the wrapped and unwrapped sections; multi select listbox announces multi-selection; each chip remove button names its option.

### TICKET-05: delivered, with proof files

Gates: `test:fast` 431 files / 6714 tests, `test:app` 58 / 363, lint, all green. Proof (one file per claim) in `workdocs/ai/reports/ticket-05-a11y-ids-shots/`:

- `a-no-duplicate-ids.*`: no duplicate id on the page, 46 `aria-describedby` references, none dangling.
- `b-email-*`: same field wrapped vs unwrapped, different instance ids, error and helper below.
- `c-describedby-resolution.txt`: 17 invalid controls, every id inside its own field.
- `d-*`: listbox with `aria-multiselectable="true"`.
- `e-*`: chip remove buttons named `Remove option Red` / `Remove option Green`.
- `f-*`: gantt date rejection, picker `aria-describedby` equals the alert id.
- `g-messages-stacked-below.txt` + 24 `g-<field>-<wrapped|unwrapped>.png`: every field shows error and helper BELOW the control.

Defect found through the screenshots and fixed in this delivery: select, date-picker and time-picker (unwrapped) rendered error and helper to the RIGHT of the control (wrapper was a flex row).

OWNER DECISIONS on this delivery:
- `src/gantt/components/gantt/gantt.component.html` was edited (orchestrator widened the scope): the two date-pickers and the progress input now pass the gantt alert id through `ariaDescribedBy`. Before, the link only worked through an id collision.
- DOM id format changed: `<name>-error` / `<name>-helper` became `<name>-<uid>-error` / `-helper`. A consumer that selects by the old ids must change.
- Checkbox and radio helper lost its left indent (`ml-8` / `ml-14`) so error and helper align. If the indent under the label text was intended, it is one theme line to restore.
- `describedBy` lists the field's own error id only when the error element really renders (`error() && (inCrudField || formControl())`).
