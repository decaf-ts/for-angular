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
