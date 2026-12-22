# REPORT - TICKET-22-12-2026-08-remove-the-clear-button-from-typed-inputs

**Base commit:** d6866ca3

**Route:** ticket, 10 production files at most. No public input or method is removed.

## Playbook: feature

`evidence/` and both prompts are local (git-ignored); what matters is repeated here.

## Current state

| Page (live, 2026-12-22) | Clear buttons in typed fields |
| --- | --- |
| `/features/steps-form` | 1, optional text area |
| `/builders/model` | 2, optional text inputs |
| `/demos/noOperation` | 1, optional text area |
| `/login` | 0, both fields are required |

**Master** has no clear button and no `clearInput` in these fields: `src/lib/components/crud-field/crud-field.component.html:71-93` (textarea) and `:326-349` (input, every other type). Its only one is on the select (`:296-314`).

**A finding that changes the plan:** `ngx-decaf-crud-field` never uses `ngx-decaf-date-picker` or `ngx-decaf-time-picker`. Its last branch (`crud-field.component.html:206`) sends every other type, dates included, to `ngx-decaf-input`. So the date of a model form is a browser picker inside `input-field`.

## Decision

One obvious shape, so no proposals file. The planner runs as a subagent.

| Component | Clear button |
| --- | --- |
| `input-field`, type `date`, `time`, `datetime-local`, `month`, `week` | Stays, with today's rule |
| `input-field`, any other type | Never |
| `text-area`, `password-field` | Never |
| `date-picker`, `time-picker`, `select`, `searchbar`, `cron-selector-field` | Not touched |

- **Input:** a constant with the five types in `input-field/theme.ts` and one computed in the component. The slots `clearButton` and `clearIcon` and the key `component.input_field.clear` stay, because those types use them.
- **`clearInput`:** still accepted by the three components, because they inherit it from `form-field.directive.ts`. It has no effect on `text-area`, on `password-field` and on typed inputs. The redundant override in `password-field.component.ts:95-98` goes; the inherited default is the same `false`.
- **`handleClearValue`:** stays as an inherited public method. `form-field.directive.ts` is not edited.
- **Removed:** the slots `clearButton` and `clearIcon` of `text-area`, `clearIcon` of `password-field`, and the keys `component.text_area.clear` and `component.password_field.clear` in `en.json` and `pt.json`, each with its now empty group.

**DECISION FLAGGED FOR REVIEW (owner): the browser date and time types of `input-field`.** The owner kept the button on dates because browser pickers are unreliable, and model dates are exactly that. Recommended: keep it there. Alternative: remove it from every type, which is simpler and equals master; then the two slots and the `input_field.clear` key go too.

**DECISION FLAGGED FOR REVIEW: `clearInput` with no effect vs removed.** Recommended: accepted with no effect, documented in the READMEs. Removing it means moving the input out of the shared directive, and every template that binds it on these fields stops compiling.

### Consumer impact

- A consumer that passes `clearInput` to a typed field loses the button, without a compile error.
- A theme override with the removed `text-area` or `password-field` slots stops compiling. The theme types of both are not exported from `src/lib/components/index.ts`, and no use was found in `pdm/harness`, `ew-frontend` or `alfred`.
- **`pdm/harness` needs a follow-up when it takes the next library build.** Two tests of `harness-path-input.component.spec.ts` click the button and will fail: `[C40] closes the list before the modal after the clear button of the field` (638) and `[C27] empties the name with the clear button of its input, and only the name` (854). `handleClear` in `harness-path-input.component.ts` (429) becomes dead code. Not edited here.

### Specs that assume the button

| Spec | Lines |
| --- | --- |
| `input-field.component.spec.ts` | 309-316, 318-326, 328-342 |
| `text-area.component.spec.ts` | 172-178, 180-187 |
| `password-field.component.spec.ts` | 144-152, 154-163 |
| `form-field.directive.spec.ts` | 82, 91, 94 (host template), 985-1009 (list of action buttons) |
| `src/agent/.../chat-message-editor.component.spec.ts` | 429-431 (expects 3 icons, becomes 2), 449-456 |

The `handleClearValue` tests (`text-area` 100, `password-field` 102) stay: the method stays.

### Wrappers

`crud-field`, `editable-table`, `add-properties`, `model-builder`, `modal-confirm`, `chat-composer`, `chat-message-editor`, `chat-model-selector` and the app pages follow without a template change. `math-input` has its own template and never had the button. `editable-table` documents `required` as the way to hide the button, so its texts change; its default does not. `chat-model-selector` uses `type="search"`, where Chromium may draw its own clear mark; not measured, not part of this ticket.

## Throughput

- Blocking first steps: none.
- Independent workstreams: n/a, one small change.
- Shared mutable state: `form-field.directive.spec.ts` may also be needed by TICKET-22-12-2026-06; run the two in sequence.
- Smallest safe decomposition: one implementer, two slices.

## Live scenario

Fill the optional text area of `/features/steps-form` and the optional inputs of `/builders/model`: no x appears, and the text can be erased with the keyboard. A select with a value still shows its x.

## Baseline

At `d6866ca3`: the 18 spec files of the net, 561 tests, all pass. tsc lib and spec: exit 0. Lint was not run by the planner.

## Complexity
- Score: 3
- Justification: three templates and their themes; the risk is only in shared specs and in the date types.

## Regression test

`required`: shared components, and today's specs assert the opposite. New cases in the three component specs.

## Implementation

### What changed and why

- **`input-field`**: `INPUT_FIELD_CLEAR_BUTTON_TYPES` (`date`, `time`, `datetime-local`,
  `month`, `week`) lives in `input-field/theme.ts`; the component computes
  `clearableType` comparing `String(this.type() ?? '').toLowerCase()` against it (same
  lower-case comparison `crud-field` uses). The template gate now starts with
  `clearableType()`, so typed inputs (`text`, `number`, `email`, `tel`, `url`, `search`)
  never render the button, even with `clearInput` set. The browser date/time picker types
  keep the old rule: optional with a value, or `clearInput`; required without `clearInput`,
  disabled, readonly and empty inputs show none. The `clearButton` / `clearIcon` slots and
  `component.input_field.clear` stay.
- **`text-area`**: removed the clear button block, the `DcfIconComponent` import, the
  `clearButton` / `clearIcon` theme slots, and the `component.text_area.clear` key in both
  catalogs. Inherited `clearInput` is still accepted and has no effect.
- **`password-field`**: removed the clear button block (only the show/hide toggle remains in
  `actionsWrap`), the `clearIcon` theme slot, the redundant `clearInput` override (the
  inherited default is the same `false`), and `component.password_field.clear` in both
  catalogs.
- **i18n**: removed the now-empty `component.text_area` and `component.password_field`
  groups from `en.json` and `pt.json` after confirming `clear` was their only key.
- **Docs and stories**: the three component READMEs describe the rules and state that
  `clearInput` is inherited with no effect on typed fields; `editable-table` (README, input
  comment, story description) now says `required` only hides the button in date and time
  cells, default still `true`; `text-area` and `password-field` stories drop the removed
  `clearInput` arg/argType and Clearable example; `input-field` story keeps the arg,
  describes it for date and time types, and its Clearable example is a `type="date"` field.
  `form-elements-gallery.stories.ts:259` untouched. No `DECISION FLAGGED FOR REVIEW` beyond
  the planner's: no file outside the listed set was changed.

### Files changed

- Test commit `121aed2e`:
  `src/lib/components/form-elements/input-field/input-field.component.spec.ts`,
  `src/lib/components/form-elements/text-area/text-area.component.spec.ts`,
  `src/lib/components/form-elements/password-field/password-field.component.spec.ts`,
  `src/lib/directives/form-field/form-field.directive.spec.ts`,
  `src/agent/components/chat-message-editor/chat-message-editor.component.spec.ts`
- Fix commit `53459cc2`: `input-field.component.html`, `input-field.component.ts`,
  `input-field/theme.ts`, `text-area.component.html`, `text-area.component.ts`,
  `text-area/theme.ts`, `password-field.component.html`, `password-field.component.ts`,
  `password-field/theme.ts`, `src/lib/i18n/data/en.json`, `src/lib/i18n/data/pt.json`
- Docs and stories commit `7a955a05`: `editable-table/README.md`,
  `editable-table/editable-table.component.ts`, `input-field/README.md`,
  `input-field.component.html`, `input-field.component.ts`, `input-field/theme.ts`,
  `password-field/README.md`, `password-field.component.ts`, `text-area/README.md`,
  `text-area.component.ts`, `src/stories/editable-table.stories.ts`,
  `src/stories/input-field.stories.ts`, `src/stories/password-field.stories.ts`,
  `src/stories/text-area.stories.ts`

### Deviations and difficulties

- Doc comments for the removed theme slots and the new constant/computed were updated in
  the code commit (same change rule); slice 2 still carried the remaining README, story and
  comment edits as planned.
- Another session (TICKET-22-12-2026-06) worked in the same tree: `form-field.directive.spec.ts`
  had staged foreign changes when the work started; waited for their test commit `65d78a47`
  and re-read the file at the head before editing. Their fix commit `46872bc0` then changed
  the success paragraph of `text-area/README.md`; re-read at the head and kept their wording,
  editing only the clear-button lines. Never staged or reverted their work.
- One `git commit` hit a foreign `index.lock`; waited for it to clear and retried, never
  deleted it.
- The first live `after` probe produced an error overlay on `/login` from a transient
  intermediate edit state (a duplicated `inputFieldTheme` declaration in
  `input-field/theme.ts` already fixed before the commit). Re-ran the probe after the
  commits; the saved after-probe and screenshots are from the clean run.
- Planner baseline was 18 files / 561 tests; the final net has 583 tests because
  TICKET-22-12-2026-06 added 5 success-state tests (`46872bc0`) and this ticket added 17
  (input-field 14, text-area 2, password-field 1).

### Proofs

Failing tests before the fix (scoped run of the five spec files):

```text
 Test Files  5 failed (5)
      Tests  12 failed | 156 passed (168)
```

Failing cases: `chat-message-editor` "renders library components for every control and
state" and "shows a visible focus indicator and a 24 by 24 target on every interactive
element"; `form-field.directive.spec` "gives every inner action button a resolved focus
outline and an icon colour with 3:1 contrast in light and dark"; the six `input-field`
"renders no clear button for typed input ..." cases; `password-field` "renders only the
show/hide button with clearInput and a value, and none without showToggle"; the two
`text-area` "renders no clear button ..." cases.

After the fix (same five spec files):

```text
 Test Files  5 passed (5)
      Tests  168 passed (168)
```

Final net (the 17 includes from slice 3):

```text
 Test Files  18 passed (18)
      Tests  583 passed (583)
```

Types: `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` exit 0; `rtk proxy npx tsc --noEmit
-p tsconfig.spec.json` exit 0. Lint: `rtk proxy npm run lint` → "All files pass linting." exit 0.

Live probe `after-probe.txt` (dev server on 8110, reused, never restarted):

```text
/login -> http://localhost:8110/login
{
 "input text required=true value=true clear=0": 1,
 "password-field text required=true value=true clear=0": 1
}
/features/steps-form -> http://localhost:8110/features/steps-form
{
 "input text required=true value=true clear=0": 1,
 "text-area text required=false value=true clear=0": 1,
 "searchbar search required=false value=false clear=0": 1
}
/builders/model -> http://localhost:8110/builders/model
{
 "input text required=true value=true clear=0": 1,
 "input text required=false value=true clear=0": 2,
 "select text required=false value=true clear=1": 1,
 "searchbar search required=false value=false clear=0": 1
}
/demos/noOperation -> http://localhost:8110/demos/noOperation
{
 "input text required=true value=true clear=0": 2,
 "text-area text required=false value=true clear=0": 1,
 "searchbar search required=false value=false clear=0": 1
}
```

Compared with `before-probe.txt`: the three `clear=1` lines (steps-form text area,
builders/model two optional text inputs, noOperation text area) are now `clear=0`; the
select line of `/builders/model` stays `clear=1`; every other line unchanged.

### Frontend report

- **Reference Map**: target `src/lib/components/form-elements/input-field/input-field.component.html:75-93`,
  `text-area/text-area.component.html:71-89`, `password-field/password-field.component.html:66-76`;
  analog `src/lib/components/form-elements/date-picker/date-picker.component.html:62-80` (unchanged
  picker clear button) and master `crud-field.component.html:71-93`, `:326-349` (typed
  fields without the button). Kit primitives kept: `ngx-decaf-icon` inside the clear button
  of `input-field`; styles/tokens inherited from `inputFieldTheme.clearButton/clearIcon`,
  `passwordFieldTheme.toggleIcon`, `actionsWrap`, `inputWrap`. Repository rules applied:
  `decaf-angular-component` (theme.ts, no dead slot), `decaf-angular-styling` (no class
  change), `decaf-angular-testing` (theme contract, failing test first),
  `decaf-angular-storybook` (stories trimmed, meta kept), `decaf-angular` i18n (keys removed
  from both catalogs). Gaps: none.
- **Deviations from the analog**: none; the structure mirrors the master typed fields (no
  button) while the picker types keep the analog's clear button.
- **Quality checklist**: decoration `verified` (no adornment added, one removed); states
  `verified` (probe and specs cover optional/required/clearInput/disabled/empty/click on
  date types, typed types, text area, password field, select stays); accessibility
  `verified` for the changed paths (remaining action buttons keep their translated
  `aria-label`, focus outline and contrast assertions in `form-field.directive.spec.ts`;
  removing a redundant button loses no name or target; no axe run was part of GATES).
- **BEFORE / AFTER screenshots** (all in
  `workdocs/ai/reports/TICKET-22-12-2026-08-shots/`, git-ignored; opened and checked:
  desktop light/dark and narrow dark for steps-form, builders/model, noOperation and login):
  - `/login`: `before-login-{desktop,narrow}-{light,dark}.png` / `after-...` (no button, unchanged layout).
  - `/features/steps-form`: the text-area X is gone (`after-features-steps-form-*`).
  - `/builders/model`: the two optional inputs lost their X, the select keeps it
    (`after-builders-model-desktop-light.png`, `after-builders-model-narrow-dark.png`).
  - `/demos/noOperation`: the Notes text-area X is gone (`after-demos-noOperation-*`).
- **Stories changed** (title in `src/stories/`):
  - [input-field.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/input-field.stories.ts) —
    `For Angular/Form Elements/Input Field`: `clearInput` kept and described for date/time
    types; States "Clearable (date)" is a `type="date"` field.
  - [text-area.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/text-area.stories.ts) —
    `For Angular/Form Elements/Text Area`: `clearInput` arg/argType and Clearable example removed.
  - [password-field.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/password-field.stories.ts) —
    `For Angular/Form Elements/Password Field`: `clearInput` arg/argType and Clearable example removed.
  - [editable-table.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/editable-table.stories.ts) —
    `For Angular/Editable Table`: `required` description now names date and time cells.
- **Kit findings**: none new; the planner's `pdm/harness` follow-up stands.

### Documented symbols

- New: `INPUT_FIELD_CLEAR_BUTTON_TYPES` (`input-field/theme.ts`), `DcfInputFieldComponent.clearableType`.
- Updated JSDoc: `DcfInputFieldComponent` theme summary and `fieldBody` template comment,
  `DcfTextAreaComponent` theme summary, `DcfPasswordFieldComponent` theme summary,
  `IInputFieldTheme` module summary, `ITextAreaTheme` / `textAreaTheme` (`clearButton` /
  `clearIcon` removed), `IPasswordFieldTheme` / `passwordFieldTheme` (`clearIcon` removed),
  `DcfEditableTableComponent.required`.

### Commits

- `121aed2e` DECAF-26 test(form-elements): reproduce the clear button on typed fields
- `53459cc2` DECAF-26 fix(form-elements): remove the clear button from typed fields
- `7a955a05` DECAF-26 docs(form-elements): document the clear button on date and time pickers

## Tokens

- planner: not available
- implementer: not available
